#!/usr/bin/env node
/**
 * Minimal MCP tool caller for testing.
 * Usage: node call-tool.mjs <tool_name> '<json_args>'
 */
import { spawn } from "child_process";

const [toolName, argsJson] = process.argv.slice(2);
if (!toolName) { console.error("Usage: node call-tool.mjs <tool> '<json>'"); process.exit(1); }

const args = argsJson ? JSON.parse(argsJson) : {};
const messages = [
  JSON.stringify({"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}),
  JSON.stringify({"jsonrpc":"2.0","id":2,"method":"notifications/initialized"}),
  JSON.stringify({"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":toolName,"arguments":args}}),
].join("\n") + "\n";

const child = spawn("node", ["dist/index.js"], {
  cwd: "/Users/dr.crouse/Documents/GitHubProjects/pubMCP",
  env: { ...process.env, NCBI_API_KEY: "3164038b9b88adef161172a783ea32602708", NCBI_TOOL_EMAIL: "acrouse.uab@gmail.com" },
  stdio: ["pipe", "pipe", "pipe"],
});

let stdout = "";
child.stdout.on("data", d => stdout += d.toString());
child.stderr.on("data", () => {}); // suppress server logs

child.stdin.write(messages);
child.stdin.end();

child.on("close", () => {
  // Find the last JSON-RPC response (the tool call result)
  const lines = stdout.trim().split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const obj = JSON.parse(lines[i]);
      if (obj.id === 3) {
        const content = obj.result?.content?.[0]?.text;
        if (content) {
          try { console.log(JSON.stringify(JSON.parse(content), null, 2)); }
          catch { console.log(content); }
        } else {
          console.log(JSON.stringify(obj.result, null, 2));
        }
        process.exit(obj.result?.isError ? 1 : 0);
      }
    } catch {}
  }
  console.error("No tool result found");
  process.exit(1);
});

setTimeout(() => { child.kill(); process.exit(2); }, 120000);
