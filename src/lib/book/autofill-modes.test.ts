import { describe, expect, it } from "vitest";
import { autofillStudio, migrateStudio, newStudioPage, studioUsedImageIds, type StudioDesign } from "./studio";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `photo-${i + 1}`);
const book = (pages = 4): StudioDesign => {
  const base = migrateStudio({ title: "Test", order: [], layouts: [] });
  return { ...base, pages: Array.from({ length: pages }, () => newStudioPage("two-rows", [])) };
};
const perPage = (d: StudioDesign) => d.pages.map((p) => p.slots.filter((s) => s.imageId).length);

describe("autofill styles", () => {
  it("big photos puts one photo on each added page", () => {
    const r = autofillStudio(book(0), ids(6), { style: "big" });
    // one goes on the cover, five remain for pages
    expect(r.added).toBe(5);
    expect(perPage(r.design)).toEqual([1, 1, 1, 1, 1]);
  });

  it("collage puts three or four photos on each added page", () => {
    const r = autofillStudio(book(0), ids(11), { style: "collage" });
    expect(perPage(r.design).every((n) => n >= 3 && n <= 4) || perPage(r.design).at(-1)! < 3).toBe(true);
    expect(r.placed).toBe(11);
  });

  it("mixed keeps the 1-2-3-2 rhythm", () => {
    const r = autofillStudio(book(0), ids(9), { style: "mixed" });
    expect(perPage(r.design).slice(0, 4)).toEqual([1, 2, 3, 2]);
  });

  it("places every photo exactly once, whatever the style", () => {
    for (const style of ["mixed", "big", "collage"] as const) {
      const r = autofillStudio(book(2), ids(13), { style });
      expect(studioUsedImageIds(r.design).size, style).toBe(13);
    }
  });
});

describe("re-arrange all photos", () => {
  it("lifts photos off the pages and lays them out again in photo order", () => {
    const first = autofillStudio(book(3), ids(6), { style: "big" }).design;
    const order = [...ids(6)].reverse();
    const r = autofillStudio(first, order, { mode: "rearrange", style: "big" });
    expect(r.design.pages.length).toBeGreaterThanOrEqual(3);
    // cover keeps its photo, so the first page now holds the first photo of the new order that is not on the cover
    const onCover = r.design.front.imageId;
    const flat = r.design.pages.flatMap((p) => p.slots.map((s) => s.imageId)).filter(Boolean);
    expect(flat).toEqual(order.filter((id) => id !== onCover));
  });

  it("keeps captions, layouts, page count and the cover photo", () => {
    const start = book(3);
    start.pages[1]!.text = "Etosha at dawn";
    start.front.imageId = "photo-9";
    const r = autofillStudio(start, ids(4), { mode: "rearrange" });
    expect(r.design.pages[1]!.text).toBe("Etosha at dawn");
    expect(r.design.pages[1]!.layoutId).toBe("two-rows");
    expect(r.design.front.imageId).toBe("photo-9");
    expect(r.design.pages.length).toBeGreaterThanOrEqual(3);
  });

  it("does not change the design it was given (so Undo can restore it)", () => {
    const before = book(2);
    const snapshot = JSON.stringify(before);
    autofillStudio(before, ids(5), { mode: "rearrange", style: "collage" });
    expect(JSON.stringify(before)).toBe(snapshot);
  });

  it("fill mode leaves existing photos where they are", () => {
    const filled = autofillStudio(book(2), ids(2)).design;
    const again = autofillStudio(filled, ids(5));
    const stayed = filled.pages.flatMap((p) => p.slots.map((s) => s.imageId)).filter(Boolean);
    const now = again.design.pages.flatMap((p) => p.slots.map((s) => s.imageId)).filter(Boolean);
    expect(now.slice(0, stayed.length)).toEqual(stayed);
  });
});
