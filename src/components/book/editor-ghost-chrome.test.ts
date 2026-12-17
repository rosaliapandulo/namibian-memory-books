import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(__dirname, "../../styles.css"), "utf8");
const studio = readFileSync(path.resolve(__dirname, "BookStudio.tsx"), "utf8");
const header = studio.slice(studio.indexOf('<header className="studio-ghost"'), studio.indexOf("</header>", studio.indexOf('<header className="studio-ghost"')));

describe("ghost top bar: the book gets the space, the bar appears when you reach for it", () => {
  it("renders a slim rail with a grab button that pins the bar, and a bar that holds every tool", () => {
    expect(header).toMatch(/studio-ghost-grab/);
    expect(header).toMatch(/aria-pressed=\{ghostPinned\}/);
    expect(header).toMatch(/studio-ghost-bar/);
    for (const label of ["Undo", "Redo", "Preview", "Add to cart", "Save"]) expect(header, label).toContain(label);
    expect(header).not.toMatch(/Minimise/);
  });
  it("the whisper title is hidden from assistive tech so there is still one h1", () => {
    expect(header).toMatch(/studio-ghost-whisper[^>]*aria-hidden="true"/);
    expect((header.match(/<h1/g) ?? []).length).toBe(1);
  });
  it("the bar is hidden at rest and revealed by hover, keyboard focus or the pin", () => {
    expect(css).toMatch(/\.studio-ghost-bar \{[^}]*opacity: 0[^}]*pointer-events: none/s);
    expect(css).toMatch(/\.studio-ghost:hover \.studio-ghost-bar/);
    expect(css).toMatch(/\.studio-ghost:focus-within \.studio-ghost-bar/);
    expect(css).toMatch(/\.studio-ghost\[data-pinned\] \.studio-ghost-bar/);
  });
  it("pinned, the bar takes its own space instead of covering the tools below", () => {
    expect(css).toMatch(/\.studio-ghost\[data-pinned\] \.studio-ghost-bar \{[^}]*position: static/s);
  });
  it("a failed save can never hide: the bar is pinned open while it says Not saved", () => {
    expect(studio).toMatch(/status\.bar === "Not saved"\) && !focusCanvas/);
  });
  it("touch screens start with the bar open, and motion is skipped when reduced", () => {
    expect(studio).toMatch(/\(hover: none\)/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[^{]*\{[^}]*\.studio-ghost-bar[^}]*transition: none/s);
  });
});

describe("ghost top bar on a phone", () => {
  const phone = css.slice(css.indexOf("/* Phone: pinned bar */"));
  it("is two slim rows: icon-only back, no Draft badge, and the tools scroll sideways instead of wrapping", () => {
    expect(css).toContain("/* Phone: pinned bar */");
    expect(phone).toMatch(/max-width: 639px/);
    expect(phone).toMatch(/\.studio-ghost-bar > a\[data-header-secondary\] > span[^{]*\{[^}]*clip/s);
    expect(phone).toMatch(/\.studio-ghost-bar > a\[data-header-secondary\][^{]*\{[^}]*min-width: 44px/s);
    expect(phone).toMatch(/\.studio-ghost-bar \.studio-editor-identity span\.shrink-0[^{]*\{[^}]*display: none/s);
    expect(phone).toMatch(/\.studio-ghost-bar \.studio-editor-actions[^{]*\{[^}]*flex-wrap: nowrap[^}]*overflow-x: auto/s);
    // The main action must be on screen without scrolling.
    expect(phone).toMatch(/\.studio-commit-group \{[^}]*order: -1[^}]*margin-inline-start: 0/s);
  });
});
