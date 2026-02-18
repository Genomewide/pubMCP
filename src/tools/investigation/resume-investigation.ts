/**
 * resume_investigation — Resume a previous investigation session.
 *
 * Returns a compact context recovery payload so the LLM can pick up
 * where it left off without re-querying APIs.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import {
  getActive,
  setActive,
  type ActiveInvestigation,
} from "../../lib/investigation-state.js";
import {
  readSession,
  getReasoningTail,
  getToolCallSummaries,
  getAllEvidence,
  getToolsUsed,
} from "../../lib/investigation-persistence.js";

const inputSchema = z.object({
  investigation_id: z
    .string()
    .describe(
      "The investigation ID to resume. Use list_investigations to find available IDs."
    ),
});

export const resumeInvestigation: ToolModule = {
  definition: {
    name: "resume_investigation",
    description:
      "Resume a previous investigation session. This restores the investigation " +
      "context and returns a compact recovery payload including:\n" +
      "- Session metadata (title, hypothesis, entities)\n" +
      "- Tail of the reasoning log (~2000 chars)\n" +
      "- Summaries of the last 5 tool calls (name + args, NOT full data)\n" +
      "- All evidence entries logged during the investigation\n" +
      "- List of tools already used\n\n" +
      "The payload is kept small (~2-4KB) to avoid consuming context. " +
      "If you need specific raw data from a previous tool call, use " +
      "get_investigation_file to read it from disk.\n\n" +
      "**When to use:**\n" +
      "- At the start of a new conversation to continue previous work\n" +
      "- When the user asks a follow-up question about a previous investigation\n" +
      "- After a context window reset\n\n" +
      "**Note:** Resuming re-activates auto-save so new tool calls will be " +
      "appended to the existing investigation.",
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const invId = parsed.investigation_id;

    // Check for existing active investigation
    const current = getActive();
    if (current && current.id === invId) {
      return toolError(
        `Investigation "${invId}" is already active. No need to resume.`
      );
    }
    if (current) {
      return toolError(
        `Another investigation is active: "${current.title}" (${current.id}). ` +
          `Call end_investigation first.`
      );
    }

    try {
      // Find the investigation directory by searching the index
      const { readIndex } = await import(
        "../../lib/investigation-persistence.js"
      );
      const index = await readIndex();
      const entry = index.find((e: { id: string }) => e.id === invId);
      if (!entry) {
        return toolError(
          `Investigation "${invId}" not found. Use list_investigations to see available IDs.`
        );
      }

      const dir = entry.dir;
      const session = await readSession(dir);

      // Gather context recovery data
      const [reasoningTail, toolCallSummaries, evidence, toolsUsed] =
        await Promise.all([
          getReasoningTail(dir),
          getToolCallSummaries(dir, 5),
          getAllEvidence(dir),
          getToolsUsed(dir),
        ]);

      // Restore active state
      const inv: ActiveInvestigation = {
        id: session.id,
        title: session.title,
        hypothesis: session.hypothesis,
        dir,
        toolCallSeq: session.tool_call_count,
        evidenceSeq: session.evidence_count,
        reasoningStep: session.reasoning_steps,
        created: session.created,
      };
      setActive(inv);

      return toolResult({
        investigation_id: session.id,
        title: session.title,
        hypothesis: session.hypothesis,
        entities: session.entities,
        status: session.status,
        created: session.created,
        stats: {
          tool_calls: session.tool_call_count,
          evidence_entries: session.evidence_count,
          reasoning_steps: session.reasoning_steps,
        },
        reasoning_tail: reasoningTail,
        recent_tool_calls: toolCallSummaries,
        evidence,
        tools_used: toolsUsed,
        message:
          "Investigation resumed. Auto-save is active — new tool calls will be " +
          "appended. Use get_investigation_file to read specific raw data files.",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to resume investigation: ${msg}`);
    }
  },
};
