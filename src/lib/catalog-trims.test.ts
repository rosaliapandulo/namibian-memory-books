import { describe, expect, it } from "vitest";
import { MAX_PAGES, MIN_PAGES, PAGE_OPTIONS, PAGE_STEP, SIZES, bookPriceCents, getSize, isValidPageCount, orderTotals, printedPagesFor, printedPagesForDesign, startingPriceCents } from "./catalog";
import { TRIMS, trimAspect, trimDimensions } from "./book/trims";

describe("catalogue sizes for the page shapes", () => {
  it("has a size for every trim, with the trim's own name, dimensions and aspect", () => {
    for (const t of TRIMS) {
      const s = getSize(t.id)!;
      expect(s, t.id).toBeDefined();
      expect(s.name).toBe(t.name);
      expect(s.dimensions).toBe(trimDimensions(t));
      expect(s.aspect).toBeCloseTo(trimAspect(t.id), 9);
      expect(s.kinds).toEqual(t.kinds);
    }
  });
  it("lists the three new children's trims with exact dimensions", () => {
    expect(["square-15", "a5-portrait", "a5-landscape"].map((id) => getSize(id)!.dimensions)).toEqual(["15 × 15 cm", "14.8 × 21 cm", "21 × 14.8 cm"]);
    expect(getSize("a5-landscape")!.aspect).toBeGreaterThan(1);
    expect(getSize("a5-portrait")!.aspect).toBeLessThan(1);
  });
  it("invents no price for the new sizes", () => {
    for (const id of ["square-15", "a5-portrait", "a5-landscape"]) {
      const s = getSize(id)!;
      expect(s.basePriceCents).toBeUndefined();
      expect(s.extraPer10PagesCents).toBeUndefined();
    }
    // the placeholder prices of the older sizes are untouched, and the cheapest start is still from them
    expect(getSize("square-20")!.basePriceCents).toBe(45000);
    expect(startingPriceCents()).toBe(45000);
  });
  it("keeps the photo book page rule: 20 to 100 in tens", () => {
    expect([MIN_PAGES, MAX_PAGES, PAGE_STEP]).toEqual([20, 100, 10]);
    expect(PAGE_OPTIONS).toEqual([20, 30, 40, 50, 60, 70, 80, 90, 100]);
    expect(isValidPageCount(12)).toBe(false);
  });
  it("takes a page count per kind", () => {
    expect([12, 16, 24, 32].every((n) => isValidPageCount(n, "children"))).toBe(true);
    expect([20, 30, 100, 0, 8].some((n) => isValidPageCount(n, "children"))).toBe(false);
    expect([5, 12, 13, 25, 32, 33].map((n) => printedPagesFor(n, "children"))).toEqual([12, 12, 16, 32, 32, null]);
  });
  it("works out the printed pages of a design from its shape and kind", () => {
    const pages = (n: number) => Array.from({ length: n }, () => ({}));
    expect(printedPagesForDesign({ pages: pages(21) })).toBe(30);
    expect(printedPagesForDesign({ pages: pages(13), sizeId: "a5-portrait" })).toBe(16);
    expect(printedPagesForDesign({ pages: pages(13), sizeId: "square-20", kind: "children" })).toBe(16);
    expect(printedPagesForDesign({ pages: pages(33), sizeId: "square-15" })).toBeNull();
  });
  it("prices a new size at 0 in the placeholder table, so no price is invented", () => {
    expect(bookPriceCents({ size: "a5-portrait", cover: "softcover", pages: 16 })).toBe(0);
    expect(() => bookPriceCents({ size: "a5-portrait", cover: "softcover", pages: 20 })).toThrow(/Invalid page count/);
    expect(orderTotals([{ size: "square-15", cover: "softcover", pages: 12, quantity: 2 }], "collect").totalCents).toBe(0);
  });
  it("still prices the older sizes exactly", () => {
    expect(bookPriceCents({ size: "square-20", cover: "softcover", pages: 20 })).toBe(45000);
    expect(bookPriceCents({ size: "square-30", cover: "hardcover", pages: 100 })).toBe(89000 + 8 * 12000 + 18000);
    expect(SIZES.length).toBe(7);
  });
});
