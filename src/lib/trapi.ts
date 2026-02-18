/**
 * TRAPI 1.5 query builder and response normalizer.
 * Shared by BTE (sync/async) and ARS tools.
 */

export interface TRAPIQueryOptions {
  subject_curie: string;
  subject_category: string;
  object_category: string;
  predicate?: string;
  knowledge_type?: "lookup" | "inferred";
  qualifiers?: { qualifier_type_id: string; qualifier_value: string }[];
  bypass_cache?: boolean;
  submitter?: string;
}

export function buildTRAPIQuery(opts: TRAPIQueryOptions): Record<string, any> {
  const edge: Record<string, any> = { subject: "n0", object: "n1" };
  if (opts.predicate) edge.predicates = [opts.predicate];
  if (opts.knowledge_type) edge.knowledge_type = opts.knowledge_type;
  if (opts.qualifiers?.length) {
    edge.qualifier_constraints = [
      {
        qualifier_set: opts.qualifiers.map((q) => ({
          qualifier_type_id: q.qualifier_type_id,
          qualifier_value: q.qualifier_value,
        })),
      },
    ];
  }

  const query: Record<string, any> = {
    message: {
      query_graph: {
        nodes: {
          n0: {
            ids: [opts.subject_curie],
            categories: [opts.subject_category],
          },
          n1: { categories: [opts.object_category] },
        },
        edges: { e0: edge },
      },
    },
    submitter: opts.submitter ?? "bioresearch-mcp",
  };
  if (opts.bypass_cache) query.bypass_cache = true;
  return query;
}

export interface NormalizedNode {
  id: string;
  name: string | null;
  categories: string[];
}

export interface NormalizedEdge {
  id: string;
  subject: string;
  object: string;
  predicate: string;
  qualifiers: { type: string; value: string }[];
  sources: { resource_id: string; resource_role: string; upstream: string[] }[];
}

export interface NormalizedAnalysis {
  resource_id: string;
  score: number | null;
}

export interface NormalizedTRAPIResponse {
  nodes: NormalizedNode[];
  edges: NormalizedEdge[];
  result_count: number;
  analyses: NormalizedAnalysis[];
}

export function normalizeTRAPIResponse(
  response: any
): NormalizedTRAPIResponse {
  const kg = response?.message?.knowledge_graph;
  if (!kg) return { nodes: [], edges: [], result_count: 0, analyses: [] };

  const nodes: NormalizedNode[] = Object.entries(kg.nodes || {}).map(
    ([id, n]: [string, any]) => ({
      id,
      name: n.name ?? null,
      categories: n.categories ?? [],
    })
  );

  const edges: NormalizedEdge[] = Object.entries(kg.edges || {}).map(
    ([id, e]: [string, any]) => ({
      id,
      subject: e.subject,
      object: e.object,
      predicate: e.predicate,
      qualifiers:
        e.qualifiers?.map((q: any) => ({
          type: q.qualifier_type_id,
          value: q.qualifier_value,
        })) ?? [],
      sources:
        e.sources?.map((s: any) => ({
          resource_id: s.resource_id,
          resource_role: s.resource_role,
          upstream: s.upstream_resource_ids ?? [],
        })) ?? [],
    })
  );

  const analyses: NormalizedAnalysis[] =
    response?.message?.results?.flatMap(
      (r: any) =>
        r.analyses?.map((a: any) => ({
          resource_id: a.resource_id,
          score: a.score ?? null,
        })) ?? []
    ) ?? [];

  return {
    nodes,
    edges,
    result_count: response?.message?.results?.length ?? 0,
    analyses,
  };
}
