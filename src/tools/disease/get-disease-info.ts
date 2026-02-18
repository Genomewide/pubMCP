/**
 * get_disease_info — Query MyDisease.info for disease annotations.
 *
 * Flow:
 *   1. Search: GET /v1/query?q={disease}&fields={fields}&size=5
 *   2. If a hit is found, fetch details: GET /v1/disease/{_id}?fields={fields}
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON, HttpError } from "../../lib/http.js";

/* ------------------------------------------------------------------ */
/*  Constants                                                         */
/* ------------------------------------------------------------------ */

const BASE = "https://mydisease.info/v1";

const DEFAULT_FIELDS = [
  "mondo",
  "hpo",
  "ctd",
  "disease_ontology",
  "umls",
];

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  disease: z
    .string()
    .describe("Disease name or identifier to search for (e.g. 'Alzheimer disease', 'MONDO:0004975')."),
  fields: z
    .array(z.string())
    .optional()
    .describe(
      "List of annotation fields to retrieve. Defaults to: mondo, hpo, ctd, disease_ontology, umls."
    ),
});

/* ------------------------------------------------------------------ */
/*  API response shapes (minimal typing for safety)                   */
/* ------------------------------------------------------------------ */

interface QueryHit {
  _id: string;
  _score: number;
  [key: string]: unknown;
}

interface QueryResponse {
  total: number;
  hits: QueryHit[];
}

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const getDiseaseInfo: ToolModule = {
  definition: {
    name: "get_disease_info",
    description:
      "Look up disease annotations from MyDisease.info. Searches by disease name or " +
      "identifier and returns curated data from MONDO, HPO, CTD, Disease Ontology, " +
      "and UMLS (configurable via the fields parameter).",
    inputSchema,
  },

  async handler(args) {
    const { disease, fields } = inputSchema.parse(args);

    const fieldList = (fields ?? DEFAULT_FIELDS).join(",");

    /* ---------- Step 1: search ---------- */
    const queryUrl =
      `${BASE}/query?q=${encodeURIComponent(disease)}` +
      `&fields=${encodeURIComponent(fieldList)}` +
      `&size=5`;

    let queryResult: QueryResponse;
    try {
      queryResult = await fetchJSON<QueryResponse>(queryUrl);
    } catch (err) {
      if (err instanceof HttpError) {
        return toolError(
          `MyDisease.info query failed (HTTP ${err.status})`,
          { url: err.url, body: err.body }
        );
      }
      throw err;
    }

    if (!queryResult.hits || queryResult.hits.length === 0) {
      return toolError(`No results found for disease: "${disease}"`);
    }

    /* ---------- Step 2: fetch full record for the top hit ---------- */
    const topHit = queryResult.hits[0];
    const detailUrl =
      `${BASE}/disease/${encodeURIComponent(topHit._id)}` +
      `?fields=${encodeURIComponent(fieldList)}`;

    let detail: Record<string, unknown>;
    try {
      detail = await fetchJSON<Record<string, unknown>>(detailUrl);
    } catch (err) {
      if (err instanceof HttpError) {
        return toolError(
          `MyDisease.info detail fetch failed (HTTP ${err.status})`,
          { url: err.url, body: err.body }
        );
      }
      throw err;
    }

    return toolResult({
      query: disease,
      total_hits: queryResult.total,
      top_hit_id: topHit._id,
      top_hit_score: topHit._score,
      detail,
      other_hits: queryResult.hits.slice(1).map((h) => ({
        _id: h._id,
        _score: h._score,
      })),
    });
  },
};

export default getDiseaseInfo;
