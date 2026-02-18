import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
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
      prompts: {},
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

// --- MCP Prompts ---

server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "investigate",
        description:
          "Start a comprehensive gene investigation using the 7-phase protocol with interleaved reasoning.",
        arguments: [
          {
            name: "gene",
            description: "Gene symbol to investigate (e.g. BRCA1, CLCN7, DEAF1)",
            required: true,
          },
        ],
      },
      {
        name: "resume",
        description:
          "Resume a previously interrupted gene investigation from where it left off.",
        arguments: [
          {
            name: "investigation_id",
            description: "ID of the investigation to resume (from list_investigations)",
            required: true,
          },
        ],
      },
    ],
  };
});

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: promptArgs } = request.params;

  if (name === "investigate") {
    const gene = (promptArgs?.gene as string) ?? "GENE";
    return {
      description: `Investigate gene ${gene} using the full 7-phase protocol`,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text:
              `Investigate the gene ${gene} using the bioresearch-mcp tools.\n\n` +
              `**Step 1 — Get the protocol:** Call \`get_investigation_protocol(gene: "${gene}", phase: "full")\` FIRST. ` +
              `This returns the complete methodology: 7 phases (~33 tool calls), 8 scientific reasoning patterns, ` +
              `15-section report template, and 12-item quality checklist.\n\n` +
              `**Step 2 — Execute the protocol faithfully.** Critical requirements:\n` +
              `- **INTERLEAVED REASONING:** Stop and reason (log_reasoning) at each checkpoint BEFORE the next phase. ` +
              `Each reasoning step must apply the named pattern and produce conclusions that shape subsequent queries.\n` +
              `- **CONSTRAINT-FIRST (Pattern 1):** Always interpret pLI/LOEUF before interpreting disease mechanism. ` +
              `pLI near 0 rules out haploinsufficiency for dominant forms.\n` +
              `- **LOF CONSEQUENCE CHAINS (Pattern 7):** Build forward chains (gene function → loss → downstream effect → predicted phenotype) ` +
              `BEFORE seeing disease data, then validate against knowledge graph results.\n` +
              `- **PATHWAY GUILT-BY-ASSOCIATION (Pattern 8):** Check what diseases OTHER genes in the pathway cause.\n` +
              `- **COUNTER-EVIDENCE (Pattern 2):** Test 3+ alternative hypotheses before synthesis.\n` +
              `- **ADAPTIVE QUERIES:** The protocol's 5 PubMed searches are a MINIMUM. Add searches based on what you find.\n\n` +
              `**Step 3 — Write the 15-section report** following the template from the protocol. ` +
              `Section 13 (Mechanism-to-Phenotype Map) is the signature section: every clinical phenotype must trace to a molecular mechanism.\n\n` +
              `**Step 4 — Verify the 12-item quality checklist** from the protocol before finalizing.\n\n` +
              `If you lose track of where you are, call \`get_next_step()\` to get the specific next action.\n\n` +
              `Begin now by calling \`get_investigation_protocol(gene: "${gene}", phase: "full")\`.`,
          },
        },
      ],
    };
  }

  if (name === "resume") {
    const investigationId = (promptArgs?.investigation_id as string) ?? "";
    return {
      description: `Resume investigation ${investigationId}`,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text:
              `Resume the gene investigation with ID "${investigationId}".\n\n` +
              `1. Call \`resume_investigation(investigation_id: "${investigationId}")\` to restore context — ` +
              `this returns the hypothesis, reasoning tail, recent tool call summaries, and evidence entries.\n\n` +
              `2. Call \`get_next_step(investigation_id: "${investigationId}")\` to find exactly where the ` +
              `investigation left off and what tool to call next.\n\n` +
              `3. Continue executing the protocol from that point. Follow the same interleaved reasoning ` +
              `approach — stop and reason at each checkpoint before proceeding.\n\n` +
              `Begin now by calling \`resume_investigation\`.`,
          },
        },
      ],
    };
  }

  return {
    description: "Unknown prompt",
    messages: [
      {
        role: "user" as const,
        content: {
          type: "text" as const,
          text: `Unknown prompt: "${name}". Available prompts: investigate, resume.`,
        },
      },
    ],
  };
});

// --- Start ---

async function main() {
  const toolCount = tools.size;
  console.error(
    `[bioresearch] Bioresearch MCP Server v3.0.0 — ${toolCount} tools, 2 prompts loaded`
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
