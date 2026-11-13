import { describe, expect, it } from "vitest";
import { getLayout, getLayoutCategories, LAYOUT_CATEGORIES, LAYOUTS } from "./layouts";
import { changeStudioLayout, migrateStudio, newStudioPage, placeStudioPhoto } from "./studio";

describe("Page layout library", () => {
  it.each(LAYOUT_CATEGORIES)("offers real arrangements in %s", category => {
    expect(LAYOUTS.filter(l => getLayoutCategories(l).includes(category)).length).toBeGreaterThan(0);
  });
  it("includes the requested five, six, nine and yearbook photo counts", () => {
    expect(getLayout("five-collage").slots).toHaveLength(5);
    expect(getLayout("six-grid").slots).toHaveLength(6);
    expect(getLayout("nine-grid").slots).toHaveLength(9);
    expect(getLayout("yearbook").slots).toHaveLength(12);
  });
  it.each(LAYOUTS)("creates the correct slots and keeps content for $id", layout => {
    const design = migrateStudio({ title: "Memories", order: ["a", "b", "c"], layouts: [3] });
    const page = design.pages[0];
    if (!page) throw new Error("Missing page");
    page.text = "Our holiday";
    page.textStyle = { font: "script", size: "large", colour: "sage", align: "right" };
    page.background = "rose";
    const next = changeStudioLayout(design, page.id, layout.id);
    expect(next.pages[0]?.slots).toHaveLength(layout.slots.length);
    expect(next.pages.flatMap(p => p.slots.map(s => s.imageId)).filter(Boolean)).toEqual(["a", "b", "c"]);
    expect(next.pages[0]).toMatchObject({ text: "Our holiday", textStyle: page.textStyle, background: "rose" });
    expect(migrateStudio({ title: "Memories", order: [], layouts: [], studio: structuredClone(next) })).toEqual(next);
  });
  it.each(LAYOUTS)("accepts photos in every slot of $id", layout => {
    let design = migrateStudio({ title: "Memories", order: [], layouts: [] });
    const page = newStudioPage(layout.id);
    design.pages = [page];
    layout.slots.forEach((_, index) => { design = placeStudioPhoto(design, `photo-${index}`, page.id, index); });
    expect(design.pages[0]?.slots.map(s => s.imageId)).toEqual(layout.slots.map((_, index) => `photo-${index}`));
  });
  it("keeps every arrangement within the page and distinct", () => {
    expect(new Set(LAYOUTS.map(l => l.id)).size).toBe(LAYOUTS.length);
    expect(new Set(LAYOUTS.map(l => JSON.stringify({ slots: l.slots, text: l.text }))).size).toBe(LAYOUTS.length);
    for (const layout of LAYOUTS) for (const r of [...layout.slots, ...(layout.text ? [layout.text] : [])]) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.w).toBeGreaterThan(0);
      expect(r.h).toBeGreaterThan(0);
      expect(r.x + r.w).toBeLessThanOrEqual(100);
      expect(r.y + r.h).toBeLessThanOrEqual(100);
    }
  });
});