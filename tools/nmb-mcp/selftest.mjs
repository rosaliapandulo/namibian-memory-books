// Starts server.mjs over stdio, lists the tools and calls the cheap ones. Exit code 1 on any failure.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const client = new Client({ name: "selftest", version: "0.0.1" });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [path.join(here, "server.mjs")] }));
const tools = (await client.listTools()).tools.map((t) => t.name);
console.log("tools:", tools.join(", "));
const must = ["nmb_status", "nmb_routes", "nmb_audit_snippet", "nmb_preview_data", "nmb_feature_folder"];
const missing = must.filter((m) => !tools.includes(m));
if (missing.length) { console.error("missing", missing); process.exit(1); }
const routes = await client.callTool({ name: "nmb_routes", arguments: { path: "/pricing" } });
console.log("nmb_routes /pricing:", routes.content[0].text.slice(0, 120).replace(/\s+/g, " "));
const snip = await client.callTool({ name: "nmb_audit_snippet", arguments: {} });
console.log("snippet chars:", snip.content[0].text.length);
const feat = await client.callTool({ name: "nmb_feature_folder", arguments: { name: "example-feature" } });
console.log("feature folder:", JSON.parse(feat.content[0].text).path);
if (process.argv.includes("--live")) {
  const st = await client.callTool({ name: "nmb_status", arguments: { quick: true } });
  console.log(st.content[0].text.split("\n").slice(0, 6).join("\n"));
  const show = await client.callTool({ name: "nmb_preview_data", arguments: { command: "show" } });
  console.log(show.content[0].text);
}
await client.close();
console.log("selftest ok");
