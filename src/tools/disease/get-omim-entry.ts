/**
 * get_omim_entry — Retrieve a gene/phenotype entry from OMIM (Online Mendelian
 * Inheritance in Man).
 *
 * Requires the OMIM_API_KEY environment variable.
 * API: GET https://api.omim.org/api/entry?mimNumber={mim_number}&include={includes}&format=json
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON, HttpError } from "../../lib/http.js";

/* ------------------------------------------------------------------ */
/*  Constants                                                         */
/* ------------------------------------------------------------------ */

const BASE = "https://api.omim.org/api";

const DEFAULT_INCLUDES = [
  "text:clinicalFeatures",
  "text:molecularGenetics",
  "text:pathogenesis",
  "clinicalSynopsis",
  "geneMap",
];

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  mim_number: z
    .string()
    .describe("The MIM number for the OMIM entry (e.g. '601728')."),
  include: z
    .array(z.string())
    .optional()
    .describe(
      "Sections to include in the response. Defaults to: " +
      "text:clinicalFeatures, text:molecularGenetics, text:pathogenesis, " +
      "clinicalSynopsis, geneMap."
    ),
});

/* ------------------------------------------------------------------ */
/*  API response shapes (minimal typing)                              */
/* ------------------------------------------------------------------ */

interface OmimResponse {
  omim: {
    entryList: Array<{
      entry: Record<string, unknown>;
    }>;
  };
}

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const getOmimEntry: ToolModule = {
  definition: {
    name: "get_omim_entry",
    description:
      "Retrieve detailed OMIM (Online Mendelian Inheritance in Man) entries by MIM " +
      "number. Returns clinical features, molecular genetics, pathogenesis, clinical " +
      "synopsis, and gene map data. Requires the OMIM_API_KEY environment variable.",
    inputSchema,
  },

  async handler(args) {
    const apiKey = process.env.OMIM_API_KEY;
    if (!apiKey) {
      return toolError(
        "OMIM_API_KEY environment variable is not set. " +
        "Please obtain an API key from https://omim.org/api and set it as OMIM_API_KEY."
      );
    }

    const { mim_number, include } = inputSchema.parse(args);

    const includes = (include ?? DEFAULT_INCLUDES).join(",");

    const url =
      `${BASE}/entry?mimNumber=${encodeURIComponent(mim_number)}` +
      `&include=${encodeURIComponent(includes)}` +
      `&format=json`;

    let response: OmimResponse;
    try {
      response = await fetchJSON<OmimResponse>(url, {
        headers: { ApiKey: apiKey },
      });
    } catch (err) {
      if (err instanceof HttpError) {
        return toolError(
          `OMIM API request failed (HTTP ${err.status})`,
          { url: err.url, body: err.body }
        );
      }
      throw err;
    }

    /* ---------- Parse the entry from the response ---------- */
    const entryList = response?.omim?.entryList;
    if (!entryList || entryList.length === 0) {
      return toolError(`No OMIM entry found for MIM number: ${mim_number}`);
    }

    const entry = entryList[0].entry;

    return toolResult({
      mim_number,
      entry,
    });
  },
};

