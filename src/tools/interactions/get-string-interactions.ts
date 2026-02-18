/**
 * get_string_interactions — Retrieve protein-protein interaction partners from
 * the STRING database (https://string-db.org).
 *
 * Adds a mandatory 1-second delay after each request per STRING's usage guidelines.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON, sleep, HttpError } from "../../lib/http.js";

/* ------------------------------------------------------------------ */
/*  Constants                                                         */
/* ------------------------------------------------------------------ */

const BASE = "https://string-db.org/api/json";

const DEFAULTS = {
  species: 9606,
  limit: 25,
  min_score: 400,
  network_type: "physical" as const,
};

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  gene: z
    .string()
    .describe("Gene symbol or protein identifier to query (e.g. 'TP53', 'BRCA1')."),
  species: z
    .number()
    .int()
    .optional()
    .describe("NCBI taxonomy ID. Defaults to 9606 (Homo sapiens)."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(500)
    .optional()
    .describe("Maximum number of interaction partners to return. Defaults to 25."),
  min_score: z
    .number()
    .int()
    .min(0)
    .max(1000)
    .optional()
    .describe(
      "Minimum combined confidence score (0-1000). Defaults to 400 (medium confidence)."
    ),
  network_type: z
    .enum(["functional", "physical"])
    .optional()
    .describe(
      'Type of interaction network: "functional" (all associations) or "physical" ' +
      '(direct binding). Defaults to "physical".'
    ),
});

/* ------------------------------------------------------------------ */
/*  API response shape (from STRING JSON endpoint)                    */
/* ------------------------------------------------------------------ */

interface StringInteraction {
  preferredName_A: string;
  preferredName_B: string;
  score: number;
  escore: number;
  dscore: number;
  tscore: number;
  ascore: number;
  [key: string]: unknown;
}

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const getStringInteractions: ToolModule = {
  definition: {
    name: "get_string_interactions",
    description:
      "Retrieve protein-protein interaction partners for a given gene/protein from " +
      "the STRING database. Returns scored interaction partners with evidence from " +
      "experimental data, curated databases, text mining, and co-expression.",
    inputSchema,
  },

  async handler(args) {
    const parsed = inputSchema.parse(args);

    const gene = parsed.gene;
    const species = parsed.species ?? DEFAULTS.species;
    const limit = parsed.limit ?? DEFAULTS.limit;
    const minScore = parsed.min_score ?? DEFAULTS.min_score;
    const networkType = parsed.network_type ?? DEFAULTS.network_type;

    const url =
      `${BASE}/interaction_partners` +
      `?identifiers=${encodeURIComponent(gene)}` +
      `&species=${species}` +
      `&limit=${limit}` +
      `&required_score=${minScore}` +
      `&network_type=${encodeURIComponent(networkType)}`;

    let interactions: StringInteraction[];
    try {
      interactions = await fetchJSON<StringInteraction[]>(url);
    } catch (err) {
      if (err instanceof HttpError) {
        return toolError(
          `STRING API request failed (HTTP ${err.status})`,
          { url: err.url, body: err.body }
        );
      }
      throw err;
    }

    /* Respect STRING's rate-limit recommendation: 1-second delay after request */
    await sleep(1000);

    if (!Array.isArray(interactions) || interactions.length === 0) {
      return toolError(
        `No interaction partners found for "${gene}" (species=${species}, ` +
        `min_score=${minScore}, network_type=${networkType}).`
      );
    }

    /* ---------- Transform to a cleaner output shape ---------- */
    const partners = interactions.map((i) => ({
      partner: i.preferredName_B,
      combined_score: i.score,
      experimental: i.escore,
      database: i.dscore,
      textmining: i.tscore,
      coexpression: i.ascore,
    }));

    return toolResult({
      query_gene: gene,
      species,
      network_type: networkType,
      interaction_count: partners.length,
      interactions: partners,
    });
  },
};

