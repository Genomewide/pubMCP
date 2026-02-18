/**
 * log_reasoning — Append a structured reasoning step to the investigation log.
 *
 * Captures the scientific reasoning narrative: WHY data was sought,
 * WHAT was found, and what it means. Includes a "counter_evidence"
 * step type for explicitly seeking disconfirming evidence.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { getActive } from "../../lib/investigation-state.js";
import {
  appendReasoning,
  updateSession,
} from "../../lib/investigation-persistence.js";

const inputSchema = z.object({
  step_title: z
    .string()
    .describe("Short title for this reasoning step. Example: 'Gene constraint analysis'"),
  goal: z
    .string()
    .describe(
      "What question this step is trying to answer. Example: " +
        "'Determine whether ZBTB20 is intolerant to loss-of-function variants'"
    ),
  finding: z
    .string()
    .describe(
      "What was found. Example: 'pLI = 0.9999994, LOEUF = 0.30 — extremely constrained'"
    ),
  step_type: z
    .enum(["investigation", "counter_evidence", "synthesis"])
    .optional()
    .default("investigation")
    .describe(
      "Type of reasoning step:\n" +
        "  - investigation: Standard data gathering and analysis (default)\n" +
        "  - counter_evidence: Actively testing whether the hypothesis could be wrong. " +
        "Use this when seeking disconfirming evidence. Describe what you searched for " +
        "in counter_evidence_sought and the outcome in counter_evidence_result. " +
        "A thorough investigation should have at least 1-2 counter-evidence steps.\n" +
        "  - synthesis: Combining findings from multiple sources into a conclusion"
    ),
  action: z
    .string()
    .optional()
    .describe(
      "What tool(s) were used or what action was taken. Example: " +
        "'Called get_gene_constraint for ENSG00000181722'"
    ),
  implication: z
    .string()
    .optional()
    .describe(
      "What this finding implies for the investigation. Example: " +
        "'Strong selection pressure confirms loss-of-function intolerance — " +
        "consistent with dominant disease mechanism'"
    ),
  confidence: z
    .enum(["high", "medium", "low"])
    .optional()
    .describe("Confidence level in this finding"),
  counter_evidence_sought: z
    .string()
    .optional()
    .describe(
      "For counter_evidence steps: what disconfirming evidence was searched for. " +
        "Example: 'Searched for evidence that ZBTB20 variants are benign in ClinVar'"
    ),
  counter_evidence_result: z
    .string()
    .optional()
    .describe(
      "For counter_evidence steps: what was found when looking for contradictions. " +
        "Example: 'No benign LOF variants found in ClinVar — hypothesis survives this test'"
    ),
  next_steps: z
    .array(z.string())
    .optional()
    .describe("Planned next steps based on this finding"),
});

export const logReasoning: ToolModule = {
  definition: {
    name: "log_reasoning",
    description:
      "Append a structured reasoning step to the active investigation's reasoning log. " +
      "This captures the scientific narrative: WHY you queried a data source, WHAT you found, " +
      "and what it MEANS for the investigation.\n\n" +
      "**Step types:**\n" +
      "- `investigation` (default): Standard data gathering — record what you looked for and found\n" +
      "- `counter_evidence`: Actively test whether the hypothesis could be wrong. " +
      "Describe what disconfirming evidence you searched for and whether the hypothesis survived. " +
      "A thorough investigation should include at least 1-2 counter-evidence steps.\n" +
      "- `synthesis`: Combine findings from multiple sources into a higher-level conclusion\n\n" +
      "**When to use:**\n" +
      "- After each significant tool call or group of related calls\n" +
      "- When you reach a conclusion or change your hypothesis\n" +
      "- When actively seeking evidence that contradicts the working hypothesis\n" +
      "- To record your chain of reasoning for reproducibility\n\n" +
      "**Output:** The reasoning step is appended to reasoning.md in the investigation directory. " +
      "This creates a human-readable narrative of the entire investigation.",
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const inv = getActive();
    if (!inv) {
      return toolError(
        "No active investigation. Call start_investigation first."
      );
    }

    inv.reasoningStep += 1;
    const stepNum = inv.reasoningStep;

    // Build markdown section
    let md = `## Step ${stepNum}: ${parsed.step_title}\n\n`;

    // Step type badge
    const typeBadge =
      parsed.step_type === "counter_evidence"
        ? "**[COUNTER-EVIDENCE]**"
        : parsed.step_type === "synthesis"
          ? "**[SYNTHESIS]**"
          : "**[INVESTIGATION]**";

    md += `${typeBadge}`;
    if (parsed.confidence) {
      md += ` | Confidence: **${parsed.confidence}**`;
    }
    md += `\n\n`;

    md += `**Goal:** ${parsed.goal}\n\n`;

    if (parsed.action) {
      md += `**Action:** ${parsed.action}\n\n`;
    }

    md += `**Finding:** ${parsed.finding}\n\n`;

    // Counter-evidence specific sections
    if (parsed.step_type === "counter_evidence") {
      if (parsed.counter_evidence_sought) {
        md += `**Disconfirming evidence sought:** ${parsed.counter_evidence_sought}\n\n`;
      }
      if (parsed.counter_evidence_result) {
        md += `**Result:** ${parsed.counter_evidence_result}\n\n`;
      }
    }

    if (parsed.implication) {
      md += `**Implication:** ${parsed.implication}\n\n`;
    }

    if (parsed.next_steps && parsed.next_steps.length > 0) {
      md += `**Next steps:**\n`;
      for (const step of parsed.next_steps) {
        md += `- ${step}\n`;
      }
      md += `\n`;
    }

    md += `---\n\n`;

    try {
      await appendReasoning(inv.dir, md);
      await updateSession(inv.dir, { reasoning_steps: stepNum });

      return toolResult({
        step_number: stepNum,
        step_type: parsed.step_type,
        step_title: parsed.step_title,
        logged: true,
        reasoning_file: "reasoning.md",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to log reasoning: ${msg}`);
    }
  },
};
