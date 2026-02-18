/**
 * get_gene_info — Retrieve comprehensive gene information from MyGene.info.
 * Performs a two-step lookup: first queries by name/symbol, then fetches
 * full annotation for the best-matching gene.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON } from "../../lib/http.js";

const MYGENE_QUERY_URL = "https://mygene.info/v3/query";
const MYGENE_GENE_URL = "https://mygene.info/v3/gene";

const DEFAULT_FIELDS =
  "symbol,name,summary,go,pathway,interpro,genomic_pos,exac,clingen,uniprot,alias";

interface MyGeneQueryResponse {
  hits: Array<{
    _id: string;
    _score: number;
    symbol?: string;
    name?: string;
    [key: string]: unknown;
  }>;
  total: number;
}

const inputSchema = z.object({
  gene: z
    .string()
    .describe(
      "Gene symbol, name, or alias to search for (e.g. 'BRCA1', 'TP53', 'tumor protein p53')."
    ),
  fields: z
    .string()
    .optional()
    .describe(
      `Comma-separated fields to retrieve. ` +
      `Default: "${DEFAULT_FIELDS}". ` +
      `See https://docs.mygene.info/en/latest/doc/data.html for all available fields.`
    ),
});

export const getGeneInfo: ToolModule = {
  definition: {
    name: "get_gene_info",
    description:
      `Retrieve detailed gene information from MyGene.info for a human gene. ` +
      `Returns symbol, name, summary, GO annotations, pathways, protein domains (InterPro), ` +
      `genomic position, ExAC constraint metrics, ClinGen dosage sensitivity, ` +
      `UniProt identifiers, and aliases.\n\n` +
      `The tool first searches for the gene by name/symbol, then fetches the full annotation ` +
      `for the top hit. You can customize which fields are returned via the 'fields' parameter.`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const fields = parsed.fields ?? DEFAULT_FIELDS;

    // Step 1: Query for the gene to find the best match
    const queryUrl =
      `${MYGENE_QUERY_URL}?q=${encodeURIComponent(parsed.gene)}` +
      `&fields=symbol,name,summary,go,pathway,interpro,genomic_pos,exac,clingen,uniprot,alias` +
      `&species=human&size=1`;

    try {
      const queryResult = await fetchJSON<MyGeneQueryResponse>(queryUrl);

      if (!queryResult.hits || queryResult.hits.length === 0) {
        return toolError(
          `No human gene found matching "${parsed.gene}". ` +
          `Try using the official HGNC symbol, or a well-known alias.`
        );
      }

      const topHit = queryResult.hits[0];
      const geneId = topHit._id;

      // Step 2: Fetch full annotation with the requested fields
      const geneUrl =
        `${MYGENE_GENE_URL}/${encodeURIComponent(geneId)}` +
        `?fields=${encodeURIComponent(fields)}`;

      const geneData = await fetchJSON<Record<string, unknown>>(geneUrl);

      // Remove internal fields that aren't useful
      const { _score, ...cleanData } = geneData as Record<string, unknown> & { _score?: number };

      return toolResult({
        query: parsed.gene,
        mygene_id: geneId,
        data: cleanData,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Gene info lookup failed: ${msg}`);
    }
  },
};

