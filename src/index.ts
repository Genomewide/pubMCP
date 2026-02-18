import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { tools } from "./registry.js";
import { zodToJsonSchema } from "./lib/zod-to-json.js";
import { getActive, INVESTIGATION_TOOLS } from "./lib/investigation-state.js";
import { saveToolCall } from "./lib/investigation-persistence.js";

const server = new Server(
  { name: "bioresearch-mcp", version: "3.0.0" },
  {
    capabilities: {
      tools: {},
    },
  }
);

// --- List all tools ---

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: Array.from(tools.values()).map((t) => ({
      name: t.definition.name,
      description: t.definition.description,
      inputSchema: zodToJsonSchema(t.definition.inputSchema),
    })),
  };
});

// --- Dispatch tool calls ---

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const tool = tools.get(name);

  if (!tool) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ error: `Unknown tool: ${name}` }),
        },
      ],
      isError: true,
    };
  }

  const startTime = Date.now();
  let result: { content: { type: string; text: string }[]; isError?: boolean };

  try {
    result = await tool.handler(args ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      result = {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              error: "Invalid arguments",
              details: error.errors.map(
                (e) => `${e.path.join(".")}: ${e.message}`
              ),
            }),
          },
        ],
        isError: true,
      };
    } else {
      const message =
        error instanceof Error ? error.message : "Unknown error";
      result = {
        content: [
          {
            type: "text",
            text: JSON.stringify({ error: message }),
          },
        ],
        isError: true,
      };
    }
  }

  // Auto-save middleware: persist tool call to disk if investigation is active
  const inv = getActive();
  if (inv && !INVESTIGATION_TOOLS.has(name)) {
    const durationMs = Date.now() - startTime;
    saveToolCall(name, (args ?? {}) as Record<string, unknown>, result, durationMs)
      .then((saved) => {
        if (saved) {
          // Append metadata annotation so the LLM knows where data was saved
          result.content.push({
            type: "text",
            text: `\n[auto-saved to investigation: tool-calls/${String(saved.seq).padStart(3, "0")}-${name}.json]`,
          });
        }
      })
      .catch((err) => {
        console.error("[bioresearch] Auto-save failed:", err);
      });
    // Small delay to let fire-and-forget annotation append before returning
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  return result;
});

// --- Start ---

async function main() {
  const toolCount = tools.size;
  console.error(
    `[bioresearch] Bioresearch MCP Server v3.0.0 — ${toolCount} tools loaded`
  );

  if (process.env.NCBI_API_KEY) {
    console.error("[bioresearch] NCBI API key configured");
  }
  if (process.env.OMIM_API_KEY) {
    console.error("[bioresearch] OMIM API key configured");
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[bioresearch] Server running on stdio");
}

main().catch((error) => {
  console.error("[bioresearch] Fatal error:", error);
  process.exit(1);
});
