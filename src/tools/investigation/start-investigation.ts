/**
 * start_investigation — Begin a new persistent investigation session.
 *
 * Creates a directory structure on disk to capture all tool calls,
 * reasoning steps, and evidence gathered during the investigation.
 */

import { z } from "zod";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import {
  getActive,
  setActive,
  getBasePath,
  makeSlug,
  type ActiveInvestigation,
} from "../../lib/investigation-state.js";
import {
  writeSession,
  appendReasoning,
  upsertIndex,
  type SessionMeta,
} from "../../lib/investigation-persistence.js";

const inputSchema = z.object({
  title: z
    .string()
    .describe(
      "Short title for the investigation. Example: 'ZBTB20 Primrose Syndrome Investigation'"
    ),
  hypothesis: z
    .string()
    .optional()
    .describe(
      "Initial hypothesis or research question. Example: " +
        "'ZBTB20 haploinsufficiency disrupts transcriptional programs in brain and metabolic tissues'"
    ),
  entities: z
    .array(z.string())
    .optional()
    .default([])
    .describe(
      "Key entities being investigated (gene symbols, disease names, etc.). " +
        "Example: ['ZBTB20', 'Primrose syndrome', 'MONDO:0009798']"
    ),
});

export const startInvestigation: ToolModule = {
  definition: {
    name: "start_investigation",
    description:
      "Begin a new persistent investigation session. This creates a directory " +
      "on disk where all subsequent tool call results, reasoning steps, and " +
      "evidence entries will be automatically saved.\n\n" +
      "**What happens:**\n" +
      "- Creates an investigation directory with subdirectories for tool-calls/ and evidence/\n" +
      "- Initializes a reasoning.md log and session.json metadata file\n" +
      "- All subsequent tool calls are automatically saved to disk (no extra effort needed)\n" +
      "- The investigation persists across context window resets\n\n" +
      "**When to use:**\n" +
      "- At the start of any multi-step research query\n" +
      "- When investigating a gene, disease, or biological question\n" +
      "- When the user may want to review raw data later\n\n" +
      "**Note:** Only one investigation can be active at a time. " +
      "Call end_investigation before starting a new one, or use resume_investigation " +
      "to continue a previous session.",
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);

    // Check for existing active investigation
    const current = getActive();
    if (current) {
      return toolError(
        `An investigation is already active: "${current.title}" (${current.id}). ` +
          `Call end_investigation first, or use resume_investigation to switch.`
      );
    }

    const slug = makeSlug(parsed.title);
    const basePath = getBasePath();
    const dir = join(basePath, slug);

    try {
      // Create directory structure
      await mkdir(join(dir, "tool-calls"), { recursive: true });
      await mkdir(join(dir, "evidence"), { recursive: true });

      const now = new Date().toISOString();

      // Write session metadata
      const session: SessionMeta = {
        id: slug,
        title: parsed.title,
        hypothesis: parsed.hypothesis ?? null,
        entities: parsed.entities ?? [],
        created: now,
        status: "active",
        tool_call_count: 0,
        evidence_count: 0,
        reasoning_steps: 0,
      };
      await writeSession(dir, session);

      // Initialize reasoning.md
      let header = `# Investigation: ${parsed.title}\n\n`;
      header += `**Started:** ${now}\n`;
      if (parsed.hypothesis) {
        header += `**Hypothesis:** ${parsed.hypothesis}\n`;
      }
      if (parsed.entities && parsed.entities.length > 0) {
        header += `**Key entities:** ${parsed.entities.join(", ")}\n`;
      }
      header += `\n---\n\n`;
      await appendReasoning(dir, header);

      // Update master index
      await upsertIndex({
        id: slug,
        title: parsed.title,
        hypothesis: parsed.hypothesis ?? null,
        dir,
        created: now,
        status: "active",
        tool_call_count: 0,
      });

      // Set active investigation state
      const inv: ActiveInvestigation = {
        id: slug,
        title: parsed.title,
        hypothesis: parsed.hypothesis ?? null,
        dir,
        toolCallSeq: 0,
        evidenceSeq: 0,
        reasoningStep: 0,
        created: now,
      };
      setActive(inv);

      return toolResult({
        investigation_id: slug,
        title: parsed.title,
        path: dir,
        status: "active",
        message:
          "Investigation started. All subsequent tool calls will be automatically " +
          "saved to disk. Use log_reasoning to capture your scientific reasoning, " +
          "and end_investigation when complete.",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to start investigation: ${msg}`);
    }
  },
};
