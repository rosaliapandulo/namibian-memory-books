import { describe, expect, it } from "vitest";
import {
  DEFAULT_TRIM_ID, PAGE_COUNTS, TRIMS, describeCounts, isAllowedCount, pageCountsForTrim, printedCountFor, resolveKind, trimAspect, trimById, trimDimensions, trimsForKind,
} from "./trims";

describe("trim data", () => {
  it("lists the owner's five shapes with exact millimetres", () => {
    expect(TRIMS.map((t) => [t.id, t.widthMm, t.heightMm, t.orientation])).toEqual([
      ["square-20", 200, 200, "square"],
      ["square-30", 300, 300, "square"],
      ["square-15", 150, 150, "square"],
      ["a5-portrait", 148, 210, "portrait"],
      ["a5-landscape", 210, 148, "landscape"],
    ]);
  });
  it("has unique ids and an orientation that matches the numbers", () => {
    expect(new Set(TRIMS.map((t) => t.id)).size).toBe(TRIMS.length);
    for (const t of TRIMS) {
      expect(t.orientation).toBe(t.widthMm === t.heightMm ? "square" : t.widthMm > t.heightMm ? "landscape" : "portrait");
      expect(t.kinds.length).toBeGreaterThan(0);
    }
  });
  it("gives the page aspect, and the default shape for anything unknown", () => {
    expect(trimAspect("square-15")).toBe(1);
    expect(trimAspect("a5-landscape")).toBeCloseTo(210 / 148, 6);
    expect(trimAspect("a5-portrait")).toBeCloseTo(148 / 210, 6);
    expect(trimById(undefined).id).toBe(DEFAULT_TRIM_ID);
    expect(trimById("landscape-a4").id).toBe("square-20");
    expect(trimAspect(null)).toBe(1);
  });
  it("writes dimensions in centimetres", () => {
    expect(trimDimensions(trimById("square-15"))).toBe("15 × 15 cm");
    expect(trimDimensions(trimById("a5-portrait"))).toBe("14.8 × 21 cm");
    expect(trimDimensions(trimById("a5-landscape"))).toBe("21 × 14.8 cm");
    expect(trimDimensions(trimById("square-30"))).toBe("30 × 30 cm");
  });
});

describe("page counts per kind", () => {
  it("keeps photo books at 20 to 100 in tens and children's books at 12, 16, 24, 32", () => {
    expect(PAGE_COUNTS.photo).toEqual([20, 30, 40, 50, 60, 70, 80, 90, 100]);
    expect(PAGE_COUNTS.children).toEqual([12, 16, 24, 32]);
  });
  it("rounds up to the next allowed count and refuses a longer book", () => {
    const c = PAGE_COUNTS.children;
    expect([0, 1, 12, 13, 16, 17, 24, 25, 32].map((n) => printedCountFor(c, n))).toEqual([12, 12, 12, 16, 16, 24, 24, 32, 32]);
    expect(printedCountFor(c, 33)).toBeNull();
    const p = PAGE_COUNTS.photo;
    expect([0, 20, 21, 99, 100].map((n) => printedCountFor(p, n))).toEqual([20, 20, 30, 100, 100]);
    expect(printedCountFor(p, 101)).toBeNull();
    expect(printedCountFor(c, Number.NaN)).toBeNull();
  });
  it("checks a count", () => {
    expect([12, 16, 24, 32].every((n) => isAllowedCount(PAGE_COUNTS.children, n))).toBe(true);
    expect([0, 8, 20, 28, 36].some((n) => isAllowedCount(PAGE_COUNTS.children, n))).toBe(false);
    expect(isAllowedCount(PAGE_COUNTS.photo, 12)).toBe(false);
    expect(isAllowedCount(PAGE_COUNTS.photo, 20.5)).toBe(false);
  });
  it("lets only the shapes that allow a kind carry it", () => {
    expect(trimsForKind("photo").map((t) => t.id)).toEqual(["square-20", "square-30"]);
    expect(trimsForKind("children").map((t) => t.id)).toEqual(["square-20", "square-30", "square-15", "a5-portrait", "a5-landscape"]);
    expect(pageCountsForTrim("a5-portrait", "photo")).toEqual([]);
    expect(pageCountsForTrim("a5-portrait", "children")).toEqual([12, 16, 24, 32]);
    expect(pageCountsForTrim("square-20", "photo")).toHaveLength(9);
  });
  it("resolves the kind of a design", () => {
    expect(resolveKind("square-20")).toBe("photo");
    expect(resolveKind("square-20", "children")).toBe("children");
    expect(resolveKind("a5-landscape", "photo")).toBe("children");
    expect(resolveKind(undefined, "nonsense")).toBe("photo");
  });
  it("says counts in plain words", () => {
    expect(describeCounts(PAGE_COUNTS.children)).toBe("12, 16, 24 or 32");
    expect(describeCounts(PAGE_COUNTS.photo)).toBe("20 to 100 in steps of 10");
  });
});

describe("book limits", () => {
  it("gives photo books 20 to 100 and children's books 12 to 32", async () => {
    const { bookLimits } = await import("./trims");
    expect(bookLimits({})).toMatchObject({ min: 20, max: 100, kind: "photo" });
    expect(bookLimits({ sizeId: "square-20", kind: "children" })).toMatchObject({ min: 12, max: 32, kind: "children" });
    expect(bookLimits({ sizeId: "a5-portrait" })).toMatchObject({ min: 12, max: 32, kind: "children" });
    expect(bookLimits({ sizeId: "square-30", kind: "photo" }).max).toBe(100);
  });
});

describe("kind from a page count", () => {
  it("tells the two kinds apart because their counts never overlap", async () => {
    const { kindForPages } = await import("./trims");
    expect(PAGE_COUNTS.photo.some((n) => PAGE_COUNTS.children.includes(n))).toBe(false);
    expect(kindForPages("square-20", 20)).toBe("photo");
    expect(kindForPages("square-20", 24)).toBe("children");
    expect(kindForPages("square-30", 12)).toBe("children");
    expect(kindForPages("a5-landscape", 16)).toBe("children");
    expect(kindForPages("a5-landscape", 20)).toBe("children");
    expect(kindForPages("square-20", 21)).toBe("photo");
  });
});
