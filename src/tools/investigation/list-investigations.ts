/**
 * list_investigations — List all investigations on disk.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { getActive, getBasePath } from "../../lib/investigation-state.js";
import { readIndex } from "../../lib/investigation-persistence.js";

const inputSchema = z.object({
  status: z
    .enum(["active", "completed", "all"])
    .optional()
    .default("all")
    .describe("Filter by investigation status. Default: 'all'"),
});

export const listInvestigations: ToolModule = {
  definition: {
    name: "list_investigations",
    description:
      "List all investigations stored on disk. Returns a summary of each " +
      "investigation including its ID, title, status, creation date, and " +
      "tool call count.\n\n" +
      "**When to use:**\n" +
      "- To find a previous investigation to resume\n" +
      "- To check what investigations have been completed\n" +
      "- To get investigation IDs for resume_investigation or get_investigation_file\n\n" +
      "**Filter options:**\n" +
      "- `all` (default): Show all investigations\n" +
      "- `active`: Show only investigations that haven't been ended\n" +
      "- `completed`: Show only completed investigations",
    inputSchema,
  },

  handler: async (args) => {
    const parsed = inputSchema.parse(args);

    try {
      const index = await readIndex();
      const currentActive = getActive();

      let filtered = index;
      if (parsed.status !== "all") {
        filtered = index.filter((e) => e.status === parsed.status);
      }

      const investigations = filtered.map((e) => ({
        id: e.id,
        title: e.title,
        hypothesis: e.hypothesis,
        status: e.status,
        created: e.created,
        tool_call_count: e.tool_call_count,
        is_currently_active: currentActive?.id === e.id,
      }));

      return toolResult({
        base_path: getBasePath(),
        count: investigations.length,
        currently_active: currentActive
          ? { id: currentActive.id, title: currentActive.title }
          : null,
        investigations,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to list investigations: ${msg}`);
    }
  },
};
