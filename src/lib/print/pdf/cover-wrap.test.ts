import { describe, expect, it } from "vitest";
import { coverWrapLayout } from "./cover-wrap";
import { coverWrapSize } from "../contract";

describe("coverWrapLayout", () => {
  it("20 page hardcover 20 cm: spine 4.3, flat trim 434.3 x 230, sheet 440.3 x 236 (the contract size)", () => {
    const c = coverWrapLayout("square-20", 20, "hardcover", 3);
    expect(c.spineMm).toBe(4.3);
    expect(c.trimWidthMm).toBeCloseTo(434.3, 6);
    expect(c.trimHeightMm).toBe(230);
    expect(c.sheetWidthMm).toBeCloseTo(440.3, 6);
    expect(c.sheetHeightMm).toBe(236);
    const ref = coverWrapSize("square-20", 20, "hardcover");
    expect(c.sheetWidthMm).toBeCloseTo(ref.widthMm, 6);
    expect(c.sheetHeightMm).toBeCloseTo(ref.heightMm, 6);
  });

  it("lays out back, spine and front left to right with the wrap around them", () => {
    const c = coverWrapLayout("square-20", 20, "hardcover", 3);
    expect(c.back).toEqual({ x: 15, y: 15, w: 200, h: 200 });
    expect(c.spine).toEqual({ x: 215, y: 15, w: 4.3, h: 200 });
    expect(c.front.x).toBeCloseTo(219.3, 6);
    expect(c.front.x + c.front.w + c.wrapMm).toBeCloseTo(c.trimWidthMm, 6);
    expect(c.foldXsMm).toEqual([15, 215, c.front.x, c.front.x + 200]);
  });

  it("100 page softcover 30 cm: spine 6.5, sheet 612.5 x 306, no wrap, two fold marks", () => {
    const c = coverWrapLayout("square-30", 100, "softcover", 3);
    expect(c.spineMm).toBe(6.5);
    expect(c.sheetWidthMm).toBeCloseTo(612.5, 6);
    expect(c.sheetHeightMm).toBe(306);
    expect(c.wrapMm).toBe(0);
    expect(c.back.x).toBe(0);
    expect(c.foldXsMm).toEqual([300, 306.5]);
  });

  it("12 page hardcover 15 cm children: spine 3.8, sheet 339.8 x 186", () => {
    const c = coverWrapLayout("square-15", 12, "hardcover", 3, "children");
    expect(c.spineMm).toBe(3.8);
    expect(c.sheetWidthMm).toBeCloseTo(339.8, 6);
    expect(c.sheetHeightMm).toBe(186);
  });

  it("16 page hardcover A5 portrait: spine 4, sheet 336 x 246", () => {
    const c = coverWrapLayout("a5-portrait", 16, "hardcover", 3, "children");
    expect(c.spineMm).toBe(4);
    expect(c.sheetWidthMm).toBeCloseTo(336, 6);
    expect(c.sheetHeightMm).toBe(246);
  });

  it("32 page softcover A5 landscape: spine 2.1, sheet 428.1 x 154", () => {
    const c = coverWrapLayout("a5-landscape", 32, "softcover", 3, "children");
    expect(c.spineMm).toBe(2.1);
    expect(c.sheetWidthMm).toBeCloseTo(428.1, 6);
    expect(c.sheetHeightMm).toBe(154);
  });

  it("rounds a page count up to the printed count (18 pages print as 20)", () => {
    const c = coverWrapLayout("square-20", 18, "hardcover", 3);
    expect(c.printedPages).toBe(20);
    expect(c.spineMm).toBe(4.3);
  });

  it("the page spec carries the folds for the marks", () => {
    const c = coverWrapLayout("square-20", 20, "hardcover", 3);
    expect(c.spec.foldXsMm).toBe(c.foldXsMm);
    expect(c.spec.trimWidthMm).toBe(c.trimWidthMm);
  });
});
