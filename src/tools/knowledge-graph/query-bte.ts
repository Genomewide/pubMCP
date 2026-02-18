/**
 * query_bte — Synchronous one-hop query against the BioThings Explorer (BTE)
 * TRAPI endpoint. Returns a normalized knowledge graph response.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON } from "../../lib/http.js";
import { RateLimiter } from "../../lib/rate-limiter.js";
import {
  buildTRAPIQuery,
  normalizeTRAPIResponse,
  type TRAPIQueryOptions,
} from "../../lib/trapi.js";

const BTE_URL = "https://bte.transltr.io/v1/query";
const TIMEOUT_MS = 120_000;

const limiter = new RateLimiter(15, 15);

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
      "Biolink predicate to constrain the edge (e.g. 'biolink:treats', 'biolink:gene_associated_with_condition'). " +
        "Omit to allow any predicate."
    ),
  knowledge_type: z
    .enum(["lookup", "inferred"])
    .optional()
    .describe(
      "Query mode: 'lookup' for direct evidence, 'inferred' for reasoning-based results. Default is lookup."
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
});

export const queryBte: ToolModule = {
  definition: {
    name: "query_bte",
    description:
      `Execute a synchronous one-hop TRAPI query against BioThings Explorer (BTE). ` +
      `BTE aggregates data from dozens of biomedical APIs and returns a unified ` +
      `knowledge graph linking genes, diseases, chemicals, phenotypes, and more.\n\n` +
      `Use this for fast, targeted lookups. For long-running or complex inferred ` +
      `queries, consider query_bte_async instead.\n\n` +
      `The response includes normalized nodes, edges with provenance, and analysis scores.`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);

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
      await limiter.acquire();

      const raw = await fetchJSON<Record<string, unknown>>(BTE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(trapiBody),
        timeout: TIMEOUT_MS,
        retries: 2,
      });

      const normalized = normalizeTRAPIResponse(raw);

      return toolResult({
        query: {
          subject: parsed.subject_curie,
          subject_category: parsed.subject_category,
          object_category: parsed.object_category,
          predicate: parsed.predicate ?? null,
          knowledge_type: parsed.knowledge_type ?? null,
        },
        ...normalized,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`BTE query failed: ${msg}`);
    }
  },
};

