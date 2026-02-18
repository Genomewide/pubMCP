/**
 * normalize_curie — Normalize one or more CURIEs using the Translator
 * Node Normalization service. Returns preferred identifiers, equivalent
 * identifiers, and semantic types.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON } from "../../lib/http.js";

const NODENORM_URL = "https://nodenorm.transltr.io/1.5/get_normalized_nodes";

interface NodeNormId {
  identifier: string;
  label?: string;
}

interface NodeNormResult {
  id: NodeNormId;
  equivalent_identifiers: NodeNormId[];
  type: string[];
}

type NodeNormResponse = Record<string, NodeNormResult | null>;

const inputSchema = z.object({
  curies: z
    .array(z.string())
    .min(1)
    .max(500)
    .describe(
      "One or more CURIEs to normalize (e.g. ['HGNC:11998', 'MONDO:0005148']). Max 500 per call."
    ),
  conflate: z
    .boolean()
    .optional()
    .describe("If true, conflate gene/protein nodes into a single clique (default false)."),
  drug_chemical_conflate: z
    .boolean()
    .optional()
    .describe("If true, conflate drug/chemical nodes into a single clique (default false)."),
  description: z
    .boolean()
    .optional()
    .describe("If true, include text descriptions when available."),
  individual_types: z
    .boolean()
    .optional()
    .describe("If true, return types for each equivalent identifier individually."),
});

export const normalizeCurie: ToolModule = {
  definition: {
    name: "normalize_curie",
    description:
      `Normalize CURIEs to their preferred/canonical form using the Translator Node Normalization service. ` +
      `Given one or more CURIEs (e.g. 'HGNC:11998', 'OMIM:147421'), returns the preferred identifier, ` +
      `label, equivalent identifiers across databases, and Biolink semantic types.\n\n` +
      `Use this to:\n` +
      `- Find the canonical/preferred CURIE for a given identifier\n` +
      `- Discover equivalent identifiers across databases (e.g. HGNC <-> NCBIGene <-> ENSEMBL)\n` +
      `- Determine the Biolink semantic type(s) of an entity\n` +
      `- Validate whether a CURIE is recognized by the Translator ecosystem`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);

    const body: Record<string, unknown> = {
      curies: parsed.curies,
    };
    if (parsed.conflate !== undefined) body.conflate = parsed.conflate;
    if (parsed.drug_chemical_conflate !== undefined) body.drug_chemical_conflate = parsed.drug_chemical_conflate;
    if (parsed.description !== undefined) body.description = parsed.description;
    if (parsed.individual_types !== undefined) body.individual_types = parsed.individual_types;

    try {
      const raw = await fetchJSON<NodeNormResponse>(NODENORM_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const normalized: Record<
        string,
        {
          preferred_id: string;
          preferred_label: string | null;
          equivalent_ids: { id: string; label: string | null }[];
          types: string[];
        } | null
      > = {};

      for (const curie of parsed.curies) {
        const entry = raw[curie];
        if (!entry) {
          normalized[curie] = null;
          continue;
        }

        normalized[curie] = {
          preferred_id: entry.id.identifier,
          preferred_label: entry.id.label ?? null,
          equivalent_ids: entry.equivalent_identifiers.map((eq) => ({
            id: eq.identifier,
            label: eq.label ?? null,
          })),
          types: entry.type,
        };
      }

      const found = Object.values(normalized).filter((v) => v !== null).length;
      const notFound = parsed.curies.length - found;

      return toolResult({
        total_queried: parsed.curies.length,
        found,
        not_found: notFound,
        results: normalized,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`CURIE normalization failed: ${msg}`);
    }
  },
};

