#!/usr/bin/env node
// Builds the Obsidian vault in vault/ from the repository. No dependencies, Node 20 or newer.
//
//   node tools/vault/build-vault.mjs                regenerate vault/ and check the links
//   node tools/vault/build-vault.mjs --check        only check the existing vault (broken links, secrets, banned words)
//   node tools/vault/build-vault.mjs --out <dir>    write somewhere else (the test uses a temp folder)
//   node tools/vault/build-vault.mjs --root <dir>   scan another checkout
//
// Rules: every note this script writes has the frontmatter key `generated: true`. Regeneration deletes exactly those
// notes and writes them again. Notes without that key (the hand-written hubs, README.md, .obsidian/) are never touched.
// Nothing outside the output folder is written, and .env files are never read.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const opt = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(opt("--root", path.join(HERE, "..", "..")));
const OUT = path.resolve(opt("--out", path.join(ROOT, "vault")));
const TODAY = new Date().toISOString().slice(0, 10);

// ---------- text safety ----------

// The repository rule: no AI tool names in repo text. Source text that contains one is skipped, never copied.
const BANNED = /\b(claude|anthropic|chatgpt|openai|gpt-?\d[\w.-]*|gemini|copilot|codex|midjourney|perplexity|mistral|llama|bard)\b/i;
const SECRET_PATTERNS = [
  /eyJ[A-Za-z0-9_-]{20,}/, /\bsk-[A-Za-z0-9_-]{20,}/, /\bghp_[A-Za-z0-9]{20,}/, /\bxox[baprs]-[A-Za-z0-9-]{10,}/,
  /\bAKIA[0-9A-Z]{16}\b/, /\bre_[A-Za-z0-9]{20,}/, /-----BEGIN [A-Z ]*PRIVATE KEY/,
  /\b(api[_-]?key|secret|password|auth[_-]?token|access[_-]?token)\b\s*[:=]\s*["'][^"'\s]{12,}["']/i,
  /\b[A-Za-z0-9]{2}_[A-Za-z0-9]{30,}\b/,
];
const isSecret = (s) => SECRET_PATTERNS.some((re) => re.test(s));

/** One clean line of source text: no dashes that break the house style, no banned words, no secrets, no wiki-link or table syntax. */
const clean = (t, max = 220) => {
  if (!t) return "";
  let s = String(t).replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
  if (!s || BANNED.test(s) || isSecret(s)) return "";
  s = s.replace(/\[\[/g, "[ [").replace(/\]\]/g, "] ]").replace(/\|/g, "/").replace(/</g, "&lt;");
  if (s.length > max) s = s.slice(0, max - 3).replace(/\s+\S*$/, "") + "...";
  return s;
};
/** For table rows copied from a doc: replace a banned word instead of dropping the row. */
const redact = (t) => String(t).replace(/[–—]/g, "-").replace(new RegExp(BANNED.source, "gi"), "an AI tool");
const firstSentence = (s, max = 200) => {
  const t = clean(s, 1000);
  const m = t.match(/^(.+?[.!?])(\s|$)/);
  const out = m && m[1] ? m[1] : t;
  return out.length > max ? clean(out, max) : out;
};

// ---------- scanning ----------

const SKIP_DIRS = new Set(["node_modules", ".git", ".output", ".wrangler", ".tanstack", ".nitro", ".vinxi", "dist", ".data", ".claude", "vault"]);
const toPosix = (p) => p.split(path.sep).join("/");
function walk(relDir, accept) {
  const out = [];
  const abs = path.join(ROOT, relDir);
  if (!fs.existsSync(abs)) return out;
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const rel = relDir ? `${relDir}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(rel, accept));
    else if (!accept || accept(rel)) out.push(rel);
  }
  return out.sort();
}
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
const read = (rel) => {
  try { return fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/^﻿/, ""); } catch { return ""; }
};
const sizeOf = (rel) => { try { return fs.statSync(path.join(ROOT, rel)).size; } catch { return 0; } };

const CODE = /\.(tsx?|mjs|cjs|js|mts)$/;
const isTest = (rel) => /\.(test|spec)\.(tsx?|mjs|js)$/.test(rel);

const srcFiles = walk("src", (r) => CODE.test(r) || r.endsWith(".css")).filter((r) => !r.endsWith("routeTree.gen.ts"));
const docFiles = walk("docs", (r) => r.endsWith(".md"));
const toolFiles = walk("tools", (r) => sizeOf(r) < 400000);
const cloudflareFiles = walk("cloudflare");
const rootDocs = ["README.md", "roadmap.md", "AGENTS.md"].filter(exists);
const fileSet = new Set([...srcFiles, ...toolFiles, ...walk("src").filter((r) => !CODE.test(r))]);

// ---------- id and note registry ----------

const usedIds = new Set();
const uniqId = (base) => {
  let id = base.replace(/[\\/:*?"<>|#^\[\]]/g, " ").replace(/\s+/g, " ").trim();
  const root = id;
  let n = 2;
  while (usedIds.has(id.toLowerCase())) id = `${root} ${n++}`;
  usedIds.add(id.toLowerCase());
  return id;
};
const slug = (p) =>
  p.replace(/\.(tsx?|mjs|cjs|js|mts|css|md|json|sql)$/, "").replace(/\.(test|spec)$/, "")
    .split("/").join(" ").replace(/[.$_]+/g, " ").replace(/\s+/g, " ").trim();

const notes = [];
const idOf = new Map(); // repo-relative file -> note id
const fixed = {};
for (const name of ["Generated index", "Routes index", "Components index", "Lib index", "API routes", "Server modules", "Data model", "Tests map", "Docs index", "Features", "Tools index", "Config files", "Public folder", "Vault stats"]) fixed[name] = uniqId(name);
const addNote = (id, dir, meta, body) => notes.push({ id, dir, meta, body });

// ---------- source parsing ----------

const stripComment = (s) => s.replace(/^\s*(\/\*\*?|\*\/|\*|\/\/+|#)\s?/, "").replace(/\*\/\s*$/, "").trim();

/** The comment block at the top of a file (before any code), as one string. */
function leadingComment(src) {
  const lines = src.split("\n");
  let i = 0;
  while (i < lines.length && (lines[i].trim() === "" || /^#!/.test(lines[i]) || /^["']use (client|server)["'];?$/.test(lines[i].trim()))) i++;
  const out = [];
  if (lines[i] && /^\s*\/\*/.test(lines[i])) {
    for (; i < lines.length; i++) {
      out.push(stripComment(lines[i]));
      if (/\*\//.test(lines[i])) break;
    }
  } else {
    for (; i < lines.length && /^\s*\/\//.test(lines[i]); i++) out.push(stripComment(lines[i]));
  }
  return out.filter(Boolean).filter((l) => !/^(@|eslint|prettier|<!--)/.test(l)).join(" ");
}

/** The comment directly above line idx (a /** block or // lines). */
function commentAbove(lines, idx) {
  let j = idx - 1;
  if (j < 0) return "";
  const parts = [];
  if (/\*\/\s*$/.test(lines[j])) {
    for (; j >= 0; j--) {
      parts.unshift(stripComment(lines[j]));
      if (/\/\*/.test(lines[j])) break;
    }
  } else {
    for (; j >= 0 && /^\s*\/\//.test(lines[j]); j--) parts.unshift(stripComment(lines[j]));
  }
  return parts.filter(Boolean).join(" ");
}

function parseExports(src) {
  const lines = src.split("\n");
  const out = [];
  const re = /^export\s+(default\s+)?(?:declare\s+)?(async\s+)?(function\*?|const|let|class|type|interface|enum|abstract class)\s+([A-Za-z0-9_$]+)/;
  lines.forEach((line, i) => {
    const m = line.match(re);
    if (m) {
      out.push({ name: m[4], kind: m[3].replace("abstract ", ""), purpose: firstSentence(commentAbove(lines, i)), isDefault: !!m[1] });
      return;
    }
    const d = line.match(/^export default\s+([A-Za-z0-9_$]+)\s*;?$/);
    if (d) { out.push({ name: d[1], kind: "default", purpose: firstSentence(commentAbove(lines, i)), isDefault: true }); return; }
    const b = line.match(/^export\s*(type\s*)?\{([^}]+)\}(\s*from\s*["']([^"']+)["'])?/);
    if (b) for (const part of b[2].split(",")) {
      const nm = part.trim().split(/\s+as\s+/).pop();
      if (nm) out.push({ name: nm, kind: b[4] ? "re-export" : "export", purpose: "", isDefault: false });
    }
  });
  return out;
}

function parseImportSpecs(src) {
  const specs = new Set();
  const res = [
    /(?:import|export)\s+(?:type\s+)?(?:[^'";]*?\s+from\s+)?["']([^"']+)["']/g,
    /import\(\s*["']([^"']+)["']\s*\)/g,
    /vi\.(?:mock|doMock|importActual|importMock)\(\s*["']([^"']+)["']/g,
  ];
  for (const re of res) for (const m of src.matchAll(re)) specs.add(m[1]);
  return [...specs];
}

function resolveSpec(spec, fromRel) {
  let base;
  if (spec.startsWith("@/")) base = `src/${spec.slice(2)}`;
  else if (spec.startsWith(".")) base = toPosix(path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), spec)));
  else return null;
  for (const c of [base, `${base}.ts`, `${base}.tsx`, `${base}.mjs`, `${base}.js`, `${base}/index.ts`, `${base}/index.tsx`]) if (fileSet.has(c)) return c;
  return null;
}
const pkgName = (spec) => (spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);

function parsePropsSummary(src) {
  const m = src.match(/(?:type|interface)\s+(\w*Props)\b[^{=;]*=?\s*\{/);
  if (!m || m.index === undefined) return null;
  let depth = 1, i = m.index + m[0].length, top = "";
  for (; i < src.length && depth > 0 && i < m.index + 4000; i++) {
    const c = src[i];
    if (c === "{") depth++;
    else if (c === "}") depth--;
    if (depth === 1 && c !== "}") top += c;
  }
  const names = [...top.matchAll(/(?:^|[;,\n])\s*(?:readonly\s+)?([A-Za-z_]\w*)(\??)\s*:/g)].map((x) => x[1] + (x[2] || ""));
  if (!names.length || names.length > 24) return null;
  return { type: m[1], names };
}

// Parse every code file once.
const info = new Map();
for (const rel of [...srcFiles, ...toolFiles.filter((r) => CODE.test(r))]) {
  const src = read(rel);
  const lines = src.split("\n");
  const specs = parseImportSpecs(src);
  const imports = [...new Set(specs.map((s) => resolveSpec(s, rel)).filter(Boolean))].filter((r) => r !== rel);
  const pkgs = [...new Set(specs.filter((s) => !s.startsWith(".") && !s.startsWith("@/") && !s.startsWith("node:")).map(pkgName))];
  const nodeMods = [...new Set(specs.filter((s) => s.startsWith("node:")))];
  info.set(rel, {
    src, lines: lines.length, lead: firstSentence(leadingComment(src)),
    exports: CODE.test(rel) ? parseExports(src) : [], imports, pkgs, nodeMods,
    blurb: "",
    managed: /auto-?generated|automatically generated/i.test(lines.slice(0, 6).join("\n")),
  });
}
for (const f of info.values()) f.blurb = f.lead || (f.exports.length ? "Exports " + f.exports.slice(0, 4).map((e) => e.name).join(", ") + (f.exports.length > 4 ? ", ..." : "") : "");
const importedBy = new Map();
for (const [rel, f] of info) for (const dep of f.imports) {
  if (!importedBy.has(dep)) importedBy.set(dep, new Set());
  importedBy.get(dep).add(rel);
}

// ---------- classification and ids ----------

const kindOf = (rel) => {
  if (rel.startsWith("src/routes/api/")) return isTest(rel) ? "test" : "api";
  if (rel.startsWith("src/routes/")) return isTest(rel) ? "test" : "route";
  if (rel.startsWith("src/components/ui/")) return isTest(rel) ? "test" : "ui";
  if (rel.startsWith("src/components/")) return isTest(rel) ? "test" : "component";
  if (rel.startsWith("src/lib/")) return isTest(rel) ? "test" : "lib";
  if (rel.startsWith("src/test/")) return "testsupport";
  if (rel.startsWith("src/")) return isTest(rel) ? "test" : "src";
  if (rel.startsWith("tools/")) return "tool";
  return "other";
};

const kindList = { route: [], api: [], component: [], ui: [], lib: [], test: [], src: [], tool: [], testsupport: [] };
for (const rel of [...srcFiles, ...toolFiles]) {
  const k = kindOf(rel);
  if (kindList[k]) kindList[k].push(rel);
}

const prefixOf = { route: "Route", api: "API", component: "Component", lib: "Lib", test: "Test", src: "Src", tool: "Tool", testsupport: "Test support" };
const stripBase = { route: "src/routes/", api: "src/routes/api/", component: "src/components/", lib: "src/lib/", test: "src/", src: "src/", tool: "tools/", testsupport: "src/test/" };
for (const k of Object.keys(prefixOf)) {
  for (const rel of kindList[k]) {
    if (k === "tool" && !CODE.test(rel) && !rel.endsWith(".md")) { /* data files still get a note */ }
    idOf.set(rel, uniqId(`${prefixOf[k]} ${slug(rel.slice(stripBase[k].length)) || "root"}`));
  }
}
const uiFolderId = "Components ui";
usedIds.add(uiFolderId.toLowerCase());
const folderIdOf = (rel) => {
  const m = rel.match(/^src\/components\/([^/]+)\//);
  if (m) return `Components ${m[1]}`;
  const l = rel.match(/^src\/lib\/([^/]+)\//);
  if (l) return `Lib folder ${l[1]}`;
  return null;
};
const compDirs = [...new Set(srcFiles.filter((r) => r.startsWith("src/components/")).map((r) => r.split("/")[2]))].filter((d) => srcFiles.some((r) => r.startsWith(`src/components/${d}/`)));
const libDirs = [...new Set(srcFiles.filter((r) => /^src\/lib\/[^/]+\//.test(r)).map((r) => r.split("/")[2]))];
for (const d of compDirs) if (d !== "ui") usedIds.add(`components ${d}`.toLowerCase());
for (const d of libDirs) usedIds.add(`lib folder ${d}`.toLowerCase());

const docId = new Map();
for (const rel of [...rootDocs, ...docFiles]) docId.set(rel, uniqId(`Doc ${slug(rel.replace(/^docs\//, "")) || rel}`));

/** A wiki link to the note for a file, or the plain path when it has no note. */
const link = (rel) => {
  if (idOf.has(rel)) return `[[${idOf.get(rel)}]]`;
  if (rel.startsWith("src/components/ui/")) return `[[${uiFolderId}]]`;
  if (docId.has(rel)) return `[[${docId.get(rel)}]]`;
  return `\`${rel}\``;
};
const uniqLinks = (rels) => [...new Set(rels.map(link))];
const bullets = (items, max = 40) => {
  if (!items.length) return "- none\n";
  const shown = items.slice(0, max).map((x) => `- ${x}`).join("\n");
  return shown + (items.length > max ? `\n- ...and ${items.length - max} more` : "") + "\n";
};

// ---------- tests: map from test to subject ----------

const SUBJECT_SKIP = (r) => r.startsWith("src/components/ui/") || r.startsWith("src/test/") || isTest(r);
const subjectsOf = new Map();
for (const t of kindList.test) {
  const f = info.get(t);
  const stem = t.replace(/\.(test|spec)\.(tsx?|mjs|js)$/, "");
  const same = ["ts", "tsx", "mjs", "js"].map((e) => `${stem}.${e}`).filter((c) => fileSet.has(c));
  let subj = same.length ? same : f.imports.filter((r) => !SUBJECT_SKIP(r) && !r.endsWith(".css"));
  if (!subj.length) subj = f.imports.filter((r) => !isTest(r) && !r.startsWith("src/test/"));
  subjectsOf.set(t, subj.slice(0, 6));
}
const testsOf = new Map();
for (const [t, subs] of subjectsOf) for (const s of subs) {
  if (!testsOf.has(s)) testsOf.set(s, []);
  testsOf.get(s).push(t);
}
const testTitles = (src) => [...src.matchAll(/\b(?:describe|it|test)(?:\.\w+)?\(\s*(["'`])((?:\\.|(?!\1).)+)\1/g)].map((m) => m[2]);
const countCases = (src) => [...src.matchAll(/\b(?:it|test)(?:\.\w+)?\(\s*["'`]/g)].length;

// ---------- shared sections ----------

const pkgLine = (f) => {
  const all = [...f.pkgs, ...f.nodeMods].map((p) => `\`${p}\``);
  return all.length ? `Packages: ${all.slice(0, 14).join(", ")}${all.length > 14 ? ", ..." : ""}\n` : "";
};
function importSections(rel, f) {
  const comps = f.imports.filter((r) => kindOf(r) === "component" || kindOf(r) === "ui");
  const libs = f.imports.filter((r) => kindOf(r) === "lib");
  const other = f.imports.filter((r) => !["component", "ui", "lib"].includes(kindOf(r)));
  let s = "## Imports\n\n";
  s += `### Components\n${bullets(uniqLinks(comps), 30)}\n### Lib modules\n${bullets(uniqLinks(libs), 30)}\n`;
  if (other.length) s += `\n### Other files\n${bullets(uniqLinks(other), 20)}\n`;
  s += `\n${pkgLine(f)}`;
  return s;
}
function importedBySection(rel) {
  const all = [...(importedBy.get(rel) || [])];
  const real = all.filter((r) => !isTest(r));
  const routes = real.filter((r) => ["route", "api"].includes(kindOf(r)));
  const rest = real.filter((r) => !["route", "api"].includes(kindOf(r)));
  return `## Imported by\n\n### Routes\n${bullets(uniqLinks(routes), 30)}\n### Other modules\n${bullets(uniqLinks(rest), 40)}\n`;
}
function testsSection(rel) {
  const t = testsOf.get(rel) || [];
  return `## Tests\n\n${t.length ? bullets(uniqLinks(t), 20) : "- none mapped (no test file named after it or importing it)\n"}\n`;
}
function exportsSection(f, max = 60) {
  if (!f.exports.length) return "## Exports\n\n- none\n\n";
  const rows = f.exports.slice(0, max).map((e) => `| \`${e.name}\` | ${e.kind} | ${e.purpose || ""} |`);
  return `## Exports\n\n| Name | Kind | Purpose |\n| --- | --- | --- |\n${rows.join("\n")}\n${f.exports.length > max ? `\n...and ${f.exports.length - max} more.\n` : ""}\n`;
}
const statusOf = (f) => (f.managed ? "managed" : "generated");

// ---------- routes and API routes ----------

const routePath = (rel, src) => {
  const m = src.match(/createFileRoute\(\s*["']([^"']+)["']/);
  if (m) return m[1].replace(/\$(\w+)/g, ":$1").replace(/(.)\/$/, "$1");
  if (/createRootRoute/.test(src)) return "(root layout)";
  return "/" + rel.replace(/^src\/routes\//, "").replace(/\.tsx?$/, "").replace(/\.index$/, "").replace(/\./g, "/").replace(/\$(\w+)/g, ":$1");
};
const featureDirs = new Set(docFiles.filter((r) => r.startsWith("docs/features/")).map((r) => r.split("/")[2]));
const srcFeatureDirs = new Set(srcFiles.filter((r) => r.startsWith("src/features/")).map((r) => r.split("/")[2]));
function featureFolders(rel) {
  const name = path.posix.basename(rel).replace(/\.(test|spec)?\.?tsx?$/, "").split(".")[0].toLowerCase();
  const out = [];
  if (featureDirs.has(name)) {
    const docs = docFiles.filter((r) => r.startsWith(`docs/features/${name}/`));
    out.push(`\`docs/features/${name}/\`: ${uniqLinks(docs).join(", ")}`);
  }
  if (srcFeatureDirs.has(name)) out.push(`\`src/features/${name}/\``);
  if (compDirs.includes(name)) out.push(`[[${name === "ui" ? uiFolderId : `Components ${name}`}]]`);
  return out;
}

const routeRows = [];
const apiRows = [];
for (const rel of [...kindList.route, ...kindList.api]) {
  const f = info.get(rel);
  const id = idOf.get(rel);
  const isApi = kindOf(rel) === "api";
  const urlPath = routePath(rel, f.src);
  const head = f.src.match(/title:\s*["'`]([^"'`]+)["'`]/);
  const purpose = f.lead || clean(head ? `Page titled "${head[1]}".` : "") || (isApi ? "Thin route file: it hands the request to the handler module named below." : "No comment in the source yet.");
  let body = `# ${isApi ? "API route" : "Route"} ${urlPath}\n\n`;
  body += `- File: \`${rel}\`\n- URL path: \`${urlPath}\`\n- Size: ${f.lines} lines\n`;
  if (isApi) {
    const methods = [...new Set([...f.src.matchAll(/\b(GET|POST|PUT|PATCH|DELETE)\s*:/g)].map((m) => m[1]))];
    const handlers = [...new Set([...f.src.matchAll(/\b(handle[A-Z]\w*)/g)].map((m) => m[1]))];
    const stores = f.imports.filter((r) => /store\.server|runtime\.server/.test(r));
    body += `- Methods: ${methods.map((m) => `\`${m}\``).join(", ") || "unknown"}\n`;
    body += `- Handlers: ${handlers.map((h) => `\`${h}\``).join(", ") || "none named"}\n`;
    body += `- Store and runtime: ${uniqLinks(stores).join(", ") || "none"}\n`;
    apiRows.push({ id, urlPath, methods, handlers, stores, rel });
  } else {
    routeRows.push({ id, urlPath, rel, purpose, tests: (testsOf.get(rel) || []).length });
  }
  body += `\n**Purpose.** ${purpose}\n\n`;
  const ff = featureFolders(rel);
  body += `## Feature folder\n\n${ff.length ? bullets(ff) : "- none yet (see [[Features]])\n"}\n`;
  body += importSections(rel, f) + "\n" + testsSection(rel);
  body += `\nBack to ${isApi ? "[[API routes]]" : "[[Routes index]]"} and [[02 Routes map]].\n`;
  addNote(id, isApi ? "api" : "routes", {
    type: isApi ? "api-route" : "route", area: isApi ? "api" : "routes", status: statusOf(f),
    tags: [isApi ? "area/api" : "area/routes", isApi ? "api-route" : "route"], path: rel, updated: TODAY,
  }, body);
}

// ---------- components ----------

const compByDir = new Map();
for (const rel of kindList.component) {
  const f = info.get(rel);
  const dir = rel.split("/")[2];
  if (!compByDir.has(dir)) compByDir.set(dir, []);
  compByDir.get(dir).push(rel);
  const props = parsePropsSummary(f.src);
  let body = `# ${path.posix.basename(rel)}\n\n- File: \`${rel}\`\n- Folder: [[Components ${dir}]]\n- Size: ${f.lines} lines\n\n`;
  body += `**Purpose.** ${f.lead || "No file comment yet (see the exports below)."}\n\n`;
  if (props) body += `**Props** (\`${props.type}\`): ${props.names.map((n) => `\`${n}\``).join(", ")}\n\n`;
  body += exportsSection(f, 20) + importSections(rel, f) + "\n" + importedBySection(rel) + "\n" + testsSection(rel);
  body += `\nBack to [[Components ${dir}]] and [[Components index]].\n`;
  addNote(idOf.get(rel), "components", {
    type: "component", area: "components", status: statusOf(f), tags: ["area/components", "component", `folder/${dir}`], path: rel, updated: TODAY,
  }, body);
}
const DIR_BLURB = { admin: "Admin dashboard panels and shell.", book: "The book studio: editor, renderer, clip art, flip book and print sheets.", site: "Storefront and site chrome: header, footer, lists, legal pages, samples.", ui: "Shadcn-style UI primitives (buttons, dialogs, inputs). Plain building blocks with no business rules." };
const allCompDirs = [...compByDir.keys(), ...(kindList.ui.length ? ["ui"] : [])].sort();
for (const dir of allCompDirs) {
  const files = dir === "ui" ? kindList.ui.filter((r) => !isTest(r)) : compByDir.get(dir);
  const id = dir === "ui" ? uiFolderId : `Components ${dir}`;
  let body = `# Components: ${dir}\n\n${DIR_BLURB[dir] || ""}\n\n- Folder: \`src/components/${dir}/\`\n- Files: ${files.length}\n\n`;
  const rows = files.map((rel) => {
    const f = info.get(rel);
    const names = f.exports.filter((e) => /^[A-Z]/.test(e.name)).map((e) => e.name).slice(0, 6).join(", ");
    const lead = dir === "ui" ? "" : f.blurb;
    return `| ${dir === "ui" ? `\`${path.posix.basename(rel)}\`` : link(rel)} | ${names ? names : ""} | ${lead} | ${(importedBy.get(rel) || new Set()).size} |`;
  });
  body += `| File | Main exports | Purpose | Used by |\n| --- | --- | --- | --- |\n${rows.join("\n")}\n\n`;
  const tests = kindList.test.filter((t) => t.startsWith(`src/components/${dir}/`));
  body += `## Tests\n\n${bullets(uniqLinks(tests), 40)}\nBack to [[Components index]].\n`;
  addNote(id, "components", { type: "component-folder", area: "components", status: "generated", tags: ["area/components", "folder"], path: `src/components/${dir}/`, updated: TODAY }, body);
}
{
  let body = "# Components index\n\nEvery folder under `src/components/`. Open a folder note for its components.\n\n| Folder | Files | About |\n| --- | --- | --- |\n";
  for (const dir of allCompDirs) body += `| [[${dir === "ui" ? uiFolderId : `Components ${dir}`}]] | ${dir === "ui" ? kindList.ui.filter((r) => !isTest(r)).length : compByDir.get(dir).length} | ${DIR_BLURB[dir] || ""} |\n`;
  body += "\n## Most used components\n\n";
  const used = kindList.component.map((r) => [r, (importedBy.get(r) || new Set()).size]).sort((a, b) => b[1] - a[1]).slice(0, 15);
  body += bullets(used.map(([r, n]) => `${link(r)} (${n} importers)`));
  body += "\nBack to [[Generated index]] and [[01 Architecture]].\n";
  addNote(fixed["Components index"], "", { type: "index", area: "components", status: "generated", tags: ["area/components", "index"], path: "src/components/", updated: TODAY }, body);
}

// ---------- lib ----------

const libByDir = new Map();
for (const rel of kindList.lib) {
  const f = info.get(rel);
  const dir = rel.split("/").length > 3 ? rel.split("/")[2] : "(root)";
  if (!libByDir.has(dir)) libByDir.set(dir, []);
  libByDir.get(dir).push(rel);
  const isServer = /\.server\.tsx?$/.test(rel);
  let body = `# ${path.posix.basename(rel)}\n\n- File: \`${rel}\`\n- Folder: ${dir === "(root)" ? "[[Lib index]]" : `[[Lib folder ${dir}]]`}\n- Size: ${f.lines} lines${isServer ? "\n- Runs on the server only (`.server.ts`), see [[Server modules]]" : ""}\n\n`;
  body += `**Purpose.** ${f.lead || "No file comment yet (see the exports below)."}\n\n`;
  body += exportsSection(f) + importSections(rel, f) + "\n" + importedBySection(rel) + "\n" + testsSection(rel);
  body += "\nBack to [[Lib index]].\n";
  addNote(idOf.get(rel), "lib", {
    type: isServer ? "server-module" : "lib", area: isServer ? "server" : "lib", status: statusOf(f),
    tags: [isServer ? "area/server" : "area/lib", isServer ? "server-module" : "lib", `folder/${dir.replace(/[()]/g, "")}`], path: rel, updated: TODAY,
  }, body);
}
const LIB_BLURB = {
  book: "Book studio model (StudioDesign), layouts, templates, renderer helpers, drafts, print spec.",
  shop: "Shop server: prices, coupons, gift cards (file store in dev, D1 on Cloudflare).",
  pricing: "Pure pricing logic, price store and the browser adapter to the shop server.",
  "phone-upload": "Phone upload relay: browser relay, server API and stores.",
  notifications: "Order emails: wording and the mailer.",
  admin: "Pure helpers for the admin panels.",
  payments: "Payment methods (manual EFT first).",
};
for (const dir of libDirs) {
  const files = libByDir.get(dir) || [];
  let body = `# Lib folder: ${dir}\n\n${LIB_BLURB[dir] || ""}\n\n- Folder: \`src/lib/${dir}/\`\n\n| Module | Purpose | Used by | Tests |\n| --- | --- | --- | --- |\n`;
  for (const rel of files) body += `| ${link(rel)} | ${info.get(rel).blurb} | ${[...(importedBy.get(rel) || [])].filter((r) => !isTest(r)).length} | ${(testsOf.get(rel) || []).length} |\n`;
  body += `\n## Tests in this folder\n\n${bullets(uniqLinks(kindList.test.filter((t) => t.startsWith(`src/lib/${dir}/`))), 60)}\nBack to [[Lib index]].\n`;
  addNote(`Lib folder ${dir}`, "lib", { type: "lib-folder", area: "lib", status: "generated", tags: ["area/lib", "folder"], path: `src/lib/${dir}/`, updated: TODAY }, body);
}
{
  let body = "# Lib index\n\nEvery module in `src/lib/`. Grouped by folder; root files first.\n\n";
  body += "## Folders\n\n" + bullets(libDirs.map((d) => `[[Lib folder ${d}]]: ${LIB_BLURB[d] || ""}`));
  body += "\n## Root modules\n\n| Module | Purpose | Used by |\n| --- | --- | --- |\n";
  for (const rel of libByDir.get("(root)") || []) body += `| ${link(rel)} | ${info.get(rel).blurb} | ${[...(importedBy.get(rel) || [])].filter((r) => !isTest(r)).length} |\n`;
  body += "\nBack to [[Generated index]] and [[01 Architecture]].\n";
  addNote(fixed["Lib index"], "", { type: "index", area: "lib", status: "generated", tags: ["area/lib", "index"], path: "src/lib/", updated: TODAY }, body);
}

// ---------- other src files, tools, test support ----------

for (const rel of [...kindList.src, ...kindList.testsupport]) {
  if (rel.endsWith(".css")) {
    const src = read(rel);
    const root = src.match(/:root\s*\{([^}]*)\}/);
    const tokens = root ? [...root[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], clean(m[2], 80)]).filter((t) => t[1]) : [];
    let body = `# ${path.posix.basename(rel)}\n\n- File: \`${rel}\`\n- Size: ${src.split("\n").length} lines\n\nGlobal styles and design tokens. See [[05 Design system]].\n\n`;
    body += `## Light tokens in the first :root block (${tokens.length})\n\n| Token | Value |\n| --- | --- |\n${tokens.slice(0, 90).map((t) => `| \`${t[0]}\` | \`${t[1]}\` |`).join("\n")}\n`;
    addNote(idOf.get(rel), "src", { type: "styles", area: "config", status: "generated", tags: ["area/config", "styles"], path: rel, updated: TODAY }, body);
    continue;
  }
  const f = info.get(rel);
  if (!f) continue;
  let body = `# ${path.posix.basename(rel)}\n\n- File: \`${rel}\`\n- Size: ${f.lines} lines${f.managed ? "\n- Marked as automatically generated. Do not edit by hand." : ""}\n\n`;
  body += `**Purpose.** ${f.lead || "No file comment yet (see the exports below)."}\n\n`;
  body += exportsSection(f, 30) + importSections(rel, f) + "\n" + importedBySection(rel) + "\n" + testsSection(rel) + "\nBack to [[Generated index]].\n";
  addNote(idOf.get(rel), "src", { type: "src", area: "src", status: statusOf(f), tags: ["area/src", "src"], path: rel, updated: TODAY }, body);
}
for (const rel of kindList.tool) {
  const f = info.get(rel);
  let body = `# ${path.posix.basename(rel)}\n\n- File: \`${rel}\`\n- Size: ${(sizeOf(rel) / 1024).toFixed(1)} KB\n\n`;
  if (f) {
    body += `**Purpose.** ${f.lead || "No comment at the top of the file yet."}\n\n` + exportsSection(f, 20) + `${pkgLine(f)}\n`;
  } else if (rel.endsWith(".md")) {
    const text = read(rel);
    body += `**Summary.** ${summaryOf(text) || "No summary."}\n\n${headingsOf(text, 20)}`;
  }
  body += "\nBack to [[Tools index]].\n";
  addNote(idOf.get(rel), "tools", { type: "tool", area: "tools", status: "generated", tags: ["area/tools", "tool"], path: rel, updated: TODAY }, body);
}
{
  let body = "# Tools index\n\nScripts and helpers in `tools/` (outside `src/`, run from the repo root).\n\n";
  if (!toolFiles.length) body += "`tools/` does not exist yet. It will appear here on the next regeneration.\n";
  else {
    body += "| File | Purpose |\n| --- | --- |\n";
    for (const rel of toolFiles) body += `| ${link(rel)} | ${info.get(rel)?.blurb || (rel.endsWith(".md") ? summaryOf(read(rel)) : "") || ""} |\n`;
  }
  body += "\nSee [[07 Runbooks]] for how to run them. Back to [[Generated index]].\n";
  addNote(fixed["Tools index"], "", { type: "index", area: "tools", status: "generated", tags: ["area/tools", "index"], path: "tools/", updated: TODAY }, body);
}

// ---------- tests ----------

for (const t of kindList.test) {
  const f = info.get(t);
  const subs = subjectsOf.get(t) || [];
  const titles = testTitles(f.src).map((x) => clean(x, 120)).filter(Boolean);
  let body = `# ${path.posix.basename(t)}\n\n- File: \`${t}\`\n- Test cases: ${countCases(f.src)}\n\n`;
  body += `## Subject\n\n${bullets(uniqLinks(subs))}\n`;
  body += `## What it checks\n\n${bullets(titles.map((x) => x), 14)}\n`;
  body += `Back to [[Tests map]].\n`;
  addNote(idOf.get(t), "tests", { type: "test", area: "tests", status: "generated", tags: ["area/tests", "test"], path: t, updated: TODAY }, body);
}
{
  const totalCases = kindList.test.reduce((n, t) => n + countCases(info.get(t).src), 0);
  let body = `# Tests map\n\nVitest with jsdom (\`npx vitest run\`). Files named \`*.test.ts(x)\` sit next to what they test. ${kindList.test.length} test files, about ${totalCases} test cases.\n\n`;
  body += "| Test | Subject | Cases |\n| --- | --- | --- |\n";
  for (const t of kindList.test) body += `| ${link(t)} | ${uniqLinks(subjectsOf.get(t) || []).join(" ") || "(no single subject)"} | ${countCases(info.get(t).src)} |\n`;
  const untested = [...kindList.lib, ...kindList.component].filter((r) => !(testsOf.get(r) || []).length);
  body += `\n## Modules with no mapped test (${untested.length})\n\n${bullets(uniqLinks(untested), 200)}\nBack to [[Generated index]] and [[09 How to add a feature]].\n`;
  addNote(fixed["Tests map"], "", { type: "index", area: "tests", status: "generated", tags: ["area/tests", "index"], path: "src/**/*.test.ts(x)", updated: TODAY }, body);
}

// ---------- routes index, API index, server modules ----------

{
  routeRows.sort((a, b) => a.urlPath.localeCompare(b.urlPath));
  let body = `# Routes index\n\nTanStack Start file-based routes in \`src/routes/\` (${routeRows.length} pages). The tree file \`routeTree.gen.ts\` is generated and never edited. See [[02 Routes map]] for the story.\n\n`;
  body += "| URL | Route note | Purpose | Tests |\n| --- | --- | --- | --- |\n";
  for (const r of routeRows) body += `| \`${r.urlPath}\` | [[${r.id}]] | ${r.purpose} | ${r.tests} |\n`;
  body += "\nAPI routes are listed in [[API routes]]. Back to [[Generated index]].\n";
  addNote(fixed["Routes index"], "", { type: "index", area: "routes", status: "generated", tags: ["area/routes", "index"], path: "src/routes/", updated: TODAY }, body);
}
{
  apiRows.sort((a, b) => a.urlPath.localeCompare(b.urlPath));
  let body = "# API routes\n\nServer handlers under `src/routes/api/`. Each route file is thin: it loads the handler module and the runtime store lazily.\n\n";
  body += "| Method | Path | Handler | Store and runtime | Note |\n| --- | --- | --- | --- | --- |\n";
  for (const r of apiRows) body += `| ${r.methods.join(", ")} | \`${r.urlPath}\` | ${r.handlers.map((h) => `\`${h}\``).join(", ")} | ${uniqLinks(r.stores).join(" ")} | [[${r.id}]] |\n`;
  body += "\nSee [[04 Shop, prices and orders]] and [[Server modules]]. Back to [[Generated index]].\n";
  addNote(fixed["API routes"], "", { type: "index", area: "api", status: "generated", tags: ["area/api", "index"], path: "src/routes/api/", updated: TODAY }, body);
}
{
  const servers = srcFiles.filter((r) => /\.server\.tsx?$/.test(r) && !isTest(r));
  let body = "# Server modules\n\nFiles ending in `.server.ts` run only on the server (dev server, or the Cloudflare Worker). They are reached from API routes and server functions.\n\n";
  body += "| Module | Purpose | Called from |\n| --- | --- | --- |\n";
  for (const rel of servers) body += `| ${link(rel)} | ${info.get(rel).blurb} | ${uniqLinks([...(importedBy.get(rel) || [])].filter((r) => !isTest(r)).slice(0, 6)).join(" ")} |\n`;
  const fns = srcFiles.filter((r) => /\.functions\.tsx?$/.test(r));
  if (fns.length) body += `\n## Server functions\n\n${bullets(fns.map((r) => `${link(r)}: ${info.get(r).blurb}`))}`;
  body += "\nBack to [[Generated index]] and [[01 Architecture]].\n";
  addNote(fixed["Server modules"], "", { type: "index", area: "server", status: "generated", tags: ["area/server", "index"], path: "src/lib/**/*.server.ts", updated: TODAY }, body);
}

// ---------- data model ----------

function parseSqlTables(rel) {
  const text = read(rel);
  const tables = [];
  const re = /CREATE TABLE(?: IF NOT EXISTS)?\s+(\w+)\s*\(([\s\S]*?)\n\);/gi;
  for (const m of text.matchAll(re)) {
    const cols = [];
    for (const line of m[2].split("\n")) {
      const t = line.trim();
      if (!t || /^(PRIMARY|UNIQUE|FOREIGN|CHECK|CONSTRAINT|--)/i.test(t)) continue;
      const cm = t.match(/^(\w+)\s+([A-Za-z]+)([^,]*?)(?:,)?\s*(?:--\s*(.*))?$/);
      if (cm) cols.push({ name: cm[1], type: cm[2], extra: clean(cm[3].replace(/,\s*$/, ""), 80), note: clean(cm[4] || "", 120) });
    }
    tables.push({ name: m[1], cols, file: rel, sql: text });
  }
  return tables;
}
{
  const sqlFiles = cloudflareFiles.filter((r) => r.endsWith(".sql"));
  const d1 = sqlFiles.flatMap(parseSqlTables);
  const drizzle = read("drizzle/schema.ts");
  const drizzleTables = [...drizzle.matchAll(/(?:pg|sqlite|mysql)Table\(\s*["']([^"']+)["']/g)].map((m) => m[1]);
  const serverLibs = kindList.lib.filter((r) => !isTest(r));
  let body = "# Data model\n\nThere are three places data lives. See [[01 Architecture]] and [[04 Shop, prices and orders]].\n\n";
  body += "## 1. Cloudflare D1 (our own server data)\n\n";
  body += `Database \`nmb-shop\`. Money is whole cents. Schema files: ${sqlFiles.map((r) => `\`${r}\``).join(", ") || "none"}.\n\n`;
  const D1_PENDING = (file) => /phone-upload/.test(file);
  const tableNote = [];
  for (const t of d1) {
    const id = uniqId(`Table ${t.name}`);
    tableNote.push({ t, id });
    const users = serverLibs.filter((r) => new RegExp(`\\b(?:FROM|INTO|UPDATE|JOIN|TABLE)\\s+${t.name}\\b`, "i").test(info.get(r).src));
    let tb = `# Table ${t.name}\n\n- Defined in: \`${t.file}\`${D1_PENDING(t.file) ? " (docs say this file is not yet applied to the live database)" : ""}\n- Database: Cloudflare D1 \`nmb-shop\`\n\n`;
    tb += `| Column | Type | Details |\n| --- | --- | --- |\n${t.cols.map((c) => `| \`${c.name}\` | ${c.type} | ${[c.extra, c.note].filter(Boolean).join(" ")} |`).join("\n")}\n\n`;
    tb += `## Code that uses it\n\n${bullets(uniqLinks(users))}\nBack to [[Data model]].\n`;
    addNote(id, "data", { type: "table", area: "data", status: "generated", tags: ["area/data", "table", "d1"], path: t.file, updated: TODAY }, tb);
  }
  body += `| Table | Columns | File |\n| --- | --- | --- |\n${tableNote.map(({ t, id }) => `| [[${id}]] | ${t.cols.map((c) => c.name).join(", ")} | \`${t.file}\` |`).join("\n") || "| none | | |"}\n\n`;
  body += "## 2. Supabase (managed by Lovable, read only here)\n\n";
  body += drizzleTables.length
    ? `\`drizzle/schema.ts\` defines: ${drizzleTables.map((n) => `\`${n}\``).join(", ")}. Do not edit it.\n\n`
    : "`drizzle/schema.ts` is intentionally blank (it says \"auto-generated and intentionally left blank\"). The real tables (orders, projects, profiles, roles and so on) live in Supabase and are changed only by Lovable. Do not add or edit `supabase/` or `drizzle/`.\n\n";
  body += "## 3. In the browser\n\nDrafts and original photos sit in IndexedDB; small flags in localStorage. See [[03 Editor and book model]]. The admin price copy is a fallback for the shop server (see [[04 Shop, prices and orders]]).\n\n";
  body += "Back to [[Generated index]].\n";
  addNote(fixed["Data model"], "", { type: "index", area: "data", status: "generated", tags: ["area/data", "index"], path: "cloudflare/schema.sql, drizzle/schema.ts", updated: TODAY }, body);
}

// ---------- docs ----------

function summaryOf(text) {
  const lines = text.split("\n");
  let i = lines.findIndex((l) => /^#\s/.test(l));
  for (i = i + 1; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l || /^(#|\||>|-{3}|```|<!--|\*\*?Status)/.test(l) && !/^Status/i.test(l)) continue;
    const c = firstSentence(l.replace(/[*_`]/g, ""), 180);
    if (c) return c;
  }
  const flat = firstSentence(lines.filter((l) => l.trim() && !/^[#|>-]/.test(l.trim())).slice(0, 2).join(" ").replace(/[*_`]/g, ""), 180);
  return flat;
}
function headingsOf(text, max = 24) {
  const hs = text.split("\n").filter((l) => /^#{2,3}\s/.test(l)).map((l) => clean(l.replace(/^#+\s*/, "").replace(/[*_`]/g, ""), 100)).filter(Boolean);
  return hs.length ? `## Outline\n\n${hs.slice(0, max).map((h) => `- ${h}`).join("\n")}${hs.length > max ? `\n- ...and ${hs.length - max} more` : ""}\n` : "";
}
const titleOf = (text, rel) => clean((text.match(/^#\s+(.+)$/m) || [])[1] || path.posix.basename(rel), 120).replace(/[*_`]/g, "") || path.posix.basename(rel);
const docInfo = new Map();
for (const rel of [...rootDocs, ...docFiles]) {
  const text = read(rel);
  const d = { title: titleOf(text, rel), summary: summaryOf(text), kb: (sizeOf(rel) / 1024).toFixed(1) };
  docInfo.set(rel, d);
  const body = `# ${d.title}\n\n- File: \`${rel}\` (${d.kb} KB), open it in the repo; this note is a map, not a copy.\n\n**Summary.** ${d.summary || "No summary line."}\n\n${headingsOf(text)}\nBack to [[Docs index]].\n`;
  addNote(docId.get(rel), "docs", { type: "doc", area: "docs", status: "generated", tags: ["area/docs", "doc"], path: rel, updated: TODAY }, body);
}
{
  let body = `# Docs index\n\nOne line for each document in \`docs/\` plus the root files. Each links to a note that lists its headings.\n\n`;
  const group = (title, rels) => {
    let s = `## ${title}\n\n`;
    s += rels.length ? `| Document | Summary |\n| --- | --- |\n${rels.map((r) => `| [[${docId.get(r)}]] | ${docInfo.get(r).summary} |`).join("\n")}\n\n` : "none\n\n";
    return s;
  };
  body += group("Root files", rootDocs);
  body += group("docs/", docFiles.filter((r) => r.split("/").length === 2));
  body += group("docs/ideas/", docFiles.filter((r) => r.startsWith("docs/ideas/")));
  body += group("docs/features/", docFiles.filter((r) => r.startsWith("docs/features/")));
  const other = docFiles.filter((r) => r.split("/").length > 2 && !r.startsWith("docs/ideas/") && !r.startsWith("docs/features/"));
  if (other.length) body += group("Other folders", other);
  body += "Back to [[Generated index]].\n";
  addNote(fixed["Docs index"], "", { type: "index", area: "docs", status: "generated", tags: ["area/docs", "index"], path: "docs/", updated: TODAY }, body);
}
{
  const featIndex = "docs/features/index.md";
  const featDocs = docFiles.filter((r) => r.startsWith("docs/features/"));
  let body = "# Features\n\nFeature folders are where each feature is planned and recorded before its code is written (see [[09 How to add a feature]]).\n\n";
  if (!featDocs.length) {
    body += "`docs/features/` does not exist yet. When it appears, run `node tools/vault/build-vault.mjs` and this note will list every feature and the status table.\n";
  } else {
    if (exists(featIndex)) {
      const text = read(featIndex);
      const table = text.split("\n").filter((l) => /^\s*\|/.test(l)).map(redact);
      body += `## Status table (copied from \`${featIndex}\`)\n\n${table.length ? table.join("\n") : "The index has no table yet."}\n\n`;
      body += `Index document: ${link(featIndex)}\n\n`;
    } else body += "`docs/features/index.md` is not there yet, so there is no status table. It will be picked up on the next regeneration.\n\n";
    const readmes = featDocs.filter((r) => r !== featIndex);
    body += `## Feature documents (${readmes.length})\n\n${bullets(readmes.map((r) => `${link(r)}: ${docInfo.get(r).summary}`), 120)}\n`;
  }
  body += "\nBack to [[Generated index]].\n";
  addNote(fixed["Features"], "", { type: "index", area: "docs", status: "generated", tags: ["area/docs", "index", "features"], path: "docs/features/", updated: TODAY }, body);
}

// ---------- config files and public ----------

{
  const KNOWN = {
    "package.json": "Scripts and dependencies. Never edited by hand in this project (owner rule).", "vite.config.ts": "Vite and TanStack Start config; the server entry is src/server.ts; ngrok hosts allowed.",
    "vitest.config.ts": "Vitest: jsdom, globals, setup in src/test/setup.ts, the @ alias.", "tsconfig.json": "TypeScript strict options, @/* alias to src/*.",
    "eslint.config.js": "ESLint rules.", "components.json": "Shadcn component registry settings.", "drizzle.config.ts": "Drizzle config (Lovable managed).",
    "wrangler.jsonc": "Cloudflare Worker config (bindings such as the D1 database nmb_shop).", "bunfig.toml": "Bun settings. The dev server is run with Node, never Bun.",
    ".prettierrc": "Prettier style.", ".gitignore": "Ignored files: .data/, .wrangler/, .env files with .local.", "README.md": "Project brief and Lovable notes.", "roadmap.md": "Checklist of what is built and what is open.",
    "AGENTS.md": "Rules for working in the repo, including what Lovable manages.",
  };
  const present = Object.keys(KNOWN).filter(exists);
  let body = "# Config files\n\nRoot configuration. `.env` files hold secrets and are never read by the vault script.\n\n| File | What it is |\n| --- | --- |\n";
  for (const f of present) body += `| \`${f}\` | ${KNOWN[f]} |\n`;
  try {
    const pkg = JSON.parse(read("package.json"));
    body += `\n## npm scripts\n\n| Script | Command |\n| --- | --- |\n${Object.entries(pkg.scripts || {}).map(([k, v]) => `| \`${k}\` | \`${clean(v, 80)}\` |`).join("\n")}\n`;
    body += `\nDependencies: ${Object.keys(pkg.dependencies || {}).length} runtime, ${Object.keys(pkg.devDependencies || {}).length} dev.\n`;
  } catch { /* no package.json */ }
  body += `\n## Other top-level folders\n\n${bullets(["src", "docs", "cloudflare", "tools", "drizzle", "supabase", "public", "work"].filter(exists).map((d) => `\`${d}/\``))}\nBack to [[Generated index]].\n`;
  addNote(fixed["Config files"], "", { type: "index", area: "config", status: "generated", tags: ["area/config", "index"], path: ".", updated: TODAY }, body);
}
{
  const dirSize = (rel) => walk(rel).reduce((n, r) => n + sizeOf(r), 0);
  let body = "# Public folder\n\nFiles served as they are from `public/` (top level only).\n\n| Entry | What | Size |\n| --- | --- | --- |\n";
  if (exists("public")) {
    for (const e of fs.readdirSync(path.join(ROOT, "public"), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.isDirectory()) { const n = walk(`public/${e.name}`).length; body += `| \`${e.name}/\` | folder, ${n} files | ${(dirSize(`public/${e.name}`) / 1048576).toFixed(1)} MB |\n`; }
      else body += `| \`${e.name}\` | file | ${(sizeOf(`public/${e.name}`) / 1024).toFixed(1)} KB |\n`;
    }
  } else body += "| (none) | | |\n";
  body += "\nBack to [[Generated index]].\n";
  addNote(fixed["Public folder"], "", { type: "index", area: "public", status: "generated", tags: ["area/public", "index"], path: "public/", updated: TODAY }, body);
}

// ---------- stats and the generated index ----------

{
  const lineTotal = [...info.values()].reduce((n, f) => n + f.lines, 0);
  const counts = {};
  for (const n of notes) counts[n.meta.type] = (counts[n.meta.type] || 0) + 1;
  let body = `# Vault stats\n\nGenerated ${TODAY}. Notes written by the script: ${notes.length + 2} (this note and the index included).\n\n| Note type | Count |\n| --- | --- |\n`;
  body += Object.entries(counts).sort().map(([k, v]) => `| ${k} | ${v} |`).join("\n");
  body += `\n\n## Source\n\n- Code files scanned: ${info.size} (${lineTotal} lines)\n- Routes: ${routeRows.length} pages, ${apiRows.length} API routes\n- Components: ${kindList.component.length} plus ${kindList.ui.length} UI primitives\n- Lib modules: ${kindList.lib.length}\n- Test files: ${kindList.test.length}\n- Documents: ${docFiles.length + rootDocs.length}\n- docs/features: ${featDocs() ? "present" : "not present yet"}\n- tools/: ${toolFiles.length ? `${toolFiles.length} files` : "not present yet"}\n\nBack to [[Generated index]].\n`;
  addNote(fixed["Vault stats"], "", { type: "index", area: "meta", status: "generated", tags: ["area/meta", "index"], path: ".", updated: TODAY }, body);
}
function featDocs() { return docFiles.some((r) => r.startsWith("docs/features/")); }
{
  const names = ["Routes index", "API routes", "Components index", "Lib index", "Server modules", "Data model", "Tests map", "Docs index", "Features", "Tools index", "Config files", "Public folder", "Vault stats"];
  let body = "# Generated index\n\nEverything below is rewritten by `node tools/vault/build-vault.mjs`. Hand-written hubs start at [[00 Home]].\n\n" + bullets(names.map((n) => `[[${fixed[n]}]]`));
  body += "\nHubs: [[00 Home]], [[01 Architecture]], [[02 Routes map]], [[03 Editor and book model]], [[04 Shop, prices and orders]], [[05 Design system]], [[06 Print and PDF]], [[07 Runbooks]], [[08 Decisions log]], [[09 How to add a feature]], [[10 Glossary]].\n";
  addNote(fixed["Generated index"], "", { type: "index", area: "meta", status: "generated", tags: ["area/meta", "index"], path: ".", updated: TODAY }, body);
}

// ---------- write ----------

const fmValue = (v) => {
  if (Array.isArray(v)) return `[${v.join(", ")}]`;
  const s = String(v);
  return /[:#\[\]{}*,&!|>'"%@`]/.test(s) || /^\s|\s$/.test(s) ? JSON.stringify(s) : s;
};
const frontmatter = (meta) => `---\n${Object.entries(meta).map(([k, v]) => `${k}: ${fmValue(v)}`).join("\n")}\ngenerated: true\n---\n\n`;

function removeGenerated(dir) {
  let removed = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === ".obsidian") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      removed += removeGenerated(p);
      if (!fs.readdirSync(p).length) fs.rmdirSync(p);
    } else if (e.name.endsWith(".md")) {
      const head = fs.readFileSync(p, "utf8").slice(0, 1500);
      if (/^---\r?\n[\s\S]*?\r?\ngenerated:\s*true\s*\r?\n[\s\S]*?---/.test(head)) { fs.unlinkSync(p); removed++; }
    }
  }
  return removed;
}

// ---------- check ----------

function checkVault(dir) {
  const files = [];
  const collect = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === ".obsidian") continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) collect(p);
      else if (e.name.endsWith(".md")) files.push(p);
    }
  };
  collect(dir);
  const names = new Map();
  for (const f of files) {
    const rel = toPosix(path.relative(dir, f)).replace(/\.md$/, "");
    names.set(path.posix.basename(rel).toLowerCase(), f);
    names.set(rel.toLowerCase(), f);
  }
  const problems = [];
  let linkCount = 0;
  for (const f of files) {
    const rel = toPosix(path.relative(dir, f));
    const text = fs.readFileSync(f, "utf8");
    const noCode = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
    for (const m of noCode.matchAll(/\[\[([^\]\n]+?)\]\]/g)) {
      linkCount++;
      const target = m[1].split("|")[0].split("#")[0].replace(/\\$/, "").trim();
      if (target && !names.has(target.toLowerCase()) && !names.has(target.toLowerCase().replace(/\.md$/, ""))) problems.push(`broken link [[${target}]] in ${rel}`);
    }
    if (BANNED.test(text)) problems.push(`banned tool name in ${rel}: ${text.match(BANNED)[0]}`);
    if (isSecret(text)) problems.push(`possible secret in ${rel}`);
    if (/[—]/.test(text)) problems.push(`em dash in ${rel}`);
  }
  let bytes = 0;
  for (const f of files) bytes += fs.statSync(f).size;
  if (bytes > 2 * 1024 * 1024) problems.push(`vault is ${(bytes / 1048576).toFixed(2)} MB, over the 2 MB budget`);
  return { files: files.length, linkCount, problems, bytes };
}

// ---------- main ----------

if (flag("--check")) {
  if (!fs.existsSync(OUT)) { console.error(`No vault at ${OUT}`); process.exit(2); }
  const r = checkVault(OUT);
  console.log(`Checked ${r.files} notes, ${r.linkCount} links, ${(r.bytes / 1024).toFixed(0)} KB.`);
  if (r.problems.length) { console.log(`${r.problems.length} problem(s):`); for (const p of r.problems) console.log(`  ${p}`); process.exit(1); }
  console.log("No broken links, no banned tool names, no secrets.");
  process.exit(0);
}

fs.mkdirSync(OUT, { recursive: true });
const removed = removeGenerated(OUT);
let written = 0, skipped = 0;
for (const n of notes) {
  const dir = path.join(OUT, "generated", n.dir);
  const file = path.join(dir, `${n.id}.md`);
  if (fs.existsSync(file)) { console.warn(`Skipped (a hand-written note has this name): ${file}`); skipped++; continue; }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, frontmatter(n.meta) + n.body.replace(/\n{3,}/g, "\n\n"), "utf8");
  written++;
}
console.log(`Vault: ${OUT}`);
console.log(`Removed ${removed} old generated notes, wrote ${written}${skipped ? `, skipped ${skipped}` : ""}.`);
const r = checkVault(OUT);
console.log(`Checked ${r.files} notes (including hand-written), ${r.linkCount} links, ${(r.bytes / 1024).toFixed(0)} KB.`);
if (r.problems.length) { console.log(`${r.problems.length} problem(s):`); for (const p of r.problems) console.log(`  ${p}`); process.exitCode = 1; }
else console.log("No broken links, no banned tool names, no secrets.");
