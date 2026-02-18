/**
 * pubtator_annotate — Extract named biomedical entities from PubMed articles
 * using the PubTator3 API.
 *
 * Flow:
 *   1. Rate-limit the request (30 req/min)
 *   2. GET PubTator3 BioCJSON export for the given PMIDs
 *   3. Parse annotations from each passage
 *   4. Deduplicate and return structured entity list per article
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON, HttpError } from "../../lib/http.js";
import { RateLimiter } from "../../lib/rate-limiter.js";

/* ------------------------------------------------------------------ */
/*  Constants & Rate limiter                                          */
/* ------------------------------------------------------------------ */

const PUBTATOR_BASE =
  "https://www.ncbi.nlm.nih.gov/research/pubtator3-api";

const rateLimiter = new RateLimiter(30, 0.5);

/* ------------------------------------------------------------------ */
/*  BioCJSON response types (minimal)                                 */
/* ------------------------------------------------------------------ */

interface BioCAnnotation {
  text: string;
  infons: {
    type?: string;
    identifier?: string;
    [key: string]: unknown;
  };
  locations: { offset: number; length: number }[];
}

interface BioCPassage {
  text?: string;
  annotations?: BioCAnnotation[];
}

interface BioCDocument {
  id: string;
  passages?: BioCPassage[];
}

interface PubTator3Response {
  PubTator3?: BioCDocument[];
  // Sometimes the API returns an array directly
  [key: string]: unknown;
}

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  pmids: z
    .array(z.string())
    .min(1)
    .max(20)
    .describe(
      "Array of PubMed IDs to annotate (1-20). Example: [\"35925478\", \"33024307\"]"
    ),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const pubtatorAnnotate: ToolModule = {
  definition: {
    name: "pubtator_annotate",
    description:
      "Extract named biomedical entities (genes, chemicals, diseases, variants, " +
      "species, cell lines) from PubMed articles using NCBI's PubTator3 text-mining " +
      "system. PubTator3 uses state-of-the-art NER models to identify and normalize " +
      "entity mentions in article titles and abstracts.\n\n" +
      "**When to use this tool:**\n" +
      "- To identify all genes, drugs, diseases, or variants mentioned in an article\n" +
      "- To extract structured entity data from unstructured article text\n" +
      "- To find normalized identifiers (e.g., NCBI Gene IDs, MeSH IDs) for mentioned entities\n" +
      "- To compare entity coverage across multiple articles\n" +
      "- After search_pubmed to systematically extract entities from search results\n\n" +
      "**What you get (per article):**\n" +
      "- List of entities with: text mention, entity type, normalized identifier, text locations\n" +
      "- Entity types include: Gene, Chemical, Disease, Variant, Species, CellLine\n" +
      "- Identifiers link to standard databases (NCBI Gene, MeSH, etc.)\n\n" +
      "**Follow-up tools:**\n" +
      "- Use pubtator_search to find other articles mentioning a specific entity\n" +
      "- Use pubtator_relations to find known relationships between entities\n" +
      "- Use get_article_details for full article metadata",
    inputSchema,
  },

  async handler(args) {
    const { pmids } = inputSchema.parse(args);

    await rateLimiter.acquire();

    const url = `${PUBTATOR_BASE}/publications/export/biocjson?pmids=${pmids.join(",")}`;

    let rawResponse: unknown;
    try {
      rawResponse = await fetchJSON(url, { timeout: 60_000 });
    } catch (err) {
      if (err instanceof HttpError) {
        return toolError(
          `PubTator3 API request failed (HTTP ${err.status})`,
          { url: err.url, body: err.body }
        );
      }
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`PubTator3 request failed: ${msg}`);
    }

    // PubTator3 API may return the documents under a PubTator3 key or directly as an array
    let documents: BioCDocument[];
    if (Array.isArray(rawResponse)) {
      documents = rawResponse as BioCDocument[];
    } else if (
      rawResponse &&
      typeof rawResponse === "object" &&
      "PubTator3" in rawResponse
    ) {
      documents = (rawResponse as PubTator3Response).PubTator3 || [];
    } else {
      // Try treating the whole response as a single document
      documents = rawResponse ? [rawResponse as BioCDocument] : [];
    }

    if (documents.length === 0) {
      return toolError(
        "PubTator3 returned no annotations for the provided PMIDs. " +
          "The articles may not yet be indexed by PubTator3.",
        { pmids }
      );
    }

    const results = documents.map((doc) => {
      const entityMap = new Map<
        string,
        {
          text: string;
          type: string;
          identifier: string;
          locations: { offset: number; length: number }[];
        }
      >();

      for (const passage of doc.passages || []) {
        for (const annotation of passage.annotations || []) {
          const type = annotation.infons?.type || "Unknown";
          const identifier = annotation.infons?.identifier || "";
          const text = annotation.text || "";
          const key = `${type}:${identifier}:${text}`;

          if (entityMap.has(key)) {
            const existing = entityMap.get(key)!;
            existing.locations.push(...annotation.locations);
          } else {
            entityMap.set(key, {
              text,
              type,
              identifier,
              locations: [...annotation.locations],
            });
          }
        }
      }

      return {
        pmid: doc.id,
        entities: Array.from(entityMap.values()),
      };
    });

    return toolResult(results);
  },
};

export default pubtatorAnnotate;
