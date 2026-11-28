import { describe, expect, it } from "vitest";
import { isValidPageCount } from "@/lib/catalog";
import { STUDIO_ORDER_SIZES, blankPagesNote, printedPageCount } from "./cloud-save";

describe("printedPageCount", () => {
  it("pads short books to the minimum", () => {
    expect(printedPageCount(1)).toBe(20);
    expect(printedPageCount(20)).toBe(20);
  });
  it("rounds up to the next allowed step", () => {
    expect(printedPageCount(21)).toBe(30);
    expect(printedPageCount(99)).toBe(100);
    for (let n = 0; n <= 100; n++) expect(isValidPageCount(printedPageCount(n)!)).toBe(true);
  });
  it("refuses books longer than the maximum", () => {
    expect(printedPageCount(101)).toBeNull();
  });
  it("offers every page shape the editor lays out, and not the A4 sizes", () => {
    expect(STUDIO_ORDER_SIZES).toEqual(["square-20", "square-30", "square-15", "a5-portrait", "a5-landscape"]);
  });
  it("rounds a children's book up to 12, 16, 24 or 32 pages", () => {
    expect([0, 1, 12, 13, 16, 17, 24, 25, 32].map((n) => printedPageCount(n, "children"))).toEqual([12, 12, 12, 16, 16, 24, 24, 32, 32]);
    expect(printedPageCount(33, "children")).toBeNull();
  });
  it("says how many blank pages a children's book will have", () => {
    expect(blankPagesNote(10, "children")).toMatchObject({ printed: 12, blank: 2 });
    expect(blankPagesNote(12, "children")).toBeNull();
    expect(blankPagesNote(17, "children")).toMatchObject({ printed: 24, blank: 7 });
  });
});
