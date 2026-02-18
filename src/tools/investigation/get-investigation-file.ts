/**
 * get_investigation_file — Read a file from the active investigation directory.
 *
 * Enables retrieving raw tool call data, reasoning logs, or evidence
 * without re-querying external APIs.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { getActive } from "../../lib/investigation-state.js";
import { readInvestigationFile } from "../../lib/investigation-persistence.js";

const inputSchema = z.object({
  file_path: z
    .string()
    .describe(
      "Relative path within the investigation directory. Examples:\n" +
        "  - 'reasoning.md' — the full reasoning narrative\n" +
        "  - 'summary.md' — the investigation summary\n" +
        "  - 'session.json' — session metadata\n" +
        "  - 'tool-calls/003-query_bte.json' — raw data from a specific tool call\n" +
        "  - 'evidence/EV-1.json' — a specific evidence entry"
    ),
  max_lines: z
    .number()
    .optional()
    .describe(
      "Limit output to the first N lines. Useful for large files like " +
        "BTE query results. Omit to read the entire file."
    ),
});

export const getInvestigationFile: ToolModule = {
  definition: {
    name: "get_investigation_file",
    description:
      "Read a file from the active investigation's directory. This lets you " +
      "retrieve raw data from previous tool calls, the reasoning log, evidence " +
      "entries, or any other investigation file without re-querying external APIs.\n\n" +
      "**Common file paths:**\n" +
      "- `reasoning.md` — Full reasoning narrative\n" +
      "- `summary.md` — Investigation summary (after end_investigation)\n" +
      "- `session.json` — Session metadata and counters\n" +
      "- `tool-calls/001-resolve_name.json` — Raw data from tool call #1\n" +
      "- `evidence/EV-1.json` — Evidence entry #1\n\n" +
      "**When to use:**\n" +
      "- To re-read data from a previous tool call without re-querying the API\n" +
      "- To review the full reasoning log\n" +
      "- When the user asks about specific raw data from the investigation\n" +
      "- To check what data was returned by a specific tool call\n\n" +
      "**Tip:** Use max_lines to limit output for very large files (like BTE results).",
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);
    const inv = getActive();
    if (!inv) {
      return toolError(
        "No active investigation. Use resume_investigation first to open one."
      );
    }

    try {
      const content = await readInvestigationFile(
        inv.dir,
        parsed.file_path,
        parsed.max_lines
      );

      // Try to parse as JSON for pretty display
      let displayContent: unknown;
      try {
        displayContent = JSON.parse(content);
      } catch {
        displayContent = content;
      }

      return toolResult({
        investigation_id: inv.id,
        file_path: parsed.file_path,
        content: displayContent,
        ...(parsed.max_lines
          ? { note: `Output limited to first ${parsed.max_lines} lines` }
          : {}),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to read investigation file: ${msg}`);
    }
  },
};
