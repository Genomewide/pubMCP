/**
 * get_citations — Find articles that cite a specific PubMed article.
 *
 * Flow:
 *   1. ELink with linkname=pubmed_pubmed_citedin to find citing PMIDs
 *   2. ESummary to fetch article metadata for the citing articles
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
    .describe("PubMed ID of the article whose citations you want to find."),
  max_results: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .default(20)
    .describe("Maximum number of citing articles to return (1-50, default 20)."),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const getCitations: ToolModule = {
  definition: {
    name: "get_citations",
    description:
      "Find articles that cite a specific PubMed article (forward citation tracking). " +
      "This is the equivalent of clicking \"Cited by\" on a PubMed article page.\n\n" +
      "**When to use this tool:**\n" +
      "- To trace how a seminal paper has influenced subsequent research\n" +
      "- To find the most recent work building on a particular finding\n" +
      "- To assess the impact and reach of a specific publication\n" +
      "- To discover follow-up studies, replications, or contradicting evidence\n\n" +
      "**What you get:**\n" +
      "- Total citation count from PubMed's citation index\n" +
      "- Article summaries for each citing paper (title, authors, journal, date, DOI)\n\n" +
      "**Tips:**\n" +
      "- Citation data comes from PubMed Central and may not include all citations\n" +
      "- Very recent articles may not yet appear in citation indices\n" +
      "- Use get_article_details on interesting citations for full abstracts\n\n" +
      "**Related tools:**\n" +
      "- get_references: find what THIS article cites (backward tracking)\n" +
      "- get_related_articles: find similar articles by content similarity",
    inputSchema,
  },

  async handler(args) {
    const { pmid, max_results } = inputSchema.parse(args);

    try {
      const result = await fetchLinkedArticles(
        pmid,
        "linkname=pubmed_pubmed_citedin",
        max_results
      );

      // Strip relevance_score from citations (not meaningful for citation lists)
      const citations = result.articles.map(
        ({ relevance_score: _, ...article }) => article
      );

      return toolResult({
        source_pmid: result.source_pmid,
        citation_count: result.count,
        citations,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to fetch citations for PMID ${pmid}: ${msg}`);
    }
  },
};

export default getCitations;
