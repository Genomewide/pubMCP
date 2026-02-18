/**
 * reactome_enrichment — Perform pathway enrichment analysis using Reactome.
 * Submits a gene list for over-representation analysis and optionally retrieves
 * participating entities for top pathways.
 */
import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { fetchJSON } from "../../lib/http.js";

const ANALYSIS_URL =
  "https://reactome.org/AnalysisService/identifiers/projection/";
const EVENT_URL = "https://reactome.org/ContentService/data/event";

const DEFAULT_MAX_PATHWAYS = 20;

const inputSchema = z.object({
  genes: z
    .array(z.string())
    .min(1)
    .describe(
      "List of gene identifiers for enrichment analysis. Accepts gene symbols " +
        "(e.g. 'TP53', 'BRCA1'), Ensembl IDs, UniProt IDs, or NCBI Gene IDs. " +
        "Reactome will attempt to map identifiers across species via orthology projection."
    ),
  include_participants: z
    .boolean()
    .optional()
    .describe(
      "If true, fetch the list of participating physical entities (proteins, complexes, etc.) " +
        "for each of the top pathways. This adds additional API calls per pathway."
    ),
  max_pathways: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .describe(
      "Maximum number of top pathways to return (default 20, max 100). " +
        "Pathways are ranked by p-value."
    ),
});

interface ReactomePathway {
  stId: string;
  name: string;
  entities: {
    found: number;
    total: number;
    pValue: number;
    fdr: number;
    resource?: string;
  };
  species?: {
    dbId: number;
    name: string;
  };
}

interface ReactomeAnalysisResult {
  summary: {
    token: string;
    type: string;
    sampleName?: string;
    species?: string;
    text?: boolean;
    projection?: boolean;
  };
  pathwaysFound: number;
  identifiersNotFound: number;
  pathways: ReactomePathway[];
  expression?: {
    columnNames: string[];
  };
  resourceSummary?: {
    resource: string;
    pathways: number;
  }[];
}

interface ReactomeParticipant {
  stId?: string;
  displayName?: string;
  schemaClass?: string;
  className?: string;
}

export const reactomeEnrichment: ToolModule = {
  definition: {
    name: "reactome_enrichment",
    description:
      `Perform pathway enrichment (over-representation analysis) on a gene list using ` +
      `Reactome. Returns significantly enriched biological pathways sorted by p-value.\n\n` +
      `Reactome uses orthology projection, so gene identifiers from multiple species can ` +
      `be mapped to human pathways automatically.\n\n` +
      `Use include_participants=true to also retrieve the physical entities (proteins, ` +
      `complexes, small molecules) that participate in each enriched pathway.\n\n` +
      `Useful for understanding which biological processes, signaling cascades, or ` +
      `metabolic pathways are over-represented in a set of genes (e.g. from differential ` +
      `expression, GWAS hits, or CRISPR screens).`,
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const maxPathways = parsed.max_pathways ?? DEFAULT_MAX_PATHWAYS;
    const includeParticipants = parsed.include_participants ?? false;

    // Step 1: Submit gene list for enrichment analysis
    const geneBody = parsed.genes.join("\n");

    try {
      const analysisUrl = `${ANALYSIS_URL}?pageSize=${maxPathways}&page=1`;

      const analysisResult = await fetchJSON<ReactomeAnalysisResult>(
        analysisUrl,
        {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: geneBody,
          timeout: 60_000,
          retries: 2,
        }
      );

      const pathways = (analysisResult.pathways ?? []).slice(0, maxPathways);

      // Build pathway entries
      const pathwayEntries: {
        stId: string;
        name: string;
        pValue: number;
        fdr: number;
        found: number;
        total: number;
        participants?: { stId: string; name: string; type: string }[];
      }[] = [];

      for (const pw of pathways) {
        const entry: (typeof pathwayEntries)[number] = {
          stId: pw.stId,
          name: pw.name,
          pValue: pw.entities.pValue,
          fdr: pw.entities.fdr,
          found: pw.entities.found,
          total: pw.entities.total,
        };

        // Step 2 (optional): Fetch participants for each pathway
        if (includeParticipants) {
          try {
            const participants = await fetchJSON<ReactomeParticipant[]>(
              `${EVENT_URL}/${pw.stId}/participatingPhysicalEntities`,
              {
                headers: { Accept: "application/json" },
                timeout: 15_000,
                retries: 1,
              }
            );

            entry.participants = (participants ?? []).map((p) => ({
              stId: p.stId ?? "",
              name: p.displayName ?? "",
              type: p.schemaClass ?? p.className ?? "",
            }));
          } catch {
            // If participant fetch fails for one pathway, continue with others
            entry.participants = [];
          }
        }

        pathwayEntries.push(entry);
      }

      return toolResult({
        summary: {
          token: analysisResult.summary?.token ?? null,
          type: analysisResult.summary?.type ?? null,
          species: analysisResult.summary?.species ?? null,
          projection: analysisResult.summary?.projection ?? true,
          genes_submitted: parsed.genes.length,
        },
        pathways_found: analysisResult.pathwaysFound ?? 0,
        identifiers_not_found: analysisResult.identifiersNotFound ?? 0,
        pathways: pathwayEntries,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Reactome enrichment analysis failed: ${msg}`);
    }
  },
};

