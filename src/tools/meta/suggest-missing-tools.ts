/**
 * suggest_missing_tools — Suggest additional bioresearch tools that could
 * help verify or strengthen a scientific claim.
 *
 * This is a local-only tool that does not make any API calls.
 * It compares the sources already consulted against a knowledge map
 * of all available tools and suggests ones that haven't been used yet.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult } from "../../types.js";

/* ------------------------------------------------------------------ */
/*  Tool knowledge map                                                */
/* ------------------------------------------------------------------ */

interface ToolInfo {
  name: string;
  category: string;
  capabilities: string[];
  useful_for: string[];
}

const TOOL_KNOWLEDGE_MAP: ToolInfo[] = [
  {
    name: "search_pubmed",
    category: "literature",
    capabilities: [
      "Search biomedical literature by keywords, MeSH terms, authors",
      "Filter by date range and sort by relevance or date",
    ],
    useful_for: [
      "finding published evidence for any biomedical claim",
      "literature review",
      "identifying key papers",
      "verifying factual claims against published research",
    ],
  },
  {
    name: "get_article_details",
    category: "literature",
    capabilities: [
      "Retrieve full abstracts and metadata for PubMed articles",
      "Get MeSH terms, authors, affiliations, grants",
    ],
    useful_for: [
      "reading full abstracts of relevant papers",
      "checking methodology and study design",
      "finding author affiliations and funding sources",
    ],
  },
  {
    name: "get_citations",
    category: "literature",
    capabilities: [
      "Find articles that cite a specific paper",
      "Forward citation tracking",
    ],
    useful_for: [
      "tracing impact of a finding",
      "finding follow-up studies",
      "discovering replications or contradictions",
    ],
  },
  {
    name: "get_related_articles",
    category: "literature",
    capabilities: [
      "Find content-similar articles using PubMed's neighbor algorithm",
      "Relevance scoring",
    ],
    useful_for: [
      "expanding literature review",
      "finding alternative approaches",
      "discovering related research",
    ],
  },
  {
    name: "get_references",
    category: "literature",
    capabilities: [
      "Find articles cited by a specific paper",
      "Backward citation tracking",
    ],
    useful_for: [
      "tracing intellectual lineage",
      "finding foundational papers",
      "building comprehensive bibliographies",
    ],
  },
  {
    name: "pubtator_annotate",
    category: "text-mining",
    capabilities: [
      "Extract named entities (genes, chemicals, diseases, variants) from articles",
      "NER-based entity normalization",
    ],
    useful_for: [
      "identifying all entities mentioned in a paper",
      "finding normalized identifiers for mentioned genes/drugs/diseases",
      "systematic entity extraction",
    ],
  },
  {
    name: "pubtator_search",
    category: "text-mining",
    capabilities: [
      "Find articles mentioning a specific entity by ID",
      "Entity-normalized literature search",
    ],
    useful_for: [
      "finding all papers about a specific gene or drug",
      "entity-aware search reducing false positives",
    ],
  },
  {
    name: "pubtator_relations",
    category: "text-mining",
    capabilities: [
      "Query known relationships between biomedical entities",
      "Text-mined gene-disease, drug-gene, drug-disease relations",
    ],
    useful_for: [
      "verifying gene-disease associations",
      "finding drug-target interactions",
      "exploring entity relationships from literature",
    ],
  },
  {
    name: "resolve_name",
    category: "resolution",
    capabilities: [
      "Resolve free-text names to standardized CURIEs",
      "Supports genes, diseases, drugs, phenotypes",
    ],
    useful_for: [
      "getting canonical identifiers for entities",
      "disambiguating entity names",
      "preparing inputs for other tools",
    ],
  },
  {
    name: "normalize_curie",
    category: "resolution",
    capabilities: [
      "Normalize a CURIE to its canonical form",
      "Find equivalent identifiers across databases",
    ],
    useful_for: [
      "cross-database identifier mapping",
      "finding equivalent IDs in different nomenclatures",
    ],
  },
  {
    name: "get_disease_info",
    category: "disease",
    capabilities: [
      "Query MyDisease.info for disease annotations",
      "Access MONDO, HPO, CTD, Disease Ontology, UMLS data",
    ],
    useful_for: [
      "getting disease phenotypes and classifications",
      "finding disease-gene associations",
      "accessing curated disease data from multiple ontologies",
    ],
  },
  {
    name: "log_evidence",
    category: "meta",
    capabilities: [
      "Create structured evidence log entries",
      "Track provenance, confidence, and verification status",
    ],
    useful_for: [
      "formally recording findings",
      "building audit trails",
      "organizing evidence from multiple sources",
    ],
  },
  {
    name: "start_investigation",
    category: "investigation",
    capabilities: [
      "Begin a persistent investigation session",
      "Auto-save all subsequent tool calls to disk",
    ],
    useful_for: [
      "starting a multi-step research workflow",
      "ensuring raw data is saved for later review",
      "enabling session recovery after context resets",
    ],
  },
  {
    name: "log_reasoning",
    category: "investigation",
    capabilities: [
      "Append structured reasoning steps to investigation log",
      "Support counter-evidence seeking workflow",
    ],
    useful_for: [
      "capturing scientific reasoning narrative",
      "recording why data was sought and what it means",
      "testing hypotheses with counter-evidence",
    ],
  },
  {
    name: "end_investigation",
    category: "investigation",
    capabilities: [
      "Close an investigation with summary and conclusions",
      "Write summary.md and update session status",
    ],
    useful_for: [
      "finalizing research findings",
      "creating a persistent summary of conclusions",
    ],
  },
  {
    name: "resume_investigation",
    category: "investigation",
    capabilities: [
      "Resume a previous investigation with context recovery",
      "Restore reasoning tail, tool call summaries, evidence",
    ],
    useful_for: [
      "continuing work after context window reset",
      "answering follow-up questions about previous research",
    ],
  },
  {
    name: "list_investigations",
    category: "investigation",
    capabilities: [
      "List all investigations on disk",
      "Filter by active or completed status",
    ],
    useful_for: [
      "finding previous investigations to resume",
      "checking investigation history",
    ],
  },
  {
    name: "get_investigation_file",
    category: "investigation",
    capabilities: [
      "Read raw data files from investigation directory",
      "Retrieve previous tool call results without re-querying APIs",
    ],
    useful_for: [
      "re-reading raw data from previous tool calls",
      "reviewing specific evidence or reasoning entries",
    ],
  },
  {
    name: "get_investigation_protocol",
    category: "meta",
    capabilities: [
      "Return the full gene investigation protocol with tool sequencing and report template",
      "Provide phase-specific guidance for data collection, synthesis, or report writing",
      "Interpolate gene name into concrete tool call examples",
    ],
    useful_for: [
      "learning how to conduct a thorough gene investigation",
      "getting the 15-section report template and structure",
      "understanding scientific reasoning patterns for gene analysis",
      "quality-checking an investigation before concluding",
    ],
  },
  {
    name: "get_next_step",
    category: "meta",
    capabilities: [
      "Determine the next action in a gene investigation based on completed steps",
      "Map tool call history against the 7-phase protocol to find where you are",
      "Return specific tool names, parameters, and reasoning patterns for next steps",
    ],
    useful_for: [
      "figuring out what to do next in a multi-step investigation",
      "resuming an interrupted investigation workflow",
      "checking progress against the investigation protocol",
      "getting pre-filled parameters for the next tool call",
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  claim: z
    .string()
    .describe(
      "The scientific claim or hypothesis to verify. Example: " +
        "'BRCA1 mutations increase breast cancer risk.'"
    ),
  current_sources: z
    .array(z.string())
    .describe(
      "List of tool names or data sources already consulted. Example: " +
        '["search_pubmed", "get_disease_info"]'
    ),
  desired_verification: z
    .string()
    .describe(
      "Description of what kind of additional verification is desired. Example: " +
        "'Need protein interaction data and population genetics evidence.'"
    ),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const suggestMissingTools: ToolModule = {
  definition: {
    name: "suggest_missing_tools",
    description:
      "Analyze a scientific claim and the sources already consulted, then suggest " +
      "additional bioresearch tools that could help verify or strengthen the evidence. " +
      "This is a local-only tool that does not make any API calls.\n\n" +
      "**When to use this tool:**\n" +
      "- When you have gathered initial evidence but want to know what else is available\n" +
      "- To identify gaps in a verification workflow\n" +
      "- Before concluding a research session, to ensure no obvious sources were missed\n" +
      "- When a claim has low confidence and you need ideas for additional verification\n\n" +
      "**What you get:**\n" +
      "- List of tools not yet used that could help with the claim\n" +
      "- Rationale for why each tool would be useful\n" +
      "- Availability status (all suggested tools are available in this MCP server)\n\n" +
      "**Tips:**\n" +
      "- Include ALL tools you have already used in current_sources\n" +
      "- Be specific in desired_verification to get the most relevant suggestions\n" +
      "- Consider using log_evidence to record findings before asking for suggestions",
    inputSchema,
  },

  async handler(args) {
    const { claim, current_sources, desired_verification } =
      inputSchema.parse(args);

    const normalizedSources = new Set(
      current_sources.map((s) => s.toLowerCase().trim())
    );

    const claimLower = claim.toLowerCase();
    const verificationLower = desired_verification.toLowerCase();
    const combinedContext = `${claimLower} ${verificationLower}`;

    const suggestions = TOOL_KNOWLEDGE_MAP.filter((tool) => {
      // Skip tools already used
      if (normalizedSources.has(tool.name.toLowerCase())) return false;

      // Check if any of the tool's useful_for keywords are relevant
      const isRelevant = tool.useful_for.some((useCase) => {
        const useCaseLower = useCase.toLowerCase();
        // Check for keyword overlap between the claim/verification and the use case
        const keywords = useCaseLower.split(/\s+/);
        return keywords.some(
          (kw) => kw.length > 3 && combinedContext.includes(kw)
        );
      });

      // Also check capabilities
      const capabilityRelevant = tool.capabilities.some((cap) => {
        const capLower = cap.toLowerCase();
        const keywords = capLower.split(/\s+/);
        return keywords.some(
          (kw) => kw.length > 3 && combinedContext.includes(kw)
        );
      });

      return isRelevant || capabilityRelevant;
    }).map((tool) => {
      // Generate a rationale based on matching capabilities
      const matchingUses = tool.useful_for.filter((useCase) => {
        const useCaseLower = useCase.toLowerCase();
        const keywords = useCaseLower.split(/\s+/);
        return keywords.some(
          (kw) => kw.length > 3 && combinedContext.includes(kw)
        );
      });

      const matchingCaps = tool.capabilities.filter((cap) => {
        const capLower = cap.toLowerCase();
        const keywords = capLower.split(/\s+/);
        return keywords.some(
          (kw) => kw.length > 3 && combinedContext.includes(kw)
        );
      });

      const rationale =
        matchingUses.length > 0
          ? `Could help with: ${matchingUses.join("; ")}`
          : matchingCaps.length > 0
            ? `Provides: ${matchingCaps.join("; ")}`
            : `Available in the ${tool.category} category and may provide additional evidence.`;

      return {
        tool_name: tool.name,
        category: tool.category,
        rationale,
        available: true,
      };
    });

    // If no relevant tools found, suggest all unused tools
    if (suggestions.length === 0) {
      const allUnused = TOOL_KNOWLEDGE_MAP.filter(
        (tool) => !normalizedSources.has(tool.name.toLowerCase())
      ).map((tool) => ({
        tool_name: tool.name,
        category: tool.category,
        rationale: `Not yet consulted. Capabilities: ${tool.capabilities.join("; ")}`,
        available: true,
      }));

      return toolResult({
        claim,
        current_sources: Array.from(normalizedSources),
        desired_verification,
        note: "No strongly relevant tools were identified based on keyword matching. Showing all unused tools.",
        suggestions: allUnused,
      });
    }

    return toolResult({
      claim,
      current_sources: Array.from(normalizedSources),
      desired_verification,
      suggestions,
    });
  },
};

export default suggestMissingTools;
