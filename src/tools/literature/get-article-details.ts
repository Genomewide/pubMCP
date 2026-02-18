/**
 * get_article_details — Retrieve full metadata for one or more PubMed articles.
 *
 * Flow:
 *   1. EFetch: retrieve full XML records for the given PMIDs
 *   2. Parse each PubmedArticle element into a detailed article record
 *
 * Returns structured data including full abstract (with structured sections),
 * author affiliations, MeSH terms, grants, publication types, and more.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import {
  makeNCBIRequest,
  NCBI_API_BASE,
  parseArticleDetails,
  getElements,
} from "../../lib/ncbi-xml.js";

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  pmids: z
    .array(z.string())
    .min(1)
    .max(10)
    .describe(
      "Array of PubMed IDs to retrieve (1-10). Example: [\"35925478\", \"33024307\"]"
    ),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const getArticleDetails: ToolModule = {
  definition: {
    name: "get_article_details",
    description:
      "Retrieve detailed metadata for specific PubMed articles by their PMIDs. " +
      "Returns comprehensive information including full abstracts (with structured " +
      "sections like Background, Methods, Results, Conclusions), complete author " +
      "lists with affiliations, MeSH descriptor terms, publication types, keywords, " +
      "grant funding information, and direct URLs.\n\n" +
      "**When to use this tool:**\n" +
      "- After search_pubmed to get full details of interesting articles\n" +
      "- When you have a PMID and need the complete abstract text\n" +
      "- To retrieve MeSH terms for understanding how an article is indexed\n" +
      "- To find author affiliations and funding sources\n" +
      "- To check publication type (review, clinical trial, meta-analysis, etc.)\n\n" +
      "**What you get:**\n" +
      "- Full abstract text (plain and structured with labeled sections)\n" +
      "- Authors with first/last names, initials, and institutional affiliations\n" +
      "- Journal info (title, ISO abbreviation, volume, issue)\n" +
      "- MeSH terms with major topic flags and qualifiers\n" +
      "- Keywords, publication types, grants, DOI, PMC ID\n" +
      "- Direct URLs to PubMed, DOI, and PubMed Central\n\n" +
      "**Follow-up tools:**\n" +
      "- Use get_citations to find who has cited this article\n" +
      "- Use get_related_articles to find similar papers\n" +
      "- Use get_references to see what this article cites\n" +
      "- Use pubtator_annotate to extract biomedical entities from the text",
    inputSchema,
  },

  async handler(args) {
    const { pmids } = inputSchema.parse(args);

    const efetchUrl = `${NCBI_API_BASE}/efetch.fcgi?db=pubmed&id=${pmids.join(",")}&retmode=xml`;
    const efetchDoc = await makeNCBIRequest(efetchUrl);

    if (!efetchDoc) {
      return toolError(
        "Failed to fetch article details from NCBI. Please verify the PMIDs and try again.",
        { pmids }
      );
    }

    const articleElements = getElements(
      efetchDoc.documentElement,
      "PubmedArticle"
    );

    if (articleElements.length === 0) {
      return toolError(
        "No articles found for the provided PMIDs. They may be invalid or removed.",
        { pmids }
      );
    }

    const articles = articleElements.map((article) =>
      parseArticleDetails(article)
    );

    return toolResult({ articles });
  },
};

export default getArticleDetails;
