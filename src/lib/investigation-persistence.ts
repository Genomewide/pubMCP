/**
 * Investigation persistence — file I/O helpers for saving tool calls,
 * evidence, reasoning, and session metadata to disk.
 *
 * All writes are fire-and-forget to avoid adding latency to tool calls.
 */

import { mkdir, writeFile, readFile, readdir, stat } from "node:fs/promises";
import { join, basename } from "node:path";
import { getActive, getBasePath } from "./investigation-state.js";

/* ------------------------------------------------------------------ */
/*  Directory helpers                                                  */
/* ------------------------------------------------------------------ */

async function ensureDir(dir: string): Promise<void> {
  await mkdir(dir, { recursive: true });
}

/* ------------------------------------------------------------------ */
/*  Investigations index                                               */
/* ------------------------------------------------------------------ */

interface InvestigationIndexEntry {
  id: string;
  title: string;
  hypothesis: string | null;
  dir: string;
  created: string;
  status: "active" | "completed";
  tool_call_count: number;
}

const indexPath = () => join(getBasePath(), "investigations.json");

export async function readIndex(): Promise<InvestigationIndexEntry[]> {
  try {
    const raw = await readFile(indexPath(), "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function writeIndex(
  entries: InvestigationIndexEntry[]
): Promise<void> {
  await ensureDir(getBasePath());
  await writeFile(indexPath(), JSON.stringify(entries, null, 2), "utf-8");
}

export async function upsertIndex(
  entry: InvestigationIndexEntry
): Promise<void> {
  const entries = await readIndex();
  const idx = entries.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  await writeIndex(entries);
}

/* ------------------------------------------------------------------ */
/*  Session metadata                                                   */
/* ------------------------------------------------------------------ */

export interface SessionMeta {
  id: string;
  title: string;
  hypothesis: string | null;
  entities: string[];
  created: string;
  status: "active" | "completed";
  tool_call_count: number;
  evidence_count: number;
  reasoning_steps: number;
  completed_at?: string;
}

export async function readSession(dir: string): Promise<SessionMeta> {
  const raw = await readFile(join(dir, "session.json"), "utf-8");
  return JSON.parse(raw);
}

export async function writeSession(
  dir: string,
  meta: SessionMeta
): Promise<void> {
  await writeFile(join(dir, "session.json"), JSON.stringify(meta, null, 2), "utf-8");
}

export async function updateSession(
  dir: string,
  updates: Partial<SessionMeta>
): Promise<SessionMeta> {
  const meta = await readSession(dir);
  const updated = { ...meta, ...updates };
  await writeSession(dir, updated);
  return updated;
}

/* ------------------------------------------------------------------ */
/*  Tool call auto-save                                                */
/* ------------------------------------------------------------------ */

export interface SavedToolCall {
  seq: number;
  tool: string;
  timestamp: string;
  args: Record<string, unknown>;
  result: unknown;
  is_error: boolean;
  size_bytes: number;
  duration_ms: number;
}

/**
 * Save a tool call result to the investigation's tool-calls/ directory.
 * Called fire-and-forget from the dispatch middleware.
 */
export async function saveToolCall(
  toolName: string,
  args: Record<string, unknown>,
  result: { content: { type: string; text: string }[]; isError?: boolean },
  durationMs: number
): Promise<{ seq: number; filePath: string } | null> {
  const inv = getActive();
  if (!inv) return null;

  inv.toolCallSeq += 1;
  const seq = inv.toolCallSeq;

  const dir = join(inv.dir, "tool-calls");
  await ensureDir(dir);

  const resultText = result.content.map((c) => c.text).join("\n");
  const entry: SavedToolCall = {
    seq,
    tool: toolName,
    timestamp: new Date().toISOString(),
    args,
    result: tryParseJson(resultText),
    is_error: result.isError ?? false,
    size_bytes: Buffer.byteLength(resultText, "utf-8"),
    duration_ms: durationMs,
  };

  const padded = String(seq).padStart(3, "0");
  const fileName = `${padded}-${toolName}.json`;
  const filePath = join(dir, fileName);
  await writeFile(filePath, JSON.stringify(entry, null, 2), "utf-8");

  // Update session tool_call_count
  await updateSession(inv.dir, { tool_call_count: seq }).catch(() => {});

  return { seq, filePath };
}

/* ------------------------------------------------------------------ */
/*  Evidence persistence                                               */
/* ------------------------------------------------------------------ */

export async function persistEvidence(
  evidenceId: string,
  entry: Record<string, unknown>
): Promise<string | null> {
  const inv = getActive();
  if (!inv) return null;

  inv.evidenceSeq += 1;
  const dir = join(inv.dir, "evidence");
  await ensureDir(dir);

  const fileName = `${evidenceId}.json`;
  const filePath = join(dir, fileName);
  await writeFile(filePath, JSON.stringify(entry, null, 2), "utf-8");

  // Update session evidence_count
  await updateSession(inv.dir, { evidence_count: inv.evidenceSeq }).catch(
    () => {}
  );

  return filePath;
}

/* ------------------------------------------------------------------ */
/*  Reasoning log                                                      */
/* ------------------------------------------------------------------ */

export async function appendReasoning(
  dir: string,
  markdownSection: string
): Promise<void> {
  const filePath = join(dir, "reasoning.md");
  let existing = "";
  try {
    existing = await readFile(filePath, "utf-8");
  } catch {
    // File doesn't exist yet — will be created
  }
  await writeFile(filePath, existing + markdownSection, "utf-8");
}

/* ------------------------------------------------------------------ */
/*  Context recovery helpers                                           */
/* ------------------------------------------------------------------ */

export async function getReasoningTail(
  dir: string,
  maxChars: number = 2000
): Promise<string> {
  try {
    const content = await readFile(join(dir, "reasoning.md"), "utf-8");
    if (content.length <= maxChars) return content;
    return "...\n" + content.slice(-maxChars);
  } catch {
    return "";
  }
}

export async function getToolCallSummaries(
  dir: string,
  lastN: number = 5
): Promise<Array<{ seq: number; tool: string; args_summary: string; size_bytes: number; timestamp: string }>> {
  const tcDir = join(dir, "tool-calls");
  try {
    const files = (await readdir(tcDir)).sort();
    const lastFiles = files.slice(-lastN);
    const summaries = [];
    for (const f of lastFiles) {
      try {
        const raw = await readFile(join(tcDir, f), "utf-8");
        const entry: SavedToolCall = JSON.parse(raw);
        summaries.push({
          seq: entry.seq,
          tool: entry.tool,
          args_summary: JSON.stringify(entry.args).slice(0, 200),
          size_bytes: entry.size_bytes,
          timestamp: entry.timestamp,
        });
      } catch {
        // skip corrupt files
      }
    }
    return summaries;
  } catch {
    return [];
  }
}

export async function getAllEvidence(
  dir: string
): Promise<Array<Record<string, unknown>>> {
  const evDir = join(dir, "evidence");
  try {
    const files = (await readdir(evDir)).sort();
    const entries = [];
    for (const f of files) {
      try {
        const raw = await readFile(join(evDir, f), "utf-8");
        entries.push(JSON.parse(raw));
      } catch {
        // skip corrupt files
      }
    }
    return entries;
  } catch {
    return [];
  }
}

export async function getToolsUsed(dir: string): Promise<string[]> {
  const tcDir = join(dir, "tool-calls");
  try {
    const files = await readdir(tcDir);
    const tools = new Set<string>();
    for (const f of files) {
      // Extract tool name from "001-tool_name.json"
      const match = f.match(/^\d+-(.+)\.json$/);
      if (match) tools.add(match[1]);
    }
    return Array.from(tools).sort();
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ */
/*  Read investigation file                                            */
/* ------------------------------------------------------------------ */

export async function readInvestigationFile(
  dir: string,
  relativePath: string,
  maxLines?: number
): Promise<string> {
  const filePath = join(dir, relativePath);
  // Security: ensure the resolved path is within the investigation dir
  const resolved = join(dir, relativePath);
  if (!resolved.startsWith(dir)) {
    throw new Error("Path traversal not allowed");
  }
  const content = await readFile(filePath, "utf-8");
  if (maxLines) {
    const lines = content.split("\n");
    return lines.slice(0, maxLines).join("\n");
  }
  return content;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function tryParseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
