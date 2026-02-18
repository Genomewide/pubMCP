/**
 * query_ars — Submit a TRAPI query to the Translator Autonomous Relay System (ARS),
 * which distributes it across multiple Autonomous Relay Agents (ARAs).
 * Polls for completion and merges results from all responding ARAs.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON, sleep } from "../../lib/http.js";
import {
  buildTRAPIQuery,
  normalizeTRAPIResponse,
  type TRAPIQueryOptions,
  type NormalizedNode,
  type NormalizedEdge,
  type NormalizedAnalysis,
} from "../../lib/trapi.js";

const ARS_SUBMIT_URL = "https://ars.transltr.io/ars/api/submit";
const ARS_MESSAGES_URL = "https://ars.transltr.io/ars/api/messages";

const INITIAL_POLL_DELAY_MS = 30_000;
const POLL_INTERVAL_MS = 15_000;
const DEFAULT_TIMEOUT_SECONDS = 300;

const inputSchema = z.object({
  subject_curie: z
    .string()
    .describe(
      "CURIE of the subject node (e.g. 'NCBIGene:7157' for TP53, 'MONDO:0005148' for type 2 diabetes)."
    ),
  subject_category: z
    .string()
    .describe(
      "Biolink category of the subject node (e.g. 'biolink:Gene', 'biolink:Disease')."
    ),
  object_category: z
    .string()
    .describe(
      "Biolink category of the object node to search for (e.g. 'biolink:ChemicalEntity', 'biolink:Gene')."
    ),
  predicate: z
    .string()
    .optional()
    .describe(
      "Biolink predicate to constrain the edge (e.g. 'biolink:treats'). Omit to allow any predicate."
    ),
  qualifiers: z
    .array(
      z.object({
        qualifier_type_id: z
          .string()
          .describe("Biolink qualifier type (e.g. 'biolink:qualified_predicate')."),
        qualifier_value: z
          .string()
          .describe("Value for the qualifier (e.g. 'biolink:causes')."),
      })
    )
    .optional()
    .describe("Optional qualifier constraints to refine the edge semantics."),
  knowledge_type: z
    .enum(["lookup", "inferred"])
    .optional()
    .describe(
      "Query mode: 'lookup' for direct evidence, 'inferred' for reasoning-based results."
    ),
  timeout_seconds: z
    .number()
    .int()
    .min(60)
    .max(900)
    .optional()
    .describe(
      "Maximum time to wait for ARS results, in seconds (default 300, max 900)."
    ),
});

interface ARSSubmitResponse {
  pk?: string;
  message?: string;
  fields?: {
    pk?: string;
  };
}

interface ARSChild {
  message: string;
  actor: {
    agent: string;
    inforesid?: string;
  };
  status: string;
}

interface ARSTraceResponse {
  fields?: {
    actor?: {
      agent?: string;
    };
    status?: string;
    data?: Record<string, unknown>;
  };
  children?: ARSChild[];
}

interface ARSChildResponse {
  fields?: {
    data?: Record<string, unknown>;
  };
}

export const queryArs: ToolModule = {
  definition: {
    name: "query_ars",
    description:
      `Submit a TRAPI query to the Translator Autonomous Relay System (ARS), which ` +
      `distributes it across multiple Autonomous Relay Agents (ARAs) including BTE, ` +
      `ARAX, ARAGORN, Unsecret, and others.\n\n` +
      `This tool provides the broadest possible search across the Translator ecosystem ` +
      `by aggregating results from all available ARAs. It takes longer than querying ` +
      `BTE directly but returns more comprehensive results.\n\n` +
      `The response includes which ARAs completed, which timed out, and a merged ` +
      `knowledge graph from all responding ARAs.`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const timeoutSeconds = parsed.timeout_seconds ?? DEFAULT_TIMEOUT_SECONDS;

    const queryOpts: TRAPIQueryOptions = {
      subject_curie: parsed.subject_curie,
      subject_category: parsed.subject_category,
      object_category: parsed.object_category,
      predicate: parsed.predicate,
      knowledge_type: parsed.knowledge_type,
      qualifiers: parsed.qualifiers,
    };

    const trapiBody = buildTRAPIQuery(queryOpts);

    try {
      // Step 1: Submit the query to ARS
      const submitResponse = await fetchJSON<ARSSubmitResponse>(ARS_SUBMIT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(trapiBody),
        timeout: 30_000,
        retries: 2,
      });

      const pk = submitResponse.pk ?? submitResponse.fields?.pk;
      if (!pk) {
        return toolError("ARS submission did not return a primary key (pk).", {
          response: submitResponse,
        });
      }

      // Step 2: Poll for children completion
      const deadline = Date.now() + timeoutSeconds * 1000;

      // Initial wait before first poll
      await sleep(INITIAL_POLL_DELAY_MS);

      let completedChildren: { pk: string; agent: string }[] = [];
      let allChildren: { pk: string; agent: string; status: string }[] = [];

      while (Date.now() < deadline) {
        const traceResponse = await fetchJSON<ARSTraceResponse>(
          `${ARS_MESSAGES_URL}/${pk}?trace=y`,
          { timeout: 30_000, retries: 1 }
        );

        const children = traceResponse.children ?? [];

        allChildren = children.map((child) => ({
          pk: child.message,
          agent: child.actor?.agent ?? "unknown",
          status: child.status,
        }));

        completedChildren = allChildren
          .filter(
            (c) =>
              c.status.toLowerCase() === "done" ||
              c.status.toLowerCase() === "completed"
          )
          .map((c) => ({ pk: c.pk, agent: c.agent }));

        // Check if all children have a terminal status (done, error, etc.)
        const stillRunning = allChildren.filter(
          (c) =>
            c.status.toLowerCase() !== "done" &&
            c.status.toLowerCase() !== "completed" &&
            c.status.toLowerCase() !== "error" &&
            c.status.toLowerCase() !== "failed"
        );

        if (stillRunning.length === 0 && allChildren.length > 0) {
          break; // All children have reached terminal status
        }

        await sleep(POLL_INTERVAL_MS);
      }

      // Step 3: Retrieve and merge results from completed children
      const mergedNodes = new Map<string, NormalizedNode>();
      const mergedEdges = new Map<string, NormalizedEdge>();
      const mergedAnalyses: NormalizedAnalysis[] = [];
      let totalResultCount = 0;

      const completedAras: string[] = [];
      const timedOutAras: string[] = [];

      for (const child of allChildren) {
        const status = child.status.toLowerCase();
        if (status === "done" || status === "completed") {
          completedAras.push(child.agent);
        } else {
          timedOutAras.push(child.agent);
        }
      }

      for (const child of completedChildren) {
        try {
          const childResponse = await fetchJSON<ARSChildResponse>(
            `${ARS_MESSAGES_URL}/${child.pk}`,
            { timeout: 30_000, retries: 1 }
          );

          const data = childResponse.fields?.data;
          if (!data) continue;

          const normalized = normalizeTRAPIResponse(data);

          // Merge nodes (dedup by ID)
          for (const node of normalized.nodes) {
            if (!mergedNodes.has(node.id)) {
              mergedNodes.set(node.id, node);
            }
          }

          // Merge edges (dedup by ID)
          for (const edge of normalized.edges) {
            if (!mergedEdges.has(edge.id)) {
              mergedEdges.set(edge.id, edge);
            }
          }

          // Accumulate analyses
          mergedAnalyses.push(...normalized.analyses);
          totalResultCount += normalized.result_count;
        } catch {
          // If we fail to fetch one child's results, continue with others
          continue;
        }
      }

      return toolResult({
        ars_pk: pk,
        completed_aras: completedAras,
        timed_out_aras: timedOutAras,
        query: {
          subject: parsed.subject_curie,
          subject_category: parsed.subject_category,
          object_category: parsed.object_category,
          predicate: parsed.predicate ?? null,
          knowledge_type: parsed.knowledge_type ?? null,
        },
        nodes: Array.from(mergedNodes.values()),
        edges: Array.from(mergedEdges.values()),
        result_count: totalResultCount,
        analyses: mergedAnalyses,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`ARS query failed: ${msg}`);
    }
  },
};

