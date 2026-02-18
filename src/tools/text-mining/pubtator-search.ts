/**
 * pubtator_search — Search PubTator3 for articles mentioning a specific
 * biomedical entity (gene, chemical, disease, or variant).
 *
 * Flow:
 *   1. Rate-limit the request (30 req/min)
 *   2. GET PubTator3 search API with entity type and ID
 *   3. Parse and return article metadata
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON, HttpError } from "../../lib/http.js";
import { RateLimiter } from "../../lib/rate-limiter.js";

/* ------------------------------------------------------------------ */
/*  Constants & Rate limiter                                          */
/* ------------------------------------------------------------------ */

const PUBTATOR_BASE =
  "https://www.ncbi.nlm.nih.gov/research/pubtator3-api";

const rateLimiter = new RateLimiter(30, 0.5);

/* ------------------------------------------------------------------ */
/*  Entity type mapping                                               */
/* ------------------------------------------------------------------ */

const ENTITY_TYPE_MAP: Record<string, string> = {
  GENE: "GENE",
  CHEMICAL: "CHEMICAL",
  DISEASE: "DISEASE",
  VARIANT: "VARIANT",
};

/* ------------------------------------------------------------------ */
/*  Response types (minimal)                                          */
/* ------------------------------------------------------------------ */

interface PubTatorSearchResult {
  pmid?: string;
  title?: string;
  journal?: string;
  date?: string;
  doi?: string;
  [key: string]: unknown;
}

interface PubTatorSearchResponse {
  results?: PubTatorSearchResult[];
  count?: number;
  [key: string]: unknown;
}

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  entity_id: z
    .string()
    .describe(
      "The identifier for the entity to search. Examples:\n" +
        '  - Gene: "7157" (NCBI Gene ID for TP53)\n' +
        '  - Chemical: "D000068877" (MeSH ID for imatinib)\n' +
        '  - Disease: "D009369" (MeSH ID for neoplasms)\n' +
        '  - Variant: "rs121913529" (dbSNP rsID)'
    ),
  entity_type: z
    .enum(["GENE", "CHEMICAL", "DISEASE", "VARIANT"])
    .describe(
      "The type of biomedical entity. Must match the identifier type:\n" +
        "  - GENE: NCBI Gene IDs\n" +
        "  - CHEMICAL: MeSH or ChEBI identifiers\n" +
        "  - DISEASE: MeSH or OMIM identifiers\n" +
        "  - VARIANT: dbSNP rsIDs or HGVS notation"
    ),
  limit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .default(20)
    .describe("Maximum number of articles to return (1-100, default 20)."),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const pubtatorSearch: ToolModule = {
  definition: {
    name: "pubtator_search",
    description:
      "Search for PubMed articles that mention a specific biomedical entity using " +
      "PubTator3's entity-aware search. Unlike keyword search, this finds articles " +
      "where the entity has been specifically identified and normalized by NER models, " +
      "reducing false positives from ambiguous gene/protein names.\n\n" +
      "**When to use this tool:**\n" +
      "- To find all articles that mention a specific gene (by NCBI Gene ID)\n" +
      "- To find literature about a specific chemical compound (by MeSH/ChEBI ID)\n" +
      "- To find articles discussing a specific disease (by MeSH/OMIM ID)\n" +
      "- To find papers mentioning a specific genetic variant (by rsID)\n" +
      "- When you want entity-normalized search rather than keyword search\n\n" +
      "**Tips:**\n" +
      "- Use pubtator_annotate first on a known article to discover entity IDs\n" +
      "- Gene IDs can be found via MyGene.info or NCBI Gene\n" +
      "- MeSH IDs can be found via PubMed MeSH Browser\n\n" +
      "**Follow-up tools:**\n" +
      "- Use get_article_details for full abstracts of found articles\n" +
      "- Use pubtator_annotate to see all entities in the found articles\n" +
      "- Use pubtator_relations to explore relationships involving this entity",
    inputSchema,
  },

  async handler(args) {
    const { entity_id, entity_type, limit } = inputSchema.parse(args);

    await rateLimiter.acquire();

    const typeTag = ENTITY_TYPE_MAP[entity_type];
    const searchTerm = `@${typeTag}_${entity_id}`;
    const url = `${PUBTATOR_BASE}/search/?text=${encodeURIComponent(searchTerm)}&page_size=${limit}`;

    let response: PubTatorSearchResponse;
    try {
      response = await fetchJSON<PubTatorSearchResponse>(url, {
        timeout: 60_000,
      });
    } catch (err) {
      if (err instanceof HttpError) {
        return toolError(
          `PubTator3 search failed (HTTP ${err.status})`,
          { url: err.url, body: err.body }
        );
      }
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`PubTator3 search failed: ${msg}`);
    }

    // The API may return results in different shapes
    let rawResults: PubTatorSearchResult[] = [];
    if (Array.isArray(response)) {
      rawResults = response as PubTatorSearchResult[];
    } else if (response.results && Array.isArray(response.results)) {
      rawResults = response.results;
    }

    const results = rawResults.slice(0, limit).map((item) => ({
      pmid: item.pmid || String(item.pmid ?? ""),
      title: item.title || "",
      journal: item.journal || "",
      date: item.date || "",
      doi: item.doi || null,
    }));

    return toolResult({
      entity_id,
      entity_type,
      total_count: response.count ?? results.length,
      returned_count: results.length,
      results,
    });
  },
};

export default pubtatorSearch;
