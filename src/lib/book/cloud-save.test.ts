import { describe, expect, it } from "vitest";
import { isValidPageCount } from "@/lib/catalog";
import { STUDIO_ORDER_SIZES, printedPageCount } from "./cloud-save";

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
  it("only offers square sizes the editor lays out", () => {
    expect(STUDIO_ORDER_SIZES.every((s) => s.startsWith("square"))).toBe(true);
  });
});
