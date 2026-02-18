/**
 * search_pubmed — Search the PubMed database for biomedical literature.
 *
 * Flow:
 *   1. ESearch: query PubMed to get matching PMIDs and query translation
 *   2. EFetch: retrieve article summaries for matched PMIDs
 *
 * Supports sorting, date ranges, and configurable result limits.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import {
  makeNCBIRequest,
  NCBI_API_BASE,
  parseArticleSummary,
  getElements,
  getTextContent,
} from "../../lib/ncbi-xml.js";

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  query: z
    .string()
    .describe(
      "PubMed search query. Supports full PubMed query syntax including " +
        "Boolean operators (AND, OR, NOT), field tags ([ti], [au], [mesh], [tiab], etc.), " +
        "and phrase searching with double quotes. Examples:\n" +
        '  - "BRCA1 AND breast cancer"\n' +
        '  - "machine learning[ti] AND drug discovery[mesh]"\n' +
        '  - "Smith J[au] AND 2023[dp]"'
    ),
  max_results: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .default(20)
    .describe("Maximum number of results to return (1-50, default 20)."),
  sort: z
    .enum(["relevance", "pub_date", "first_author", "journal"])
    .optional()
    .default("relevance")
    .describe(
      "Sort order for results. Options:\n" +
        '  - "relevance": Best match (default)\n' +
        '  - "pub_date": Most recent first\n' +
        '  - "first_author": Alphabetical by first author\n' +
        '  - "journal": Alphabetical by journal name'
    ),
  mindate: z
    .string()
    .optional()
    .describe(
      "Minimum publication date filter (format: YYYY/MM/DD or YYYY/MM or YYYY). " +
        'Example: "2020/01/01"'
    ),
  maxdate: z
    .string()
    .optional()
    .describe(
      "Maximum publication date filter (format: YYYY/MM/DD or YYYY/MM or YYYY). " +
        'Example: "2024/12/31"'
    ),
});

/* ------------------------------------------------------------------ */
/*  Sort parameter mapping                                            */
/* ------------------------------------------------------------------ */

const SORT_MAP: Record<string, string> = {
  relevance: "relevance",
  pub_date: "pub+date",
  first_author: "first+author",
  journal: "journal",
};

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const searchPubmed: ToolModule = {
  definition: {
    name: "search_pubmed",
    description:
      "Search the PubMed database for biomedical literature. Returns article summaries " +
      "including titles, authors, journal, year, abstract snippets, and DOIs.\n\n" +
      "**When to use this tool:**\n" +
      "- Finding published research on a biomedical topic\n" +
      "- Identifying key papers about a gene, disease, drug, or biological process\n" +
      "- Searching for recent publications by a specific author\n" +
      "- Gathering evidence from the literature to support or refute a hypothesis\n\n" +
      "**Tips for effective searches:**\n" +
      "- Use MeSH terms for precise topic searches (e.g., 'Neoplasms[mesh]')\n" +
      "- Combine terms with AND/OR/NOT for complex queries\n" +
      "- Use field tags like [ti] (title), [tiab] (title/abstract), [au] (author)\n" +
      "- Use date filters to focus on recent literature\n\n" +
      "**Follow-up tools:**\n" +
      "- Use get_article_details for full abstracts and metadata of specific articles\n" +
      "- Use get_citations to find papers that cite a key article\n" +
      "- Use get_related_articles to discover similar papers\n" +
      "- Use pubtator_annotate to extract named entities from articles",
    inputSchema,
  },

  async handler(args) {
    const { query, max_results, sort, mindate, maxdate } =
      inputSchema.parse(args);

    /* ---------- Step 1: ESearch ---------- */
    const esearchParams = new URLSearchParams({
      db: "pubmed",
      term: query,
      retmax: String(max_results),
      sort: SORT_MAP[sort] || "relevance",
      retmode: "xml",
      usehistory: "n",
    });

    if (mindate) {
      esearchParams.set("mindate", mindate);
      esearchParams.set("datetype", "pdat");
    }
    if (maxdate) {
      esearchParams.set("maxdate", maxdate);
      if (!mindate) esearchParams.set("datetype", "pdat");
    }

    const esearchUrl = `${NCBI_API_BASE}/esearch.fcgi?${esearchParams.toString()}`;
    const esearchDoc = await makeNCBIRequest(esearchUrl);

    if (!esearchDoc) {
      return toolError("PubMed search failed: unable to reach NCBI ESearch API.");
    }

    const totalCountText = getTextContent(
      esearchDoc.documentElement,
      "Count"
    );
    const totalCount = totalCountText ? parseInt(totalCountText, 10) : 0;

    const queryTranslation =
      getTextContent(esearchDoc.documentElement, "QueryTranslation") || query;

    const idElements = getElements(esearchDoc.documentElement, "Id");
    const pmids = idElements
      .map((el) => el.textContent?.trim())
      .filter((id): id is string => !!id);

    if (pmids.length === 0) {
      return toolResult({
        query_translation: queryTranslation,
        total_count: totalCount,
        returned_count: 0,
        articles: [],
      });
    }

    /* ---------- Step 2: EFetch ---------- */
    const efetchUrl = `${NCBI_API_BASE}/efetch.fcgi?db=pubmed&id=${pmids.join(",")}&retmode=xml`;
    const efetchDoc = await makeNCBIRequest(efetchUrl);

    if (!efetchDoc) {
      return toolError(
        "PubMed search succeeded but article fetch failed. PMIDs found: " +
          pmids.join(", ")
      );
    }

    const articleElements = getElements(
      efetchDoc.documentElement,
      "PubmedArticle"
    );
    const articles = articleElements.map((article) =>
      parseArticleSummary(article)
    );

    return toolResult({
      query_translation: queryTranslation,
      total_count: totalCount,
      returned_count: articles.length,
      articles,
    });
  },
};

export default searchPubmed;
