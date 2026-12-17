import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(full);
  }
  return out;
}

describe("native browser dialogs", () => {
  it("are not used in app code (window.confirm and window.alert); use useConfirm", () => {
    const hits = walk(__dirname).filter((file) => /\bwindow\.(confirm|alert)\(|[^.\w]confirm\(\s*["'`]/.test(readFileSync(file, "utf8")));
    expect(hits.map((f) => path.relative(__dirname, f))).toEqual([]);
  });

  it("do not use window.prompt or prompt(; use usePrompt", () => {
    const hits = walk(__dirname).filter((file) => /window\.prompt\(|(?<![.\w])prompt\(\s*["'`]/.test(readFileSync(file, "utf8")));
    expect(hits.map((f) => path.relative(__dirname, f))).toEqual([]);
  });
});
