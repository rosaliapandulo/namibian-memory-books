import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Keeps docs/features honest: every feature has a folder with the headings in the template, the index lists
 * every folder, the status is one of four words, and the files named under "Key files" and "Tests" exist
 * (planned features are exempt from the file check because their files may not exist yet).
 */

const ROOT = path.resolve(__dirname, "../..");
const FEATURES = path.join(ROOT, "docs/features");
const STATUSES = ["planned", "building", "shipped", "retired"];

const read = (p: string) => readFileSync(p, "utf8");
const headings = (md: string) => [...md.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1] as string);

function section(md: string, heading: string): string {
  const lines = md.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start < 0) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^## /.test(l));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n");
}

const folders = readdirSync(FEATURES)
  .filter((n) => n !== "_template" && statSync(path.join(FEATURES, n)).isDirectory())
  .sort();

const templateHeadings = headings(read(path.join(FEATURES, "_template/README.md")));

function statusOf(md: string): string {
  const first =
    section(md, "Status")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.length > 0) ?? "";
  return (first.split(/[\s.:,;]/)[0] ?? "").toLowerCase();
}

function repoPaths(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/`([^`\s]+)`/g)) {
    const token = (m[1] as string).replace(/[:#]\d.*$/, "").replace(/[.,;]$/, "");
    if (!/^(src|tools|docs|cloudflare)\//.test(token)) continue;
    if (/[*<>{}]/.test(token)) continue;
    out.push(token);
  }
  return out;
}

describe("docs/features", () => {
  it("has the rule, the template and the index", () => {
    expect(existsSync(path.join(FEATURES, "README.md"))).toBe(true);
    expect(existsSync(path.join(FEATURES, "_template/README.md"))).toBe(true);
    expect(existsSync(path.join(FEATURES, "index.md"))).toBe(true);
    expect(templateHeadings.length).toBeGreaterThanOrEqual(14);
    expect(folders.length).toBeGreaterThan(0);
  });

  it("lists every feature folder in the index", () => {
    const index = read(path.join(FEATURES, "index.md"));
    const missing = folders.filter((f) => !index.includes(`(${f}/README.md)`));
    expect(missing).toEqual([]);
  });

  it("the index links only to folders that exist", () => {
    const index = read(path.join(FEATURES, "index.md"));
    const linked = [...index.matchAll(/\(([a-z0-9-]+)\/README\.md\)/g)].map((m) => m[1] as string);
    expect(linked.filter((f) => !folders.includes(f))).toEqual([]);
  });

  describe.each(folders)("%s", (folder) => {
    const file = path.join(FEATURES, folder, "README.md");

    it("has a README with every heading of the template", () => {
      expect(existsSync(file)).toBe(true);
      const have = headings(read(file));
      expect(templateHeadings.filter((h) => !have.includes(h))).toEqual([]);
    });

    it("has a status of planned, building, shipped or retired", () => {
      expect(STATUSES).toContain(statusOf(read(file)));
    });

    it("names only files that exist under Key files and Tests (unless planned)", () => {
      const md = read(file);
      if (statusOf(md) === "planned") return;
      const named = [...repoPaths(section(md, "Key files")), ...repoPaths(section(md, "Tests"))];
      expect(named.length).toBeGreaterThan(0);
      expect(named.filter((p) => !existsSync(path.join(ROOT, p)))).toEqual([]);
    });

    it("has a dated changelog", () => {
      expect(section(read(file), "Changelog")).toMatch(/\d{4}-\d{2}-\d{2}/);
    });
  });
});
