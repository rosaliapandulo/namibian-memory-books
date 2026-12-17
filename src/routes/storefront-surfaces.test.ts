import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => readFileSync(path.resolve(__dirname, rel), "utf8");
const css = read("../styles.css");
const occasions = read("./occasions.css");

describe("storefront surfaces follow the occasions card", () => {
  it("shared store-card and store-surface use the occasions card radius and shadow", () => {
    const radius = occasions.match(/\.occasions-card \{[^}]*border-radius: (\d+px)/s)?.[1];
    expect(radius).toBe("18px");
    expect(css).toMatch(new RegExp(`\\.store-surface[^{]*\\{[^}]*border-radius: ${radius}`, "s"));
    expect(css).toMatch(/\.store-card:hover/);
    expect(css).toMatch(/\.store-card:active/);
    expect(css).toMatch(/\.store-card:focus-visible/);
    expect(css).toMatch(/\.store-tile[^{]*\{[^}]*border-radius: 12px/s);
    expect(css).toMatch(/prefers-reduced-motion[^{]*\{[^}]*\.store-card/s);
  });

  it.each([
    ["shop", "./shop.tsx", ["store-surface", "store-card"]],
    ["product", "./product.$slug.tsx", ["store-surface", "store-tile"]],
    ["home", "./index.tsx", ["store-card"]],
  ])("%s uses the shared classes and no stray large-radius utilities", (_n, file, classes) => {
    const src = read(file);
    for (const c of classes) expect(src, c).toContain(c);
    expect(src).not.toMatch(/rounded-2xl/);
    expect(src).not.toMatch(/rounded-xl border border-border bg-card/);
  });
});
