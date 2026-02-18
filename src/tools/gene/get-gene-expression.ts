/**
 * get_gene_expression — Retrieve tissue-level RNA expression data
 * from the Human Protein Atlas.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchText } from "../../lib/http.js";
import { gunzipSync } from "node:zlib";

const HPA_API = "https://www.proteinatlas.org/api/search_download.php";

// Base columns always requested
const BASE_COLUMNS = "g,eg,rnats,rnatd,rnatss,rnatsm,scl";
// Optional column sets
const SINGLE_CELL_COLUMNS = "rnascs,rnascd";
const BRAIN_COLUMNS = "rnabrs,rnabrd";

interface HpaEntry {
  Gene: string;
  "Gene synonym"?: string;
  "RNA tissue specific nTPM"?: string;
  "RNA tissue distribution"?: string;
  "RNA tissue specificity score"?: string;
  "RNA single cell type specific nTPM"?: string;
  "RNA single cell type distribution"?: string;
  "RNA brain regional specific nTPM"?: string;
  "RNA brain regional distribution"?: string;
  "Subcellular location"?: string;
  [key: string]: unknown;
}

const inputSchema = z.object({
  gene: z
    .string()
    .describe("Gene symbol to look up (e.g. 'BRCA1', 'TP53', 'INS')."),
  include_single_cell: z
    .boolean()
    .optional()
    .default(false)
    .describe("Include single-cell RNA expression data (default false)."),
  include_brain: z
    .boolean()
    .optional()
    .default(false)
    .describe("Include brain-regional RNA expression data (default false)."),
});

export const getGeneExpression: ToolModule = {
  definition: {
    name: "get_gene_expression",
    description:
      `Retrieve RNA expression data from the Human Protein Atlas for a given gene.\n\n` +
      `**Default data returned:**\n` +
      `- Tissue-specific expression (nTPM values)\n` +
      `- Tissue distribution classification\n` +
      `- Tissue specificity score\n` +
      `- Tissue specificity classification (e.g. tissue enriched, group enriched, low specificity)\n` +
      `- Subcellular localization\n\n` +
      `**Optional data:**\n` +
      `- Single-cell type expression (set include_single_cell=true)\n` +
      `- Brain-regional expression (set include_brain=true)\n\n` +
      `Expression values are in normalized Transcripts Per Million (nTPM). ` +
      `This data is useful for understanding where a gene is active, which is ` +
      `critical for interpreting variant pathogenicity and drug targeting.`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const symbol = parsed.gene.toUpperCase();

    // Build column list
    let columns = BASE_COLUMNS;
    if (parsed.include_single_cell) {
      columns += `,${SINGLE_CELL_COLUMNS}`;
    }
    if (parsed.include_brain) {
      columns += `,${BRAIN_COLUMNS}`;
    }

    const url =
      `${HPA_API}?search=${encodeURIComponent(symbol)}` +
      `&format=json&columns=${encodeURIComponent(columns)}`;

    try {
      // HPA API sometimes returns gzip even without Accept-Encoding: gzip.
      // Fetch as raw response and handle decompression.
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const buf = Buffer.from(await response.arrayBuffer());
      let text: string;
      // Check for gzip magic bytes (1f 8b)
      if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b) {
        text = gunzipSync(buf).toString("utf-8");
      } else {
        text = buf.toString("utf-8");
      }
      const results: HpaEntry[] = JSON.parse(text);

      if (!results || results.length === 0) {
        return toolError(
          `No expression data found for "${symbol}" in the Human Protein Atlas. ` +
          `Verify this is a valid human gene symbol.`
        );
      }

      // Find exact match for the gene symbol (HPA may return partial matches)
      const exactMatch = results.find(
        (entry) => entry.Gene?.toUpperCase() === symbol
      );
      const entry = exactMatch ?? results[0];

      // Parse tissue expression into structured form
      const tissueExpression = parseTissueExpression(
        entry["RNA tissue specific nTPM"]
      );

      const result: Record<string, unknown> = {
        gene_symbol: entry.Gene,
        ensembl_gene: entry["Gene synonym"] ?? null,
        tissue_expression: {
          specificity_score: entry["RNA tissue specificity score"] ?? null,
          distribution: entry["RNA tissue distribution"] ?? null,
          specificity_classification: entry["RNA tissue specificity classification"] ?? null,
          top_tissues: tissueExpression.slice(0, 15),
          all_tissues_count: tissueExpression.length,
        },
        subcellular_location: entry["Subcellular location"] ?? null,
      };

      if (parsed.include_single_cell) {
        const scExpression = parseTissueExpression(
          entry["RNA single cell type specific nTPM"]
        );
        result.single_cell_expression = {
          distribution: entry["RNA single cell type distribution"] ?? null,
          top_cell_types: scExpression.slice(0, 15),
          all_cell_types_count: scExpression.length,
        };
      }

      if (parsed.include_brain) {
        const brainExpression = parseTissueExpression(
          entry["RNA brain regional specific nTPM"]
        );
        result.brain_expression = {
          distribution: entry["RNA brain regional distribution"] ?? null,
          top_regions: brainExpression.slice(0, 15),
          all_regions_count: brainExpression.length,
        };
      }

      return toolResult(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Gene expression lookup failed: ${msg}`);
    }
  },
};

/**
 * Parse HPA tissue expression strings like "tissue1: 123.4;tissue2: 56.7"
 * into sorted array of { tissue, nTPM } objects.
 */
function parseTissueExpression(
  raw: string | undefined | null
): Array<{ tissue: string; nTPM: number }> {
  if (!raw || typeof raw !== "string") return [];

  const entries: Array<{ tissue: string; nTPM: number }> = [];

  const parts = raw.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;

    const colonIdx = trimmed.lastIndexOf(":");
    if (colonIdx === -1) continue;

    const tissue = trimmed.slice(0, colonIdx).trim();
    const valueStr = trimmed.slice(colonIdx + 1).trim();
    const nTPM = parseFloat(valueStr);

    if (tissue && !isNaN(nTPM)) {
      entries.push({ tissue, nTPM });
    }
  }

  // Sort descending by expression level
  entries.sort((a, b) => b.nTPM - a.nTPM);
  return entries;
}

