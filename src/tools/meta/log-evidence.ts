/**
 * log_evidence — Create a structured evidence log entry.
 *
 * This is a local-only tool that does not make any API calls.
 * It formats and returns a structured evidence entry that can be
 * used to track the provenance and confidence of claims during
 * a research session.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult } from "../../types.js";
import { getActive } from "../../lib/investigation-state.js";
import { persistEvidence } from "../../lib/investigation-persistence.js";

/* ------------------------------------------------------------------ */
/*  Evidence counter (module-level state)                             */
/* ------------------------------------------------------------------ */

let evidenceCounter = 0;

/** Restore counter when resuming an investigation */
export function setEvidenceCounter(value: number): void {
  evidenceCounter = value;
}

/* ------------------------------------------------------------------ */
/*  Source enum values                                                */
/* ------------------------------------------------------------------ */

const SOURCE_VALUES = [
  "bte",
  "ars",
  "pubmed",
  "mygene",
  "mydisease",
  "string_db",
  "omim",
  "hpa",
  "gnomad",
  "clingen",
  "reactome",
  "pubtator",
  "model_knowledge",
] as const;

/* ------------------------------------------------------------------ */
/*  Input schema                                                      */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  claim: z
    .string()
    .describe(
      "The specific claim or finding being logged. Should be a clear, " +
        "falsifiable statement. Example: 'TP53 loss-of-function mutations are " +
        "associated with Li-Fraumeni syndrome.'"
    ),
  source: z
    .enum(SOURCE_VALUES)
    .describe(
      "The data source or tool that provided the evidence. Options:\n" +
        "  - bte: BioThings Explorer (Translator API)\n" +
        "  - ars: Translator Autonomous Relay System\n" +
        "  - pubmed: PubMed literature search\n" +
        "  - mygene: MyGene.info gene annotations\n" +
        "  - mydisease: MyDisease.info disease annotations\n" +
        "  - string_db: STRING protein-protein interactions\n" +
        "  - omim: Online Mendelian Inheritance in Man\n" +
        "  - hpa: Human Protein Atlas\n" +
        "  - gnomad: gnomAD population genetics\n" +
        "  - clingen: ClinGen clinical genetics\n" +
        "  - reactome: Reactome pathway database\n" +
        "  - pubtator: PubTator3 text mining\n" +
        "  - model_knowledge: AI model's training knowledge (not externally verified)"
    ),
  confidence: z
    .enum(["high", "medium", "low"])
    .describe(
      "Confidence level in the evidence:\n" +
        "  - high: Multiple independent sources confirm; well-established finding\n" +
        "  - medium: Supported by evidence but not fully corroborated\n" +
        "  - low: Preliminary, single-source, or model-generated knowledge"
    ),
  supporting_data: z
    .string()
    .optional()
    .describe(
      "Optional free-text field for additional supporting data, PMIDs, " +
        "identifiers, or notes. Example: 'PMID:35925478, OMIM:151623'"
    ),
  needs_verification: z
    .boolean()
    .optional()
    .default(false)
    .describe(
      "Flag indicating whether this claim needs further verification " +
        "from additional sources. Defaults to false."
    ),
});

/* ------------------------------------------------------------------ */
/*  Tool module                                                       */
/* ------------------------------------------------------------------ */

export const logEvidence: ToolModule = {
  definition: {
    name: "log_evidence",
    description:
      "Create a structured evidence log entry to track the provenance, confidence, " +
      "and verification status of a scientific claim or finding. This is a local-only " +
      "tool that does not make any API calls.\n\n" +
      "**When to use this tool:**\n" +
      "- After retrieving data from any source to formally record what was found\n" +
      "- To track which claims are well-supported vs. need more evidence\n" +
      "- To build an audit trail of evidence gathered during a research session\n" +
      "- To flag claims from model knowledge that need external verification\n" +
      "- Before making conclusions, to organize all evidence gathered\n\n" +
      "**Best practices:**\n" +
      "- Log each distinct claim separately rather than combining multiple findings\n" +
      "- Use 'model_knowledge' source and needs_verification=true for AI-generated claims\n" +
      "- Include PMIDs, CURIEs, or other identifiers in supporting_data\n" +
      "- Set confidence based on number and quality of supporting sources\n\n" +
      "**What you get:**\n" +
      "- A unique evidence ID (EV-1, EV-2, etc.) for reference\n" +
      "- Timestamp of when the evidence was logged\n" +
      "- Structured record of the claim with all metadata",
    inputSchema,
  },

  async handler(args) {
    const { claim, source, confidence, supporting_data, needs_verification } =
      inputSchema.parse(args);

    evidenceCounter += 1;

    const entry = {
      evidence_id: `EV-${evidenceCounter}`,
      logged: true,
      timestamp: new Date().toISOString(),
      claim,
      source,
      confidence,
      supporting_data: supporting_data || null,
      needs_verification: needs_verification ?? false,
    };

    // Persist to disk if investigation is active
    if (getActive()) {
      persistEvidence(entry.evidence_id, entry).catch((err) => {
        console.error("[bioresearch] Evidence persistence failed:", err);
      });
    }

    return toolResult(entry);
  },
};

export default logEvidence;
