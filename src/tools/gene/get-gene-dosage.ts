/**
 * get_gene_dosage — Retrieve ClinGen dosage sensitivity information
 * for a human gene via MyGene.info.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON } from "../../lib/http.js";

const MYGENE_QUERY_URL = "https://mygene.info/v3/query";

interface ClinGenDosage {
  haploinsufficiency?: {
    score?: number | string;
    disease_id?: string;
    [key: string]: unknown;
  };
  triplosensitivity?: {
    score?: number | string;
    disease_id?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface MyGeneQueryResponse {
  hits: Array<{
    _id: string;
    _score: number;
    symbol?: string;
    clingen?: ClinGenDosage;
    [key: string]: unknown;
  }>;
  total: number;
}

const HI_INTERPRETATIONS: Record<string, string> = {
  "0": "No evidence for haploinsufficiency.",
  "1": "Little evidence for haploinsufficiency.",
  "2": "Some evidence for haploinsufficiency (emerging).",
  "3": "Sufficient evidence for haploinsufficiency. Heterozygous loss-of-function is pathogenic.",
  "30": "Gene associated with autosomal recessive phenotype. Two copies must be lost for disease.",
  "40": "Dosage sensitivity unlikely (haploinsufficiency).",
};

const TS_INTERPRETATIONS: Record<string, string> = {
  "0": "No evidence for triplosensitivity.",
  "1": "Little evidence for triplosensitivity.",
  "2": "Some evidence for triplosensitivity (emerging).",
  "3": "Sufficient evidence for triplosensitivity. Gain of one copy is pathogenic.",
  "40": "Dosage sensitivity unlikely (triplosensitivity).",
};

function interpretScore(
  score: number | string | undefined | null,
  table: Record<string, string>
): string {
  if (score === undefined || score === null) return "Not evaluated.";
  const key = String(score);
  return table[key] ?? `Unknown score value: ${key}`;
}

const inputSchema = z.object({
  gene: z
    .string()
    .describe("Official HGNC gene symbol (e.g. 'BRCA1', 'TP53', 'SCN1A')."),
});

export const getGeneDosage: ToolModule = {
  definition: {
    name: "get_gene_dosage",
    description:
      `Retrieve ClinGen dosage sensitivity data for a human gene.\n\n` +
      `ClinGen evaluates genes for:\n` +
      `- **Haploinsufficiency (HI)**: Whether loss of one copy causes disease (score 0-3)\n` +
      `- **Triplosensitivity (TS)**: Whether gain of one copy causes disease (score 0-3)\n\n` +
      `**Score interpretation:**\n` +
      `- 0: No evidence\n` +
      `- 1: Little evidence\n` +
      `- 2: Emerging evidence\n` +
      `- 3: Sufficient evidence for dosage pathogenicity\n` +
      `- 30: Autosomal recessive (HI only)\n` +
      `- 40: Dosage sensitivity unlikely\n\n` +
      `This is essential for interpreting CNVs (copy number variants) and structural variants.`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const symbol = parsed.gene.toUpperCase();

    const url =
      `${MYGENE_QUERY_URL}?q=symbol:${encodeURIComponent(symbol)}` +
      `&fields=clingen&species=human&size=1`;

    try {
      const queryResult = await fetchJSON<MyGeneQueryResponse>(url);

      if (!queryResult.hits || queryResult.hits.length === 0) {
        return toolError(
          `Gene "${symbol}" not found in MyGene.info. ` +
          `Verify this is a valid HGNC gene symbol.`
        );
      }

      const hit = queryResult.hits[0];
      const clingen = hit.clingen;

      if (!clingen) {
        return toolResult({
          gene_symbol: hit.symbol ?? symbol,
          mygene_id: hit._id,
          clingen_dosage: null,
          note: "No ClinGen dosage sensitivity data available for this gene. " +
                "The gene may not yet have been evaluated by ClinGen.",
        });
      }

      const hiScore = clingen.haploinsufficiency?.score;
      const tsScore = clingen.triplosensitivity?.score;

      return toolResult({
        gene_symbol: hit.symbol ?? symbol,
        mygene_id: hit._id,
        clingen_dosage: {
          haploinsufficiency: {
            score: hiScore ?? null,
            interpretation: interpretScore(hiScore, HI_INTERPRETATIONS),
            disease_id: clingen.haploinsufficiency?.disease_id ?? null,
          },
          triplosensitivity: {
            score: tsScore ?? null,
            interpretation: interpretScore(tsScore, TS_INTERPRETATIONS),
            disease_id: clingen.triplosensitivity?.disease_id ?? null,
          },
        },
        clinical_note:
          "ClinGen dosage evaluations are curated assertions. A score of 3 for " +
          "haploinsufficiency means heterozygous deletions encompassing this gene " +
          "are expected to be pathogenic. Use in conjunction with gene constraint " +
          "(gnomAD pLI/LOEUF) for comprehensive assessment.",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Gene dosage lookup failed: ${msg}`);
    }
  },
};

