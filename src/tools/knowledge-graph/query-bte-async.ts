/**
 * query_bte_async — Asynchronous one-hop TRAPI query against BioThings Explorer.
 * Submits the query, polls for completion, and returns normalized results.
 * Suitable for long-running or inferred-mode queries that may exceed sync timeouts.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON, sleep } from "../../lib/http.js";
import {
  buildTRAPIQuery,
  normalizeTRAPIResponse,
  type TRAPIQueryOptions,
} from "../../lib/trapi.js";

const ASYNC_SUBMIT_URL = "https://bte.transltr.io/v1/asyncquery";
const ASYNC_STATUS_URL = "https://bte.transltr.io/v1/asyncquery_status";
const ASYNC_RESPONSE_URL = "https://bte.transltr.io/v1/asyncquery_response";

const POLL_INTERVAL_MS = 10_000;
const DEFAULT_TIMEOUT_SECONDS = 180;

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
  knowledge_type: z
    .enum(["lookup", "inferred"])
    .optional()
    .describe(
      "Query mode: 'lookup' for direct evidence, 'inferred' for reasoning-based results."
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
  bypass_cache: z
    .boolean()
    .optional()
    .describe("If true, bypass the BTE cache and force a fresh query."),
  timeout_seconds: z
    .number()
    .int()
    .min(30)
    .max(600)
    .optional()
    .describe(
      "Maximum time to wait for the async query to complete, in seconds (default 180, max 600)."
    ),
});

interface AsyncSubmitResponse {
  job_id?: string;
  id?: string;
  job_url?: string;
  status?: string;
}

interface AsyncStatusResponse {
  status: string;
  job_id: string;
  logs?: unknown[];
}

export const queryBteAsync: ToolModule = {
  definition: {
    name: "query_bte_async",
    description:
      `Execute an asynchronous one-hop TRAPI query against BioThings Explorer (BTE). ` +
      `This submits the query, polls for completion, and returns the normalized result.\n\n` +
      `Use this instead of query_bte when:\n` +
      `- The query uses knowledge_type='inferred' (creative mode), which can take minutes\n` +
      `- You expect a large result set that may time out synchronously\n\n` +
      `The tool handles polling automatically and returns when the result is ready ` +
      `or the timeout is reached.`,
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
      bypass_cache: parsed.bypass_cache,
    };

    const trapiBody = buildTRAPIQuery(queryOpts);

    try {
      // Step 1: Submit the async query
      const submitResponse = await fetchJSON<AsyncSubmitResponse>(
        ASYNC_SUBMIT_URL,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(trapiBody),
          timeout: 30_000,
          retries: 2,
        }
      );

      const jobId = submitResponse.job_id ?? submitResponse.id;
      if (!jobId) {
        return toolError("BTE async query submission did not return a job ID.", {
          response: submitResponse,
        });
      }

      // Step 2: Poll for status
      const deadline = Date.now() + timeoutSeconds * 1000;

      // Initial wait before first poll
      await sleep(POLL_INTERVAL_MS);

      while (Date.now() < deadline) {
        const statusResponse = await fetchJSON<AsyncStatusResponse>(
          `${ASYNC_STATUS_URL}/${jobId}`,
          { timeout: 15_000, retries: 1 }
        );

        const status = statusResponse.status?.toLowerCase();

        if (status === "completed" || status === "done" || status === "success") {
          // Step 3: Retrieve the completed response
          const result = await fetchJSON<Record<string, unknown>>(
            `${ASYNC_RESPONSE_URL}/${jobId}`,
            { timeout: 60_000, retries: 2 }
          );

          const normalized = normalizeTRAPIResponse(result);

          return toolResult({
            job_id: jobId,
            status: "completed",
            query: {
              subject: parsed.subject_curie,
              subject_category: parsed.subject_category,
              object_category: parsed.object_category,
              predicate: parsed.predicate ?? null,
              knowledge_type: parsed.knowledge_type ?? null,
            },
            ...normalized,
          });
        }

        if (status === "failed" || status === "error") {
          return toolError(`BTE async query failed with status: ${statusResponse.status}`, {
            job_id: jobId,
            logs: statusResponse.logs,
          });
        }

        // Still running — wait and poll again
        await sleep(POLL_INTERVAL_MS);
      }

      // Timed out
      return toolError(
        `BTE async query timed out after ${timeoutSeconds} seconds. ` +
          `The job may still be running; job_id: ${jobId}`,
        { job_id: jobId }
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`BTE async query failed: ${msg}`);
    }
  },
};

