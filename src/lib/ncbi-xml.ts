/**
 * NCBI XML parsing helpers extracted from the original PubMed MCP.
 * Used by literature tools (search_pubmed, get_article_details, etc.)
 */
import { DOMParser } from "xmldom";

const NCBI_API_BASE = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const TOOL_NAME = "bioresearch-mcp";
const NCBI_API_KEY = process.env.NCBI_API_KEY;
const NCBI_TOOL_EMAIL =
  process.env.NCBI_TOOL_EMAIL || "anonymous@example.com";

// --- Types ---

export interface ArticleSummary {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  year: string;
  abstract_snippet: string;
  doi: string | null;
}

export interface ArticleDetails {
  pmid: string;
  title: string;
  abstract: string;
  abstract_structured: { label: string; text: string }[] | null;
  authors: {
    last_name: string;
    fore_name: string;
    initials: string;
    affiliations: string[];
  }[];
  journal: {
    title: string;
    iso_abbreviation: string;
    volume: string;
    issue: string;
  };
  pub_date: { year: string; month: string; day: string };
  mesh_terms: {
    descriptor: string;
    descriptor_ui: string;
    major_topic: boolean;
    qualifiers: { name: string; major_topic: boolean }[];
  }[];
  publication_types: string[];
  keywords: string[];
  doi: string | null;
  pmc_id: string | null;
  grants: { grant_id: string; agency: string; country: string }[];
  urls: { pubmed: string; doi: string | null; pmc: string | null };
}

export interface LinkedArticle {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  pub_date: string;
  doi: string | null;
}

// --- XML Helpers ---

export function getTextContent(
  parent: Element,
  tagName: string
): string | null {
  const elements = parent.getElementsByTagName(tagName);
  if (elements.length === 0) return null;
  return elements.item(0)?.textContent || null;
}

export function getAllTextContents(
  parent: Element,
  tagName: string
): string[] {
  const elements = parent.getElementsByTagName(tagName);
  const results: string[] = [];
  for (let i = 0; i < elements.length; i++) {
    const text = elements.item(i)?.textContent;
    if (text) results.push(text);
  }
  return results;
}

export function getElements(parent: Element, tagName: string): Element[] {
  const nodeList = parent.getElementsByTagName(tagName);
  const results: Element[] = [];
  for (let i = 0; i < nodeList.length; i++) {
    results.push(nodeList.item(i) as Element);
  }
  return results;
}

// --- NCBI Request ---

export async function makeNCBIRequest(
  url: string
): Promise<Document | null> {
  try {
    const finalUrl = new URL(url);
    if (NCBI_API_KEY) {
      finalUrl.searchParams.append("api_key", NCBI_API_KEY);
    }
    finalUrl.searchParams.append("email", NCBI_TOOL_EMAIL);
    finalUrl.searchParams.append("tool", TOOL_NAME);

    const response = await fetch(finalUrl.toString());
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const text = await response.text();
    const parser = new DOMParser();
    return parser.parseFromString(text, "text/xml");
  } catch (error) {
    console.error(`[bioresearch] NCBI request failed: ${url}`, error);
    return null;
  }
}

export { NCBI_API_BASE };

// --- Parsers ---

export function parseArticleSummary(article: Element): ArticleSummary {
  const pmid = getTextContent(article, "PMID") || "unknown";
  const title = getTextContent(article, "ArticleTitle") || "No title";

  const authorElements = getElements(article, "Author");
  const authors = authorElements
    .map((author) => {
      const lastName = getTextContent(author, "LastName") || "";
      const initials = getTextContent(author, "Initials") || "";
      return `${lastName} ${initials}`.trim();
    })
    .filter(Boolean);

  const journalElements = getElements(article, "Journal");
  let journal = "Unknown journal";
  if (journalElements.length > 0) {
    journal =
      getTextContent(journalElements[0], "Title") || "Unknown journal";
  }

  const pubDateElements = getElements(article, "PubDate");
  let year = "Unknown";
  if (pubDateElements.length > 0) {
    year = getTextContent(pubDateElements[0], "Year") || "Unknown";
  }

  const abstractText =
    getTextContent(article, "AbstractText") ||
    getTextContent(article, "Abstract") ||
    "";
  const abstract_snippet =
    abstractText.length > 300
      ? abstractText.substring(0, 300) + "..."
      : abstractText;

  const articleIdElements = getElements(article, "ArticleId");
  let doi: string | null = null;
  for (const idEl of articleIdElements) {
    if (idEl.getAttribute("IdType") === "doi") {
      doi = idEl.textContent || null;
    }
  }

  return { pmid, title, authors, journal, year, abstract_snippet, doi };
}

export function parseArticleDetails(article: Element): ArticleDetails {
  const pmid = getTextContent(article, "PMID") || "unknown";
  const title = getTextContent(article, "ArticleTitle") || "No title";

  const abstractTextElements = getElements(article, "AbstractText");
  let abstract = "";
  let abstract_structured: { label: string; text: string }[] | null = null;

  if (abstractTextElements.length > 0) {
    const hasLabels = abstractTextElements.some(
      (el) => el.getAttribute("Label") !== null
    );
    if (hasLabels) {
      abstract_structured = abstractTextElements.map((el) => ({
        label: el.getAttribute("Label") || "",
        text: el.textContent || "",
      }));
      abstract = abstract_structured
        .map((s) => (s.label ? `${s.label}: ${s.text}` : s.text))
        .join("\n\n");
    } else {
      abstract = abstractTextElements
        .map((el) => el.textContent || "")
        .join("\n\n");
    }
  }

  const authorElements = getElements(article, "Author");
  const authors = authorElements.map((author) => ({
    last_name: getTextContent(author, "LastName") || "",
    fore_name: getTextContent(author, "ForeName") || "",
    initials: getTextContent(author, "Initials") || "",
    affiliations: getAllTextContents(author, "Affiliation"),
  }));

  const journalElements = getElements(article, "Journal");
  const journalInfo = {
    title: "",
    iso_abbreviation: "",
    volume: "",
    issue: "",
  };
  if (journalElements.length > 0) {
    const j = journalElements[0];
    journalInfo.title = getTextContent(j, "Title") || "";
    journalInfo.iso_abbreviation =
      getTextContent(j, "ISOAbbreviation") || "";
    const jiElements = getElements(j, "JournalIssue");
    if (jiElements.length > 0) {
      journalInfo.volume = getTextContent(jiElements[0], "Volume") || "";
      journalInfo.issue = getTextContent(jiElements[0], "Issue") || "";
    }
  }

  const pubDateElements = getElements(article, "PubDate");
  const pub_date = { year: "", month: "", day: "" };
  if (pubDateElements.length > 0) {
    pub_date.year = getTextContent(pubDateElements[0], "Year") || "";
    pub_date.month = getTextContent(pubDateElements[0], "Month") || "";
    pub_date.day = getTextContent(pubDateElements[0], "Day") || "";
  }

  const meshHeadingElements = getElements(article, "MeshHeading");
  const mesh_terms = meshHeadingElements.map((mh) => {
    const descriptorElements = getElements(mh, "DescriptorName");
    let descriptor = "";
    let descriptor_ui = "";
    let major_topic = false;
    if (descriptorElements.length > 0) {
      descriptor = descriptorElements[0].textContent || "";
      descriptor_ui = descriptorElements[0].getAttribute("UI") || "";
      major_topic =
        descriptorElements[0].getAttribute("MajorTopicYN") === "Y";
    }
    const qualifierElements = getElements(mh, "QualifierName");
    const qualifiers = qualifierElements.map((q) => ({
      name: q.textContent || "",
      major_topic: q.getAttribute("MajorTopicYN") === "Y",
    }));
    return { descriptor, descriptor_ui, major_topic, qualifiers };
  });

  const publication_types = getAllTextContents(article, "PublicationType");
  const keywords = getAllTextContents(article, "Keyword");

  const articleIdElements = getElements(article, "ArticleId");
  let doi: string | null = null;
  let pmc_id: string | null = null;
  for (const idEl of articleIdElements) {
    const idType = idEl.getAttribute("IdType");
    if (idType === "doi") doi = idEl.textContent || null;
    if (idType === "pmc") pmc_id = idEl.textContent || null;
  }

  const grantElements = getElements(article, "Grant");
  const grants = grantElements.map((g) => ({
    grant_id: getTextContent(g, "GrantID") || "",
    agency: getTextContent(g, "Agency") || "",
    country: getTextContent(g, "Country") || "",
  }));

  const urls = {
    pubmed: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    doi: doi ? `https://doi.org/${doi}` : null,
    pmc: pmc_id
      ? `https://www.ncbi.nlm.nih.gov/pmc/articles/${pmc_id}/`
      : null,
  };

  return {
    pmid,
    title,
    abstract,
    abstract_structured,
    authors,
    journal: journalInfo,
    pub_date,
    mesh_terms,
    publication_types,
    keywords,
    doi,
    pmc_id,
    grants,
    urls,
  };
}

export function parseEsummaryResults(xmlDoc: Document): LinkedArticle[] {
  const docSumElements = getElements(xmlDoc.documentElement, "DocSum");
  return docSumElements.map((docSum) => {
    const pmid = getTextContent(docSum, "Id") || "unknown";
    const itemElements = getElements(docSum, "Item");
    let title = "";
    let journal = "";
    let pub_date = "";
    let doi: string | null = null;
    const authors: string[] = [];

    for (const item of itemElements) {
      const name = item.getAttribute("Name");
      if (name === "Title") title = item.textContent || "";
      else if (name === "Source") journal = item.textContent || "";
      else if (name === "PubDate") pub_date = item.textContent || "";
      else if (name === "DOI") doi = item.textContent || null;
      else if (name === "AuthorList") {
        const authorItems = getElements(item, "Item");
        for (const authorItem of authorItems) {
          if (authorItem.getAttribute("Name") === "Author") {
            const authorName = authorItem.textContent;
            if (authorName) authors.push(authorName);
          }
        }
      }
    }

    return { pmid, title, authors, journal, pub_date, doi };
  });
}

export function parseLinkResults(
  xmlDoc: Document
): { pmid: string; score?: number }[] {
  const linkElements = getElements(xmlDoc.documentElement, "Link");
  return linkElements.map((link) => {
    const pmid = getTextContent(link, "Id") || "unknown";
    const scoreText = getTextContent(link, "Score");
    const score = scoreText ? parseInt(scoreText, 10) : undefined;
    return { pmid, score };
  });
}

export async function fetchLinkedArticles(
  pmid: string,
  linkParams: string,
  maxResults: number
): Promise<{
  source_pmid: string;
  count: number;
  articles: (LinkedArticle & { relevance_score?: number })[];
}> {
  const elinkUrl = `${NCBI_API_BASE}/elink.fcgi?dbfrom=pubmed&db=pubmed&id=${pmid}&retmode=xml&${linkParams}`;
  const elinkDoc = await makeNCBIRequest(elinkUrl);

  if (!elinkDoc) {
    return { source_pmid: pmid, count: 0, articles: [] };
  }

  const linkResults = parseLinkResults(elinkDoc);
  if (linkResults.length === 0) {
    return { source_pmid: pmid, count: 0, articles: [] };
  }

  const sorted = linkResults
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, maxResults);

  const linkedPmids = sorted.map((l) => l.pmid);
  const scoreMap = new Map(
    sorted
      .filter((l) => l.score !== undefined)
      .map((l) => [l.pmid, l.score!])
  );

  const esummaryUrl = `${NCBI_API_BASE}/esummary.fcgi?db=pubmed&id=${linkedPmids.join(",")}&retmode=xml`;
  const esummaryDoc = await makeNCBIRequest(esummaryUrl);

  if (!esummaryDoc) {
    return { source_pmid: pmid, count: linkResults.length, articles: [] };
  }

  const articles = parseEsummaryResults(esummaryDoc).map((article) => ({
    ...article,
    relevance_score: scoreMap.get(article.pmid),
  }));

  return { source_pmid: pmid, count: linkResults.length, articles };
}
