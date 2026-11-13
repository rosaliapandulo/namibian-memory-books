import { describe, expect, it } from "vitest";
import { migrateStudio, newStudioPage, studioPageIndex } from "./studio";

describe("direct page navigation", () => {
  const pages = Array.from({ length: 100 }, () => newStudioPage());
  it("jumps between pages 100 and 2 and a middle page", () => {
    expect(studioPageIndex(pages, pages[99]?.id ?? null, 1)).toBe(99);
    expect(studioPageIndex(pages, pages[1]?.id ?? null, 99)).toBe(1);
    expect(studioPageIndex(pages, pages[49]?.id ?? null, 99)).toBe(49);
  });
  it("follows the same page after adding and rearranging", () => {
    const id = pages[1]?.id ?? null;
    expect(studioPageIndex([newStudioPage(), ...pages], id, 1)).toBe(2);
    expect(studioPageIndex([...pages.slice(2), ...pages.slice(0, 2)], id, 1)).toBe(99);
  });
  it("bounds deleted and invalid selections without undefined pages", () => {
    expect(studioPageIndex(pages.slice(0, 99), pages[99]?.id ?? null, 99)).toBe(98);
    expect(studioPageIndex(pages, null, -2)).toBe(0);
    expect(studioPageIndex(pages, null, Number.NaN)).toBe(0);
    expect(studioPageIndex([], null, 99)).toBe(0);
  });
  it("repairs missing or duplicate draft IDs without changing page content", () => {
    const studio = migrateStudio({ title: "Navigation", order: [], layouts: [] });
    studio.pages = [newStudioPage(), newStudioPage(), newStudioPage()];
    const first = studio.pages[0]; if (!first) throw new Error("Missing page");
    studio.pages = studio.pages.map((p, i) => ({ ...p, id: i === 2 ? "" : first.id, text: `Page ${i + 1}` }));
    const restored = migrateStudio({ title: "Navigation", order: [], layouts: [], studio });
    expect(new Set(restored.pages.map(p => p.id)).size).toBe(3);
    expect(restored.pages.every(p => Boolean(p.id))).toBe(true);
    expect(restored.pages.map(p => p.text)).toEqual(["Page 1", "Page 2", "Page 3"]);
    expect(migrateStudio({ title: "Navigation", order: [], layouts: [], studio: restored })).toBe(restored);
  });
});