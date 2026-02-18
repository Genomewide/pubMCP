/**
 * pubtator_relations — Query PubTator3 for known relationships between
 * biomedical entities (e.g., gene-disease associations, drug-gene interactions).
 *
 * Flow:
 *   1. Rate-limit the request (30 req/min)
 *   2. GET PubTator3 relations API with entity parameters
 *   3. Return structured relation data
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
/*  Entity type mapping                                               */
/* ------------------------------------------------------------------ */

const ENTITY_TYPE_MAP: Record<string, string> = {
  GENE: "GENE",
  CHEMICAL: "CHEMICAL",
  DISEASE: "DISEASE",
  VARIANT: "VARIANT",
};

/* ------------------------------------------------------------------ */
/*  Response types (minimal)                                          */
/* ------------------------------------------------------------------ */

interface PubTatorRelation {
  e1?: string;
  e2?: string;
  type?: string;
  pmids?: string[];
  score?: number;
  [key: string]: unknown;
}

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  entity1_id: z
    .string()
    .describe(
      "Identifier for the first entity. Examples:\n" +
        '  - Gene: "7157" (TP53 NCBI Gene ID)\n' +
        '  - Chemical: "D000068877" (imatinib MeSH ID)\n' +
        '  - Disease: "D009369" (neoplasms MeSH ID)\n' +
        '  - Variant: "rs121913529"'
    ),
  entity1_type: z
    .enum(["GENE", "CHEMICAL", "DISEASE", "VARIANT"])
    .describe("Type of the first entity (GENE, CHEMICAL, DISEASE, or VARIANT)."),
  entity2_type: z
    .enum(["GENE", "CHEMICAL", "DISEASE", "VARIANT"])
    .describe(
      "Type of the second entity to find relations with. For example, " +
        "if entity1 is a GENE, setting entity2_type to DISEASE finds gene-disease relations."
    ),
  relation_type: z
    .string()
    .optional()
    .default("associate")
    .describe(
      'Type of relation to query. Default: "associate". Other types may include ' +
        '"positive_correlation", "negative_correlation", "bind", "comparison", "cotreatment", etc. ' +
        "Available types depend on the entity pair."
    ),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const pubtatorRelations: ToolModule = {
  definition: {
    name: "pubtator_relations",
    description:
      "Query PubTator3 for known relationships between biomedical entities. " +
      "PubTator3 extracts relations from the full text of PubMed articles using " +
      "advanced NLP models, providing literature-backed evidence for entity relationships.\n\n" +
      "**When to use this tool:**\n" +
      "- To find known gene-disease associations in the literature\n" +
      "- To discover drug-gene interactions supported by publications\n" +
      "- To identify chemical-disease relationships (e.g., drug side effects)\n" +
      "- To explore gene-gene interaction networks from text mining\n" +
      "- To find literature evidence for a hypothesized biological relationship\n\n" +
      "**Supported relation queries:**\n" +
      "- GENE-DISEASE: gene-disease associations\n" +
      "- CHEMICAL-GENE: drug-target interactions\n" +
      "- CHEMICAL-DISEASE: drug-disease relationships\n" +
      "- GENE-GENE: gene-gene interactions\n" +
      "- VARIANT-DISEASE: variant-disease associations\n" +
      "- VARIANT-GENE: variant-gene links\n\n" +
      "**What you get:**\n" +
      "- List of related entities with their identifiers\n" +
      "- Relation type and supporting PMIDs\n" +
      "- Confidence scores where available\n\n" +
      "**Follow-up tools:**\n" +
      "- Use get_article_details to read the supporting papers\n" +
      "- Use pubtator_annotate to see all entity mentions in supporting articles\n" +
      "- Use pubtator_search to find more articles about a related entity",
    inputSchema,
  },

  async handler(args) {
    const { entity1_id, entity1_type, entity2_type, relation_type } =
      inputSchema.parse(args);

    await rateLimiter.acquire();

    const e1Tag = `@${ENTITY_TYPE_MAP[entity1_type]}_${entity1_id}`;
    const e2Tag = ENTITY_TYPE_MAP[entity2_type];

    const params = new URLSearchParams({
      e1: e1Tag,
      e2: e2Tag,
      type: relation_type,
    });

    const url = `${PUBTATOR_BASE}/relations?${params.toString()}`;

    let response: unknown;
    try {
      response = await fetchJSON(url, { timeout: 60_000 });
    } catch (err) {
      if (err instanceof HttpError) {
        return toolError(
          `PubTator3 relations query failed (HTTP ${err.status})`,
          { url: err.url, body: err.body }
        );
      }
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`PubTator3 relations query failed: ${msg}`);
    }

    // The response may be an array of relations or an object with a relations key
    let relations: PubTatorRelation[] = [];
    if (Array.isArray(response)) {
      relations = response as PubTatorRelation[];
    } else if (
      response &&
      typeof response === "object" &&
      "relations" in response
    ) {
      relations = (response as { relations: PubTatorRelation[] }).relations || [];
    }

    return toolResult({
      query: {
        entity1_id,
        entity1_type,
        entity2_type,
        relation_type,
      },
      relation_count: relations.length,
      relations: relations.map((rel) => ({
        entity1: rel.e1 || null,
        entity2: rel.e2 || null,
        relation_type: rel.type || relation_type,
        supporting_pmids: rel.pmids || [],
        score: rel.score ?? null,
      })),
    });
  },
};

export default pubtatorRelations;
