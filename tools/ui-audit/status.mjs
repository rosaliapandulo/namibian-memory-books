#!/usr/bin/env node
/**
 * Health check for the local preview site. Read only: it never starts or stops anything.
 *
 *   node tools/ui-audit/status.mjs            readable report
 *   node tools/ui-audit/status.mjs --json     the same as JSON
 *   node tools/ui-audit/status.mjs --quick    skip the slow routes (/create, /themes, /sample-book)
 *
 * Prints: status per key route (with a short error summary), who owns port 8080 and its command line (flags bun),
 * stray dev servers on 8081 to 8130, the ngrok tunnel list (http://127.0.0.1:4040/api/tunnels),
 * helper process counts, free memory, and the last lines of the dev server log (NMB_DEV_LOG or a known path).
 * Windows is fully supported; elsewhere the process part falls back to "unknown".
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const BASE = "http://localhost:8080";
const asJson = process.argv.includes("--json");
const quick = process.argv.includes("--quick");

const FAST = ["/", "/shop", "/product/travel-photo-book", "/occasions", "/pricing", "/cart", "/books", "/orders", "/admin", "/api/shop/prices"];
const SLOW = ["/create", "/themes", "/sample-book"];

async function probe(route) {
  const t = Date.now();
  try {
    const res = await fetch(BASE + route, { signal: AbortSignal.timeout(SLOW.includes(route) ? 90_000 : 30_000) });
    const text = await res.text();
    const ms = Date.now() - t;
    let note = "";
    if (res.status >= 400) {
      const m = text.match(/<title>([^<]*)/i) || text.match(/"(?:error|message)"\s*:\s*"([^"]{0,160})/);
      const missing = text.match(/(Failed to resolve import "[^"]+"|Cannot find module '[^']+'|does not exist)/);
      note = (missing?.[1] || m?.[1] || text.slice(0, 160)).replace(/\s+/g, " ").trim();
    }
    return { route, status: res.status, ms, bytes: text.length, note };
  } catch (e) {
    return { route, status: 0, ms: Date.now() - t, bytes: 0, note: String(e.cause?.code || e.message) };
  }
}

function ps(script) {
  try {
    const out = execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { encoding: "utf8", timeout: 30_000 });
    return out.trim() ? JSON.parse(out) : null;
  } catch { return null; }
}

function processInfo() {
  if (process.platform !== "win32") return null;
  return ps(`
    $ErrorActionPreference='SilentlyContinue'
    $listen = Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -ge 8080 -and $_.LocalPort -le 8130 } |
      Sort-Object LocalPort -Unique | ForEach-Object {
        $p = Get-CimInstance Win32_Process -Filter "ProcessId=$($_.OwningProcess)"
        [pscustomobject]@{ port=$_.LocalPort; pid=$_.OwningProcess; name=$p.Name; cmd=$p.CommandLine }
      }
    $all = Get-Process | Group-Object ProcessName | ForEach-Object { [pscustomobject]@{ name=$_.Name; count=$_.Count } }
    [pscustomobject]@{ listen=@($listen); procs=@($all) } | ConvertTo-Json -Depth 4 -Compress
  `);
}

async function tunnels() {
  try {
    const res = await fetch("http://127.0.0.1:4040/api/tunnels", { signal: AbortSignal.timeout(4000) });
    const j = await res.json();
    return (j.tunnels || []).map((t) => ({ url: t.public_url, target: t.config?.addr }));
  } catch { return null; }
}

function logTail() {
  const candidates = [
    process.env.NMB_DEV_LOG,
    path.join(root, "dev-server.log"),
    path.join(root, ".data", "dev-server.log"),
    path.join(os.tmpdir(), "nmb-dev.log"),
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) return { file: null, lines: [], tried: candidates };
  const text = readFileSync(found, "utf8");
  return { file: found, modified: statSync(found).mtime.toISOString(), lines: text.split(/\r?\n/).filter(Boolean).slice(-15) };
}

const routes = await Promise.all([...FAST, ...(quick ? [] : SLOW)].map(probe));
const info = processInfo();
const listen = info?.listen ?? [];
const on8080 = listen.find((l) => l.port === 8080) ?? null;
const strays = listen.filter((l) => l.port !== 8080);
const count = (re) => (info?.procs ?? []).filter((p) => re.test(p.name)).reduce((n, p) => n + p.count, 0);
const report = {
  site: routes,
  port8080: on8080 ? { ...on8080, usesBun: /bun/i.test(`${on8080.name} ${on8080.cmd}`) } : null,
  strayDevServers: strays,
  ngrok: { api: await tunnels(), processes: count(/^ngrok/i) },
  processes: info ? { node: count(/^node$/i), bun: count(/^bun/i), helpers: count(/helper/i), ngrok: count(/^ngrok/i) } : "unknown (not Windows)",
  memory: { freeMB: Math.round(os.freemem() / 1048576), totalMB: Math.round(os.totalmem() / 1048576) },
  log: logTail(),
};

if (asJson) { console.log(JSON.stringify(report, null, 2)); process.exit(0); }

console.log("SITE (" + BASE + ")");
for (const r of routes) console.log(`  ${String(r.status || "ERR").padEnd(4)} ${r.route.padEnd(30)} ${String(r.ms).padStart(6)} ms  ${r.bytes} bytes${r.note ? "  <- " + r.note : ""}`);
const bad = routes.filter((r) => r.status === 0 || r.status >= 500);
if (bad.length === routes.length) console.log("  ALL routes failing: a route may import a missing module, or the server is down. See KNOWN PITFALLS in RECIPES.md.");
console.log("\nPORT 8080");
if (!info) console.log("  process details unavailable");
else if (!on8080) console.log("  nothing is listening on 8080");
else console.log(`  pid ${on8080.pid} ${on8080.name}${report.port8080.usesBun ? "   WARNING: this is bun. The site must run on plain node." : ""}\n  ${on8080.cmd}`);
console.log("\nSTRAY DEV SERVERS (8081-8130)");
console.log(strays.length ? strays.map((s) => `  port ${s.port} pid ${s.pid} ${s.name} ${s.cmd ?? ""}`).join("\n") : "  none");
console.log("\nNGROK");
console.log(report.ngrok.api === null ? `  tunnel API (127.0.0.1:4040) not answering. ngrok processes: ${report.ngrok.processes}` : report.ngrok.api.length ? report.ngrok.api.map((t) => `  ${t.url} -> ${t.target}`).join("\n") : "  agent running but no tunnels");
console.log("\nPROCESSES");
console.log(typeof report.processes === "string" ? "  " + report.processes : `  node ${report.processes.node}, bun ${report.processes.bun}, helpers ${report.processes.helpers}, ngrok ${report.processes.ngrok}`);
console.log(`\nMEMORY\n  free ${report.memory.freeMB} MB of ${report.memory.totalMB} MB${report.memory.freeMB < 1500 ? "   LOW: heavy pages (/create, /themes) may freeze the browser" : ""}`);
console.log("\nDEV SERVER LOG");
console.log(report.log.file ? `  ${report.log.file} (modified ${report.log.modified})\n` + report.log.lines.map((l) => "  " + l).join("\n") : "  no log file found. Set NMB_DEV_LOG to the file the server writes to. Tried: " + report.log.tried.join(", "));
