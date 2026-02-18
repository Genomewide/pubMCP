/**
 * get_next_step — State-aware orchestrator that determines the next action
 * in a gene investigation based on what has already been completed.
 *
 * Reads the investigation directory, maps completed tool calls against the
 * protocol phases from buildToolSequencing, and returns specific next-step
 * guidance with tool names, parameters, and reasoning patterns.
 *
 * This is a local-only tool that does not make any API calls.
 */

import { z } from "zod";
import type { ToolModule } from "../../types.js";
import { toolResult, toolError } from "../../types.js";
import { getActive } from "../../lib/investigation-state.js";
import {
  getToolCallSummaries,
  getToolsUsed,
  readIndex,
  readSession,
} from "../../lib/investigation-persistence.js";
import {
  buildToolSequencing,
  type ProtocolPhase,
  type ProtocolStep,
} from "./get-investigation-protocol.js";

/* ------------------------------------------------------------------ */
/*  Step matching                                                      */
/* ------------------------------------------------------------------ */

/**
 * Walk protocol steps and tool call history sequentially, consuming
 * matching tool calls in order. Handles repeated tools (query_bte ×5,
 * log_reasoning ×10, search_pubmed ×5) correctly.
 */
function matchCompletedSteps(
  phases: ProtocolPhase[],
  history: Array<{ tool: string; seq: number }>
): { completed: number; phaseIdx: number; stepIdx: number } {
  const allSteps: Array<{ phaseIdx: number; stepIdx: number; step: ProtocolStep }> = [];
  for (let pi = 0; pi < phases.length; pi++) {
    for (let si = 0; si < phases[pi].steps.length; si++) {
      allSteps.push({ phaseIdx: pi, stepIdx: si, step: phases[pi].steps[si] });
    }
  }

  let histIdx = 0;
  let completed = 0;

  for (const entry of allSteps) {
    if (histIdx >= history.length) {
      return { completed, phaseIdx: entry.phaseIdx, stepIdx: entry.stepIdx };
    }
    let matched = false;
    for (let hi = histIdx; hi < history.length; hi++) {
      if (history[hi].tool === entry.step.tool) {
        matched = true;
        histIdx = hi + 1;
        completed++;
        break;
      }
    }
    if (!matched) {
      return { completed, phaseIdx: entry.phaseIdx, stepIdx: entry.stepIdx };
    }
  }

  // All steps completed
  const lastPhase = phases.length - 1;
  return { completed, phaseIdx: lastPhase, stepIdx: phases[lastPhase].steps.length };
}

/* ------------------------------------------------------------------ */
/*  Adaptive context                                                   */
/* ------------------------------------------------------------------ */

function buildAdaptiveContext(usedTools: string[]): string | undefined {
  const hints: string[] = [];
  const has = (t: string) => usedTools.includes(t);

  if (has("get_gene_constraint") && !has("query_bte")) {
    hints.push(
      "Constraint data is available. Apply Pattern 1 (constraint-first) before interpreting any disease data. " +
      "If pLI is near 0, dominant disease must operate through GOF/DN, not haploinsufficiency."
    );
  }
  if (has("get_string_interactions") && !has("reactome_enrichment")) {
    hints.push(
      "STRING interactors are available. Include 10-15 top interactors in the Reactome enrichment gene list."
    );
  }
  if (has("query_bte") && !has("search_pubmed")) {
    hints.push(
      "Knowledge graph data is available. Design PubMed searches based on BTE findings, not generic templates. " +
      "5 searches is a MINIMUM — add adaptive queries for unexplained phenotypes."
    );
  }
  if (has("search_pubmed") && !has("get_article_details")) {
    hints.push(
      "PubMed searches are complete. Select key PMIDs from search results for get_article_details. " +
      "Choose papers that confirm OR challenge your model."
    );
  }

  return hints.length > 0 ? hints.join(" | ") : undefined;
}

/* ------------------------------------------------------------------ */
/*  Reasoning pattern detection                                        */
/* ------------------------------------------------------------------ */

function detectReasoningPattern(notes: string): string | undefined {
  const n = notes.toLowerCase();
  if (n.includes("all 8 pattern")) return "Final synthesis (all 8 patterns)";
  if (n.includes("patterns 7+8") || n.includes("patterns 7 + 8")) return "Chain validation (Patterns 7+8)";
  if (n.includes("patterns 3+4+7") || n.includes("patterns 3, 4")) return "Model refinement (Patterns 3+4+7)";
  if (n.includes("pattern 1")) return "Constraint-first interpretation";
  if (n.includes("pattern 2")) return "Counter-evidence seeking";
  if (n.includes("pattern 3")) return "Mechanism-to-phenotype mapping";
  if (n.includes("pattern 4")) return "Multi-axis modeling";
  if (n.includes("pattern 6")) return "Cross-referencing data sources";
  if (n.includes("pattern 7")) return "Forward LOF consequence chains";
  if (n.includes("pattern 8")) return "Pathway guilt-by-association";
  if (n.includes("design search")) return "Search strategy design";
  if (n.includes("pathway validation")) return "Pathway validation";
  return undefined;
}

/* ------------------------------------------------------------------ */
/*  Tool definition                                                    */
/* ------------------------------------------------------------------ */

const inputSchema = z.object({
  investigation_id: z
    .string()
    .optional()
    .describe(
      "Investigation ID to check. If omitted, uses the currently active investigation."
    ),
});

export const getNextStep: ToolModule = {
  definition: {
    name: "get_next_step",
    description:
      "State-aware orchestrator that determines the next action in a gene investigation. " +
      "Reads the investigation directory, maps completed tool calls against the 7-phase " +
      "protocol, and returns the specific next tool to call with parameters and reasoning guidance.\n\n" +
      "Call this tool when you are unsure what to do next, after completing a tool call, " +
      "when resuming an interrupted investigation, or to check progress against the protocol.\n\n" +
      "Returns: current phase, completed/total step counts, next 1-3 tool calls with " +
      "pre-filled parameters, reasoning pattern to apply, and adaptive context hints.",
    inputSchema,
  },

  async handler(args) {
    const { investigation_id } = inputSchema.parse(args);

    // --- Resolve investigation ---
    let dir: string | null = null;
    let id: string | null = null;
    let title: string | null = null;

    const active = getActive();

    if (investigation_id) {
      const index = await readIndex();
      const entry = index.find((e) => e.id === investigation_id);
      if (!entry) {
        return toolError(
          `Investigation "${investigation_id}" not found. Use list_investigations to see available IDs.`
        );
      }
      dir = entry.dir;
      id = entry.id;
      title = entry.title;
    } else if (active) {
      dir = active.dir;
      id = active.id;
      title = active.title;
    } else {
      return toolResult({
        status: "no_investigation",
        message:
          "No active investigation. To start one:\n" +
          "1. Call start_investigation(title, hypothesis, entities)\n" +
          "2. Call get_investigation_protocol(gene, phase: 'full') to get the protocol\n" +
          "3. Or use the 'investigate' prompt if your client supports MCP prompts.",
        next_steps: [
          {
            step: 0,
            tool: "start_investigation",
            params: {
              title: "<Gene> Gene Investigation",
              hypothesis: "<your initial hypothesis>",
              entities: '["<GENE>"]',
            },
            notes: "Start a new investigation first.",
          },
        ],
      });
    }

    // Extract gene from title (convention: "<GENE> ... Investigation")
    let gene = "GENE";
    if (title) {
      const m = title.match(/^(\w+)\s/);
      if (m) gene = m[1].toUpperCase();
    }

    try {
      const session = await readSession(dir!);
      const summaries = await getToolCallSummaries(dir!, 999);
      const usedTools = await getToolsUsed(dir!);

      const history = summaries
        .sort((a, b) => a.seq - b.seq)
        .map((tc) => ({ tool: tc.tool, seq: tc.seq }));

      // Check if already completed
      if (session.status === "completed") {
        return toolResult({
          investigation_id: id,
          gene,
          status: "completed",
          completed_steps: history.length,
          message:
            "Investigation is completed. Options:\n" +
            "- Call get_investigation_protocol(gene: '" + gene + "', phase: 'report_writing') to write/revise the report\n" +
            "- Call get_investigation_file to read specific raw data\n" +
            "- Call resume_investigation to reopen it",
        });
      }

      // Build protocol and match
      const phases = buildToolSequencing(gene);
      const totalSteps = phases.reduce((n, p) => n + p.steps.length, 0);
      const { completed, phaseIdx, stepIdx } = matchCompletedSteps(phases, history);

      // All protocol steps done but investigation not ended
      if (stepIdx >= phases[phaseIdx].steps.length && phaseIdx >= phases.length - 1) {
        return toolResult({
          investigation_id: id,
          gene,
          current_phase: { name: "All phases complete", number: 7 },
          completed_steps: completed,
          total_steps: totalSteps,
          next_steps: [
            {
              step: totalSteps + 1,
              tool: "get_investigation_protocol",
              params: { gene, phase: "report_writing" },
              notes: "All data collection and reasoning steps done. Retrieve the report template and write the 15-section report.",
            },
          ],
          adaptive_context: undefined,
          phase_complete: true,
          investigation_complete: true,
        });
      }

      // Collect next 1-3 steps in current phase
      const phase = phases[phaseIdx];
      const remaining = phase.steps.slice(stepIdx);
      const nextSteps = remaining.slice(0, 3).map((s) => {
        const entry: Record<string, unknown> = {
          step: s.step,
          tool: s.tool,
          params: s.params,
          notes: s.notes,
        };
        if (s.tool === "log_reasoning") {
          const pattern = detectReasoningPattern(s.notes);
          if (pattern) entry.reasoning_pattern = pattern;
        }
        return entry;
      });

      return toolResult({
        investigation_id: id,
        gene,
        current_phase: {
          name: phase.name,
          number: phaseIdx + 1,
          description: phase.description,
        },
        completed_steps: completed,
        total_steps: totalSteps,
        next_steps: nextSteps,
        adaptive_context: buildAdaptiveContext(usedTools),
        phase_complete: false,
        investigation_complete: false,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return toolError(`Failed to determine next step: ${msg}`);
    }
  },
};
