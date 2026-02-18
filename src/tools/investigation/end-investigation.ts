/**
 * end_investigation — Complete and close the active investigation.
 *
 * Writes a summary.md, closes out reasoning.md, updates session status,
 * and clears the active investigation state.
 */

import { z } from "zod";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { getActive, setActive } from "../../lib/investigation-state.js";
import {
  appendReasoning,
  updateSession,
  upsertIndex,
  readSession,
} from "../../lib/investigation-persistence.js";

const inputSchema = z.object({
  summary: z
    .string()
    .describe(
      "A comprehensive summary of the investigation findings. " +
        "This should be a well-written paragraph or two summarizing " +
        "what was investigated, key findings, and overall conclusions."
    ),
  conclusions: z
    .array(z.string())
    .optional()
    .describe(
      "List of specific conclusions drawn from the investigation. " +
        "Example: ['ZBTB20 is a haploinsufficient transcription factor', " +
        "'Primrose syndrome follows autosomal dominant inheritance']"
    ),
  confidence: z
    .enum(["high", "medium", "low"])
    .optional()
    .describe("Overall confidence in the investigation conclusions"),
  open_questions: z
    .array(z.string())
    .optional()
    .describe(
      "Questions that remain unanswered and could be investigated further. " +
        "Example: ['Role of ZBTB20 in adult-onset diabetes', " +
        "'Whether partial LOF variants cause milder phenotypes']"
    ),
});

export const endInvestigation: ToolModule = {
  definition: {
    name: "end_investigation",
    description:
      "Complete and close the active investigation. This writes a summary.md file, " +
      "appends a closing section to reasoning.md, and marks the investigation as completed.\n\n" +
      "**What happens:**\n" +
      "- Writes summary.md with conclusions, confidence, and open questions\n" +
      "- Appends a closing section to reasoning.md\n" +
      "- Updates session.json status to 'completed'\n" +
      "- Clears the active investigation (auto-save stops)\n\n" +
      "**When to use:**\n" +
      "- After completing all planned investigation steps\n" +
      "- When you have enough evidence to draw conclusions\n" +
      "- Before starting a new investigation\n\n" +
      "**After closing:** The investigation directory remains on disk. " +
      "Use resume_investigation to reopen it, or get_investigation_file to " +
      "read specific files.",
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const inv = getActive();
    if (!inv) {
      return toolError(
        "No active investigation. Nothing to close."
      );
    }

    try {
      const now = new Date().toISOString();

      // Write summary.md
      let summaryMd = `# Investigation Summary: ${inv.title}\n\n`;
      summaryMd += `**Completed:** ${now}\n`;
      summaryMd += `**Started:** ${inv.created}\n`;
      if (inv.hypothesis) {
        summaryMd += `**Original hypothesis:** ${inv.hypothesis}\n`;
      }
      summaryMd += `**Tool calls made:** ${inv.toolCallSeq}\n`;
      summaryMd += `**Evidence entries:** ${inv.evidenceSeq}\n`;
      summaryMd += `**Reasoning steps:** ${inv.reasoningStep}\n\n`;

      summaryMd += `## Summary\n\n${parsed.summary}\n\n`;

      if (parsed.conclusions && parsed.conclusions.length > 0) {
        summaryMd += `## Conclusions\n\n`;
        if (parsed.confidence) {
          summaryMd += `**Overall confidence:** ${parsed.confidence}\n\n`;
        }
        for (const c of parsed.conclusions) {
          summaryMd += `- ${c}\n`;
        }
        summaryMd += `\n`;
      }

      if (parsed.open_questions && parsed.open_questions.length > 0) {
        summaryMd += `## Open Questions\n\n`;
        for (const q of parsed.open_questions) {
          summaryMd += `- ${q}\n`;
        }
        summaryMd += `\n`;
      }

      await writeFile(join(inv.dir, "summary.md"), summaryMd, "utf-8");

      // Append closing section to reasoning.md
      let closingMd = `\n## Investigation Complete\n\n`;
      closingMd += `**Completed:** ${now}\n`;
      closingMd += `**Total tool calls:** ${inv.toolCallSeq}\n`;
      closingMd += `**Total evidence entries:** ${inv.evidenceSeq}\n`;
      closingMd += `**Total reasoning steps:** ${inv.reasoningStep}\n\n`;
      closingMd += `### Summary\n\n${parsed.summary}\n`;
      await appendReasoning(inv.dir, closingMd);

      // Update session metadata
      await updateSession(inv.dir, {
        status: "completed",
        completed_at: now,
        tool_call_count: inv.toolCallSeq,
        evidence_count: inv.evidenceSeq,
        reasoning_steps: inv.reasoningStep,
      });

      // Update master index
      const session = await readSession(inv.dir);
      await upsertIndex({
        id: inv.id,
        title: inv.title,
        hypothesis: inv.hypothesis,
        dir: inv.dir,
        created: inv.created,
        status: "completed",
        tool_call_count: inv.toolCallSeq,
      });

      const result = {
        investigation_id: inv.id,
        title: inv.title,
        path: inv.dir,
        status: "completed",
        stats: {
          tool_calls: inv.toolCallSeq,
          evidence_entries: inv.evidenceSeq,
          reasoning_steps: inv.reasoningStep,
        },
        files: {
          summary: "summary.md",
          reasoning: "reasoning.md",
          session: "session.json",
          tool_calls_dir: "tool-calls/",
          evidence_dir: "evidence/",
        },
      };

      // Clear active state
      setActive(null);

      return toolResult(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to end investigation: ${msg}`);
    }
  },
};
