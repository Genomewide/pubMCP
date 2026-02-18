#!/usr/bin/env node
/**
 * Sequential test for investigation persistence workflow.
 * Sends tool calls one at a time, waiting for each response.
 */
import { spawn } from "child_process";

const child = spawn("node", ["dist/index.js"], {
  cwd: "/Users/dr.crouse/Documents/GitHubProjects/pubMCP",
  env: {
    ...process.env,
    NCBI_API_KEY: "3164038b9b88adef161172a783ea32602708",
    NCBI_TOOL_EMAIL: "acrouse.uab@gmail.com",
  },
  stdio: ["pipe", "pipe", "pipe"],
});

child.stderr.on("data", () => {}); // suppress logs

const toolCalls = [
  ["start_investigation", { title: "Sequential Test", hypothesis: "Test all features", entities: ["TP53"] }],
  ["resolve_name", { string: "TP53", type: "gene" }],
  ["log_reasoning", {
    step_title: "Name resolution",
    goal: "Resolve TP53 to a CURIE",
    finding: "Resolved to NCBIGene:7157",
    step_type: "investigation",
    action: "Called resolve_name for TP53",
    implication: "Can proceed with gene-level queries",
  }],
  ["log_reasoning", {
    step_title: "Check for contradictions",
    goal: "Test if TP53 could be a non-essential gene",
    finding: "pLI near 1.0 confirms essentiality",
    step_type: "counter_evidence",
    counter_evidence_sought: "Looked for common LOF variants in gnomAD",
    counter_evidence_result: "No common LOF variants found — hypothesis survives",
    confidence: "high",
  }],
  ["log_evidence", {
    claim: "TP53 is a critical tumor suppressor",
    source: "gnomad",
    confidence: "high",
    supporting_data: "pLI = 0.99999",
  }],
  ["end_investigation", {
    summary: "TP53 is a critical tumor suppressor gene, highly constrained against LOF variants.",
    conclusions: ["TP53 resolved to NCBIGene:7157", "Gene is highly constrained"],
    confidence: "high",
    open_questions: ["Role in specific cancer types"],
  }],
];

let nextId = 1;
let callIdx = 0;
let buffer = "";

function send(method, params) {
  const id = nextId++;
  const msg = JSON.stringify({ jsonrpc: "2.0", id, method, params });
  child.stdin.write(msg + "\n");
  return id;
}

function sendNextToolCall() {
  if (callIdx >= toolCalls.length) {
    setTimeout(() => child.stdin.end(), 300);
    return;
  }
  const [name, args] = toolCalls[callIdx];
  callIdx++;
  console.log(`\n>>> Calling: ${name}`);
  send("tools/call", { name, arguments: args });
}

child.stdout.on("data", (d) => {
  buffer += d.toString();
  const lines = buffer.split("\n");
  buffer = lines.pop();
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const obj = JSON.parse(line);
      if (obj.id === 1) {
        // init response — send initialized notification, then first tool call
        send("notifications/initialized");
        sendNextToolCall();
      } else if (obj.id >= 3) {
        // Tool call response
        const texts = (obj.result?.content || []).map((c) => c.text);
        for (const text of texts) {
          if (text.startsWith("[auto-saved")) {
            console.log(`  ${text.trim()}`);
          } else {
            try {
              const parsed = JSON.parse(text);
              // Print compact summary
              if (parsed.investigation_id) {
                console.log(`  investigation_id: ${parsed.investigation_id}`);
              }
              if (parsed.status) console.log(`  status: ${parsed.status}`);
              if (parsed.step_number) console.log(`  step: ${parsed.step_number} (${parsed.step_type})`);
              if (parsed.evidence_id) console.log(`  evidence: ${parsed.evidence_id}`);
              if (parsed.stats) console.log(`  stats: ${JSON.stringify(parsed.stats)}`);
              if (parsed.error) console.log(`  ERROR: ${parsed.error}`);
              if (parsed.query) console.log(`  resolved: ${parsed.results?.[0]?.curie || "?"}`);
            } catch {
              console.log(`  ${text.slice(0, 200)}`);
            }
          }
        }
        sendNextToolCall();
      }
    } catch {}
  }
});

child.on("close", () => {
  console.log("\n=== DONE ===");
});

// Initialize
send("initialize", {
  protocolVersion: "2024-11-05",
  capabilities: {},
  clientInfo: { name: "test", version: "1.0" },
});

setTimeout(() => { child.kill(); process.exit(0); }, 90000);
