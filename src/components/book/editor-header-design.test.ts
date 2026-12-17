import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(__dirname, "../../styles.css"), "utf8");
const studio = readFileSync(path.resolve(__dirname, "BookStudio.tsx"), "utf8");
const header = studio.slice(studio.indexOf('<header className="studio-editor-header"'), studio.indexOf("</header>"));

describe("editor top bar follows the Apple design rules", () => {
  it("answers a press instantly (scale on :active) and skips motion when reduced", () => {
    expect(css).toMatch(/\.studio-editor-actions :is\(button, a\):active[^{]*\{[^}]*transform: scale\(0\.97\)/s);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[^{]*\{[^}]*\.studio-editor-actions[^}]*transition: none/s);
  });
  it("keeps one blue action: Add to cart is cta, Save and Preview are quiet (not outlined boxes)", () => {
    expect(header).toMatch(/variant="cta"[^>]*studio-cart-btn/);
    const quiet = header.match(/variant="secondary"[^>]*studio-quiet-action/g) ?? [];
    expect(quiet.length).toBe(2);
    expect(header).not.toMatch(/variant="outline"/);
  });
  it("groups history, library and view tools, and anchors the commit cluster to the right", () => {
    expect(header).toMatch(/studio-action-group/);
    expect(header).toMatch(/studio-commit-group/);
    expect(css).toMatch(/\.studio-commit-group[^{]*\{[^}]*margin-inline-start: auto/s);
  });
  it("has no backdrop blur in the editor header", () => {
    expect(css.slice(css.indexOf(".studio-editor-header {"), css.indexOf(".studio-editor-header {") + 600)).not.toMatch(/backdrop-filter/);
  });
});
