/**
 * get_related_articles — Find articles related to a specific PubMed article
 * by content similarity.
 *
 * Flow:
 *   1. ELink with cmd=neighbor_score to find related PMIDs with relevance scores
 *   2. ESummary to fetch article metadata for the related articles
 *
 * Uses the shared fetchLinkedArticles helper. Keeps relevance_score.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchLinkedArticles } from "../../lib/ncbi-xml.js";

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  pmid: z
    .string()
    .describe("PubMed ID of the article to find related articles for."),
  max_results: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .default(20)
    .describe("Maximum number of related articles to return (1-50, default 20)."),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const getRelatedArticles: ToolModule = {
  definition: {
    name: "get_related_articles",
    description:
      "Find articles related to a specific PubMed article based on content similarity. " +
      "PubMed computes relatedness using a word-weighted algorithm that considers " +
      "title, abstract, MeSH terms, and other metadata. Results include a relevance " +
      "score indicating the strength of the relationship.\n\n" +
      "**When to use this tool:**\n" +
      "- To discover papers on similar topics that might not appear in keyword searches\n" +
      "- To expand a literature review beyond direct citations\n" +
      "- To find alternative approaches or methods for the same research question\n" +
      "- To identify papers that share MeSH terms or conceptual overlap\n\n" +
      "**What you get:**\n" +
      "- Total count of related articles in PubMed\n" +
      "- Article summaries sorted by relevance score (highest first)\n" +
      "- Each article includes a relevance_score (higher = more similar)\n\n" +
      "**Tips:**\n" +
      "- Higher relevance scores (> 50000000) indicate very strong similarity\n" +
      "- Results are pre-sorted by relevance, so top results are the most similar\n" +
      "- This uses PubMed's neighbor algorithm, different from simple keyword matching\n\n" +
      "**Related tools:**\n" +
      "- get_citations: find papers that cite the source article\n" +
      "- get_references: find papers that the source article cites\n" +
      "- search_pubmed: keyword-based literature search",
    inputSchema,
  },

  async handler(args) {
    const { pmid, max_results } = inputSchema.parse(args);

    try {
      const result = await fetchLinkedArticles(
        pmid,
        "cmd=neighbor_score",
        max_results
      );

      return toolResult({
        source_pmid: result.source_pmid,
        related_count: result.count,
        related_articles: result.articles,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(
        `Failed to fetch related articles for PMID ${pmid}: ${msg}`
      );
    }
  },
};

export default getRelatedArticles;
