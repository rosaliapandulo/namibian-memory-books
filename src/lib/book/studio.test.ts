import { describe, expect, it } from "vitest";
import { changeStudioLayout, migrateStudio, placeStudioPhoto, removeStudioPhoto, selectStudioCoverStyle, STUDIO_COVER_STYLES } from "./studio";

const legacy = () => migrateStudio({ title: "Our memories", order: ["a", "b", "c", "d", "e", "f"], layouts: [1, 2, 3] });
describe("Visual studio draft rules", () => {
  it.each(STUDIO_COVER_STYLES)("selecting $name preserves cover content and chosen colour", ({ id }) => {
    const cover = { ...legacy().front, title: "Our memories", subtitle: "Our family", date: "2026", dedication: "For Mum", colour: "sage" as const, imageId: "a" };
    const next = selectStudioCoverStyle(cover, id);
    expect(next.style).toBe(id);
    expect(next).toEqual({ ...cover, style: id, placement: id === "minimal" ? "center" : "bottom" });
  });
  it("retains old titles, photo order and 1/2/3 layouts", () => {
    const design = legacy();
    expect(design.front.title).toBe("Our memories");
    expect(design.pages.map((p) => p.slots.map((s) => s.imageId))).toEqual([["a"], ["b", "c"], ["d", "e", "f"]]);
    expect(design.pages.map((p) => p.layoutId)).toEqual(["full-caption", "two-columns", "feature-left"]);
  });
  it("keeps every photograph when changing a three-photo page to one photo", () => {
    const original = legacy();
    const page = original.pages[2];
    if (!page) throw new Error("Missing fixture page");
    const next = changeStudioLayout(original, page.id, "full");
    expect(next.pages.flatMap((p) => p.slots.map((s) => s.imageId))).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(next.pages).toHaveLength(5);
  });
  it("moves photographs between pages by swapping occupied slots", () => {
    const original = legacy();
    const page = original.pages[1];
    if (!page) throw new Error("Missing fixture page");
    const next = placeStudioPhoto(original, "a", page.id, 0);
    expect(next.pages.map((p) => p.slots.map((s) => s.imageId))).toEqual([["b"], ["a", "c"], ["d", "e", "f"]]);
  });
  it("retains saved covers, captions and added pages when reopened", () => {
    const design = legacy();
    design.back.title = "With love";
    design.front.colour = "sage";
    const page = design.pages[0];
    if (!page) throw new Error("Missing fixture page");
    page.text = "Family holiday";
    expect(migrateStudio({ title: "Our memories", order: [], layouts: [], studio: JSON.parse(JSON.stringify(design)) })).toEqual(design);
  });
  it("keeps caption text and styling when the page layout changes", () => {
    const original = legacy();
    const page = original.pages[0];
    if (!page) throw new Error("Missing fixture page");
    page.text = "Our first holiday ❤️";
    page.textStyle = { font: "script", size: "large", colour: "terracotta", align: "right" };
    const next = changeStudioLayout(original, page.id, "two-columns");
    const moved = next.pages.find((p) => p.id === page.id);
    expect(moved?.text).toBe("Our first holiday ❤️");
    expect(moved?.textStyle).toEqual({ font: "script", size: "large", colour: "terracotta", align: "right" });
  });
  it("removes deleted uploads from both covers and page slots", () => {
    const next = removeStudioPhoto(legacy(), "a");
    expect(next.front.imageId).toBeNull();
    expect(next.pages[0]?.slots[0]?.imageId).toBeNull();
  });
});