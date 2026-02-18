/**
 * get_references — Find articles referenced by a specific PubMed article.
 *
 * Flow:
 *   1. ELink with linkname=pubmed_pubmed_refs to find referenced PMIDs
 *   2. ESummary to fetch article metadata for the referenced articles
 *
 * Uses the shared fetchLinkedArticles helper.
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
    .describe("PubMed ID of the article whose references you want to retrieve."),
  max_results: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .default(20)
    .describe("Maximum number of references to return (1-50, default 20)."),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const getReferences: ToolModule = {
  definition: {
    name: "get_references",
    description:
      "Find articles that a specific PubMed article cites in its reference list " +
      "(backward citation tracking). This is the equivalent of looking at the " +
      "bibliography/reference section of a paper.\n\n" +
      "**When to use this tool:**\n" +
      "- To understand the foundational work that a paper builds upon\n" +
      "- To trace the intellectual lineage of a research finding\n" +
      "- To find seminal papers in a field by looking at what key papers cite\n" +
      "- To build a comprehensive bibliography for a topic\n" +
      "- To verify that a claim is supported by its cited sources\n\n" +
      "**What you get:**\n" +
      "- Total count of references linked in PubMed\n" +
      "- Article summaries for each referenced paper (title, authors, journal, date, DOI)\n\n" +
      "**Tips:**\n" +
      "- Not all references may be indexed in PubMed (books, non-PubMed journals)\n" +
      "- Reference data depends on PubMed Central full-text indexing\n" +
      "- Older articles may have incomplete reference data\n\n" +
      "**Related tools:**\n" +
      "- get_citations: find papers that cite THIS article (forward tracking)\n" +
      "- get_related_articles: find similar articles by content similarity\n" +
      "- get_article_details: get full metadata for any referenced article",
    inputSchema,
  },

  async handler(args) {
    const { pmid, max_results } = inputSchema.parse(args);

    try {
      const result = await fetchLinkedArticles(
        pmid,
        "linkname=pubmed_pubmed_refs",
        max_results
      );

      // Strip relevance_score from references (not meaningful for reference lists)
      const references = result.articles.map(
        ({ relevance_score: _, ...article }) => article
      );

      return toolResult({
        source_pmid: result.source_pmid,
        reference_count: result.count,
        references,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to fetch references for PMID ${pmid}: ${msg}`);
    }
  },
};

export default getReferences;
