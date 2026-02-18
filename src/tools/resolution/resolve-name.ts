/**
 * resolve_name — Resolve a human-readable name to one or more CURIEs
 * using the Translator Name Resolution Service (NameRes).
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON } from "../../lib/http.js";

const BASE_URL = "https://name-lookup.transltr.io/lookup";

interface NameResHit {
  curie: string;
  label: string;
  synonyms: string[];
  taxa: string[];
  types: string[];
  score: number;
  clique_identifier_count: number;
  highlighting?: Record<string, unknown>;
}

const inputSchema = z.object({
  string: z
    .string()
    .describe("The name or partial name to resolve (e.g. 'diabetes', 'BRCA1', 'ibuprofen')."),
  autocomplete: z
    .boolean()
    .optional()
    .describe("If true, enable prefix/autocomplete matching. Useful for typeahead-style queries."),
  biolink_type: z
    .array(z.string())
    .optional()
    .describe(
      "Filter results to specific Biolink types (e.g. ['biolink:Gene', 'biolink:Disease']). " +
      "Omit to search all entity types."
    ),
  only_prefixes: z
    .string()
    .optional()
    .describe("Comma-separated CURIE prefixes to include (e.g. 'MONDO,HP')."),
  exclude_prefixes: z
    .string()
    .optional()
    .describe("Comma-separated CURIE prefixes to exclude (e.g. 'UMLS,SNOMEDCT')."),
  only_taxa: z
    .string()
    .optional()
    .describe("Comma-separated NCBI Taxonomy IDs to filter by (e.g. 'NCBITaxon:9606' for human)."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .describe("Maximum number of results to return (1-100, default 10)."),
});

export const resolveName: ToolModule = {
  definition: {
    name: "resolve_name",
    description:
      `Resolve a free-text name (gene, disease, drug, phenotype, etc.) to standardized CURIEs ` +
      `using the Translator Name Resolution Service.\n\n` +
      `**How to choose the right CURIE from the results:**\n` +
      `- **types**: Pick the result whose Biolink type matches your intent (e.g. biolink:Gene vs biolink:Protein).\n` +
      `- **taxa**: For genes/proteins, verify the taxon is correct (NCBITaxon:9606 = human).\n` +
      `- **score**: Higher scores indicate better text matches.\n` +
      `- **clique_identifier_count**: Higher counts mean the identifier is well-connected across ` +
      `databases, which generally indicates a more canonical/authoritative CURIE.\n` +
      `- Prefer MONDO CURIEs for diseases, HGNC for human genes, CHEBI for chemicals, HP for phenotypes.\n\n` +
      `Use biolink_type to narrow results when the query is ambiguous (e.g. "TP53" could be a gene or protein).`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);

    const params = new URLSearchParams();
    params.set("string", parsed.string);
    params.set("highlighting", "true");

    if (parsed.autocomplete !== undefined) {
      params.set("autocomplete", String(parsed.autocomplete));
    }
    if (parsed.only_prefixes) {
      params.set("only_prefixes", parsed.only_prefixes);
    }
    if (parsed.exclude_prefixes) {
      params.set("exclude_prefixes", parsed.exclude_prefixes);
    }
    if (parsed.only_taxa) {
      params.set("only_taxa", parsed.only_taxa);
    }
    if (parsed.limit !== undefined) {
      params.set("limit", String(parsed.limit));
    }

    // biolink_type is an array; each value is a separate query parameter
    let url = `${BASE_URL}?${params.toString()}`;
    if (parsed.biolink_type && parsed.biolink_type.length > 0) {
      for (const bt of parsed.biolink_type) {
        url += `&biolink_type=${encodeURIComponent(bt)}`;
      }
    }

    try {
      const results = await fetchJSON<NameResHit[]>(url);

      if (!results || results.length === 0) {
        return toolResult({
          query: parsed.string,
          count: 0,
          results: [],
          hint: "No matches found. Try a broader query, different spelling, or remove biolink_type filters.",
        });
      }

      const formatted = results.map((hit) => ({
        curie: hit.curie,
        label: hit.label,
        types: hit.types,
        taxa: hit.taxa,
        synonyms: hit.synonyms.slice(0, 5),
        score: hit.score,
        clique_identifier_count: hit.clique_identifier_count,
      }));

      return toolResult({
        query: parsed.string,
        count: formatted.length,
        results: formatted,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Name resolution failed: ${msg}`);
    }
  },
};

