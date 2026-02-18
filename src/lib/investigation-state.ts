/**
 * Investigation state — module-level singleton tracking the active investigation.
 *
 * Because the MCP server is a single long-lived Node process per Claude session,
 * module-level state survives across tool calls for the duration of the session.
 */

import { homedir } from "node:os";
import { join } from "node:path";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface ActiveInvestigation {
  id: string;
  title: string;
  hypothesis: string | null;
  dir: string; // absolute path to investigation directory
  toolCallSeq: number; // auto-incrementing sequence for tool-calls/
  evidenceSeq: number; // auto-incrementing sequence for evidence/
  reasoningStep: number; // auto-incrementing sequence for reasoning steps
  created: string; // ISO timestamp
}

/* ------------------------------------------------------------------ */
/*  Module-level state                                                 */
/* ------------------------------------------------------------------ */

let active: ActiveInvestigation | null = null;

export function getActive(): ActiveInvestigation | null {
  return active;
}

export function setActive(inv: ActiveInvestigation | null): void {
  active = inv;
}

/* ------------------------------------------------------------------ */
/*  Base path                                                          */
/* ------------------------------------------------------------------ */

export function getBasePath(): string {
  return (
    process.env.BIORESEARCH_INVESTIGATIONS ||
    join(homedir(), "bioresearch-investigations")
  );
}

/* ------------------------------------------------------------------ */
/*  Slug generation                                                    */
/* ------------------------------------------------------------------ */

/**
 * Generate a filesystem-safe slug from a title + timestamp.
 * Example: "ZBTB20 Primrose Investigation" → "zbtb20-primrose-investigation-2026-02-17t14-30-05"
 */
export function makeSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);

  const ts = new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .slice(0, 19)
    .toLowerCase();

  return `${base}-${ts}`;
}

/* ------------------------------------------------------------------ */
/*  Investigation tool names (excluded from auto-save)                 */
/* ------------------------------------------------------------------ */

export const INVESTIGATION_TOOLS = new Set([
  "start_investigation",
  "log_reasoning",
  "end_investigation",
  "resume_investigation",
  "list_investigations",
  "get_investigation_file",
  "get_investigation_protocol",
  "get_next_step",
]);
