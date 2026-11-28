#!/usr/bin/env node
/**
 * Stdio MCP server for auditing the preview site. It wraps the scripts in tools/ui-audit and changes nothing itself.
 * Tools: nmb_status, nmb_routes, nmb_audit_snippet, nmb_preview_data, nmb_feature_folder.
 * It does not drive the browser. Use the browser tools for that and paste the snippet this server returns.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..", "..");
const audit = path.join(repo, "tools", "ui-audit");

const text = (s) => ({ content: [{ type: "text", text: typeof s === "string" ? s : JSON.stringify(s, null, 2) }] });
const fail = (s) => ({ isError: true, content: [{ type: "text", text: String(s) }] });

async function node(script, args = [], timeout = 240_000) {
  try {
    const { stdout, stderr } = await run(process.execPath, [path.join(audit, script), ...args], { cwd: repo, timeout, maxBuffer: 4 * 1024 * 1024 });
    return (stdout + (stderr ? "\n" + stderr : "")).trim();
  } catch (e) {
    return `${e.stdout ?? ""}\n${e.stderr ?? e.message}`.trim();
  }
}

const server = new McpServer({ name: "nmb-mcp", version: "0.1.0" });

server.registerTool(
  "nmb_status",
  {
    description: "Health of the local preview site: status per key route, owner of port 8080 (flags bun), stray dev servers 8081-8130, ngrok tunnels, helper processes, free memory, dev server log tail. Read only.",
    inputSchema: { quick: z.boolean().optional().describe("Skip the slow routes /create, /themes, /sample-book"), json: z.boolean().optional().describe("Return JSON instead of text") },
  },
  async ({ quick, json }) => text(await node("status.mjs", [...(quick ? ["--quick"] : []), ...(json ? ["--json"] : [])])),
);

server.registerTool(
  "nmb_routes",
  {
    description: "Every user-facing route with who can open it, needed data, preview-mode notes, key elements to expect and known load times. Pass path to get one route.",
    inputSchema: { path: z.string().optional().describe("For example /pricing or /product/$slug") },
  },
  async ({ path: p }) => {
    const data = JSON.parse(readFileSync(path.join(audit, "routes.json"), "utf8"));
    if (!p) return text(data);
    const hit = data.routes.filter((r) => r.path === p || r.path.replace(/\$\w+/, "x") === p || p.startsWith(r.path.split("$")[0]) && r.path.includes("$"));
    return hit.length ? text(hit) : fail(`No route ${p}. Known: ${data.routes.map((r) => r.path).join(", ")}`);
  },
);

server.registerTool(
  "nmb_audit_snippet",
  { description: "The read-only page audit script. Paste it into the browser javascript tool. It returns a short JSON summary and keeps the details in window.__nmbAuditLast.", inputSchema: {} },
  async () => text(readFileSync(path.join(audit, "audit-snippet.js"), "utf8")),
);

server.registerTool(
  "nmb_preview_data",
  {
    description: "Create or remove test data on the preview site through the shop API (localhost only). seed-prices makes prices appear everywhere, clean-all removes prices, AUDIT* coupons and gift cards. After clean-all also clear IndexedDB nmb-settings in the browser.",
    inputSchema: {
      command: z.enum(["seed-prices", "seed-coupon", "seed-gift-card", "show", "clean-all"]),
      code: z.string().regex(/^AUDIT[A-Z0-9]*$/i).optional().describe("Coupon or gift card code, must start with AUDIT"),
      amountCents: z.number().int().positive().optional().describe("Gift card amount in cents"),
      everything: z.boolean().optional().describe("clean-all only: also remove coupons and gift cards that do not start with AUDIT. Ask the owner first."),
    },
  },
  async ({ command, code, amountCents, everything }) => {
    const args = [command];
    if (command === "seed-coupon" && code) args.push(code);
    if (command === "seed-gift-card") { args.push(String(amountCents ?? 5000)); if (code) args.push(code); }
    if (command === "clean-all" && everything) args.push("--everything");
    return text(await node("preview-data.mjs", args, 120_000));
  },
);

const CHECKLIST = `Evidence checklist for a new feature
1. README.md in the folder: what changed, which routes, who can see it, what data it needs.
2. Audit summary (window.__nmbRun) for each touched route, light and dark, desktop 1280 and phone 390 (iframe harness).
3. Screenshots at scale 0.5 to 0.6, save_to_disk only for the key shots. Name them route-state-theme-width.
4. Keyboard walk: Tab order, visible focus, Escape closes dialogs.
5. Empty, loading and error states, and the state with test data (preview-data.mjs seed-prices).
6. Console errors since load (read_console_messages) and slow resources (performance recipe).
7. Clean up: clean-all, clear IndexedDB nmb-settings, put the scratch book away, close your tab.
8. List what you could not check and why.`;

server.registerTool(
  "nmb_feature_folder",
  {
    description: "Path and evidence checklist for docs/features/<name>. Does not create anything; it says whether the folder exists.",
    inputSchema: { name: z.string().regex(/^[a-z0-9][a-z0-9-]{1,60}$/).describe("kebab-case feature name") },
  },
  async ({ name }) => {
    const dir = path.join(repo, "docs", "features", name);
    return text({ path: dir, exists: existsSync(dir), suggestedFiles: ["README.md", "evidence/audit-<route>-<theme>-<width>.json", "evidence/<route>-<state>.jpg"], checklist: CHECKLIST });
  },
);

await server.connect(new StdioServerTransport());
