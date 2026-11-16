import { describe, expect, it } from "vitest";
import { describeSheet, flipLabel, flipSheets, visibleSheetIndexes } from "./flip-pages";
import { migrateStudio, newStudioPage } from "./studio";

const design = (pageCount: number) => {
  const d = migrateStudio({ title: "Etosha 2026", order: [], layouts: [] });
  return { ...d, pages: Array.from({ length: pageCount }, () => newStudioPage("full")) };
};

describe("flip book sheets", () => {
  it("puts the front cover first and the back cover last", () => {
    const s = flipSheets(design(4));
    expect(s[0]).toEqual({ kind: "front" });
    expect(s[s.length - 1]).toEqual({ kind: "back" });
    expect(s).toHaveLength(6);
  });

  it("keeps the sheet count even by adding one blank page to an odd book", () => {
    expect(flipSheets(design(5)).map((x) => x.kind)).toEqual(["front", "page", "page", "page", "page", "page", "blank", "back"]);
    for (const n of [0, 1, 2, 3, 20, 21]) expect(flipSheets(design(n)).length % 2, String(n)).toBe(0);
  });
});

describe("what is in view", () => {
  it("shows a lone cover, a spread of two pages, or one page when narrow", () => {
    expect(visibleSheetIndexes(0, 10, "landscape")).toEqual([0]);
    expect(visibleSheetIndexes(1, 10, "landscape")).toEqual([1, 2]);
    expect(visibleSheetIndexes(3, 10, "landscape")).toEqual([3, 4]);
    expect(visibleSheetIndexes(9, 10, "landscape")).toEqual([9]);
    expect(visibleSheetIndexes(3, 10, "portrait")).toEqual([3]);
  });

  it("labels the position in words, without counting the covers as pages", () => {
    expect(flipLabel(0, 10, "landscape")).toBe("Front cover");
    expect(flipLabel(1, 10, "landscape")).toBe("Pages 1–2 of 8");
    expect(flipLabel(7, 10, "landscape")).toBe("Pages 7–8 of 8");
    expect(flipLabel(5, 10, "portrait")).toBe("Page 5 of 8");
    expect(flipLabel(9, 10, "landscape")).toBe("Back cover");
  });

  it("never reports a page number past the last numbered page", () => {
    expect(flipLabel(7, 10, "landscape")).not.toContain("9");
  });
});

describe("list view text", () => {
  it("names the covers, counts photos and quotes a shortened caption", () => {
    const d = design(2);
    d.pages[0] = { ...d.pages[0]!, slots: [{ imageId: "a", crop: { x: 50, y: 50, zoom: 1 } }, { imageId: null, crop: { x: 50, y: 50, zoom: 1 } }], text: "First light\non Dune 45" };
    expect(describeSheet(d, { kind: "front" })).toBe("Front cover: Etosha 2026");
    expect(describeSheet(d, { kind: "page", index: 0 })).toBe("Page 1: 1 photo, caption “First light on Dune 45”");
    expect(describeSheet(d, { kind: "page", index: 1 })).toBe("Page 2: no photos");
    expect(describeSheet(d, { kind: "blank" })).toBe("Blank page");
    expect(describeSheet(d, { kind: "back" })).toBe("Back cover");
  });
});
