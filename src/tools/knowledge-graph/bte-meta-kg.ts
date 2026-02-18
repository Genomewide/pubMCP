/**
 * get_bte_meta_knowledge_graph — Retrieve the BTE meta knowledge graph,
 * which describes all available node categories, predicates, and API sources.
 * Results are cached in memory since the meta KG changes infrequently.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON } from "../../lib/http.js";

const META_KG_URL = "https://bte.transltr.io/v1/meta_knowledge_graph";

let cachedMetaKG: Record<string, unknown> | null = null;

const inputSchema = z.object({});

export const getBteMetaKg: ToolModule = {
  definition: {
    name: "get_bte_meta_knowledge_graph",
    description:
      `Retrieve the BioThings Explorer (BTE) meta knowledge graph. This describes ` +
      `all node categories, edge predicates, and upstream data sources that BTE can ` +
      `query.\n\n` +
      `Use this to discover:\n` +
      `- Which subject/object category pairs are supported\n` +
      `- Which predicates are available for a given category pair\n` +
      `- Which APIs and data sources back each edge type\n\n` +
      `Results are cached after the first call since the meta KG changes infrequently.`,
    inputSchema,
  },

  handler: async (_args) => {
    try {
      if (cachedMetaKG) {
        return toolResult(cachedMetaKG);
      }

      const metaKG = await fetchJSON<Record<string, unknown>>(META_KG_URL, {
        timeout: 30_000,
      });

      cachedMetaKG = metaKG;

      return toolResult(metaKG);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to fetch BTE meta knowledge graph: ${msg}`);
    }
  },
};

