import { describe, expect, it } from "vitest";
import { arrangeDesign } from "./auto-arrange";
import { getLayout } from "./layouts";
import { migrateStudio, newStudioPage, studioUsedImageIds, type StudioDesign } from "./studio";
import { MAX_PAGES } from "@/lib/catalog";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `photo-${i + 1}`);
const sizesFor = (list: string[]) => Object.fromEntries(list.map((id, i) => [id, i % 3 === 0 ? { width: 3000, height: 4000 } : { width: 4000, height: 3000 }]));
const book = (pages: number): StudioDesign => {
  const base = migrateStudio({ title: "Test", order: [], layouts: [] });
  return { ...base, pages: Array.from({ length: pages }, () => newStudioPage("two-rows", [])) };
};
const flat = (d: StudioDesign) => d.pages.flatMap((p) => p.slots.map((s) => s.imageId)).filter(Boolean);

describe("arrangeDesign (fill)", () => {
  it("places every photo once, in order, and the cover takes the first", () => {
    const list = ids(24);
    const r = arrangeDesign(book(0), list, sizesFor(list));
    expect(r.design.front.imageId).toBe("photo-1");
    expect(flat(r.design)).toEqual(list.slice(1));
    expect(r.placed).toBe(24);
    expect(r.unplaced).toBe(0);
    expect(studioUsedImageIds(r.design).size).toBe(24);
  });

  it("changes layouts of empty pages to suit the photos and keeps page text, colour and clip art", () => {
    const list = ids(5);
    const d = book(2);
    d.pages[0]!.text = "Etosha at dawn";
    d.pages[0]!.background = "sage";
    d.pages[1]!.items = [{ id: "c1", kind: "decoration", decoration: "star" } as never];
    const r = arrangeDesign(d, list, sizesFor(list));
    expect(r.design.pages[0]!.text).toBe("Etosha at dawn");
    expect(r.design.pages[0]!.background).toBe("sage");
    expect(getLayout(r.design.pages[0]!.layoutId).text).toBeDefined();
    expect(r.design.pages[1]!.items).toEqual(d.pages[1]!.items);
    for (const p of r.design.pages) expect(p.slots.length).toBe(getLayout(p.layoutId).slots.length);
  });

  it("adds pages two at a time so spreads stay aligned", () => {
    const list = ids(12);
    for (const n of [0, 2, 4]) {
      const r = arrangeDesign(book(n), list, sizesFor(list), { style: "big" });
      expect(r.design.pages.length % 2).toBe(0);
      expect(r.added).toBeGreaterThan(0);
    }
  });

  it("never passes MAX_PAGES and reports the photos left over", () => {
    const list = ids(300);
    const r = arrangeDesign(book(90), list, sizesFor(list), { style: "big" });
    expect(r.design.pages.length).toBeLessThanOrEqual(MAX_PAGES);
    expect(r.unplaced).toBeGreaterThan(0);
    expect(r.placed + r.unplaced).toBe(300);
  });

  it("fills the empty spots of a page the customer already worked on and leaves its photos alone", () => {
    const d = book(2);
    d.pages[0] = newStudioPage("grid-4", ["mine"]);
    const list = ["mine", ...ids(3)];
    const r = arrangeDesign(d, list, sizesFor(list));
    expect(r.design.pages[0]!.layoutId).toBe("grid-4");
    // photo-1 goes on the cover, the next two fill the empty spots in order
    expect(r.design.pages[0]!.slots.map((s) => s.imageId)).toEqual(["mine", "photo-2", "photo-3", null]);
  });

  it("does not change the design it was given", () => {
    const d = book(3);
    const before = JSON.stringify(d);
    arrangeDesign(d, ids(9), sizesFor(ids(9)));
    expect(JSON.stringify(d)).toBe(before);
  });

  it("asks for a smart crop only where the frame is a very different shape", () => {
    const r = arrangeDesign(book(0), ["wide", "tall"], { wide: { width: 6000, height: 2000 }, tall: { width: 2000, height: 6000 } }, { style: "big" });
    expect(r.focusRequests.every((f) => f.aspect > 0)).toBe(true);
    const crops = r.design.pages.flatMap((p) => p.slots.map((s) => s.crop));
    expect(crops.every((c) => c.zoom === 1)).toBe(true);
  });

  it("uses the remembered focal point", () => {
    const r = arrangeDesign(book(0), ["a", "wide"], { a: { width: 4000, height: 3000 }, wide: { width: 6000, height: 2000 } }, { style: "big", focus: () => ({ x: 10, y: 50, zoom: 1 }) });
    const slot = r.design.pages[0]!.slots[0]!;
    expect(slot.imageId).toBe("wide");
    expect(slot.crop).toEqual({ x: 10, y: 50, zoom: 1 });
  });
});

describe("arrangeDesign (rearrange)", () => {
  it("lays all photos out again in photo order, keeping cover photo, captions and page count", () => {
    const list = ids(10);
    const first = arrangeDesign(book(3), list, sizesFor(list), { style: "big" }).design;
    first.pages[1]!.text = "Keep me";
    const reversed = [...list].reverse();
    const r = arrangeDesign(first, reversed, sizesFor(list), { mode: "rearrange", style: "big" });
    expect(r.design.front.imageId).toBe("photo-1");
    expect(flat(r.design)).toEqual(reversed.filter((id) => id !== "photo-1"));
    expect(r.design.pages.some((p) => p.text === "Keep me")).toBe(true);
    expect(r.design.pages.length).toBeGreaterThanOrEqual(first.pages.length);
  });
});
