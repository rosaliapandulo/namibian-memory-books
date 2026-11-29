import { describe, expect, it } from "vitest";
import { MARKS_AREA_MM, mmToPt, pageBoxes, sheetMmOf } from "./boxes";
import { TRIMS } from "@/lib/book/trims";

describe("pageBoxes", () => {
  it("converts mm to points", () => {
    expect(mmToPt(25.4)).toBeCloseTo(72, 9);
    expect(mmToPt(210)).toBeCloseTo(595.2756, 3);
  });

  it("keeps a 12 mm marks area outside the bleed", () => {
    expect(MARKS_AREA_MM).toBe(12);
  });

  it("20 cm square, 3 mm bleed: exact boxes", () => {
    const b = pageBoxes({ trimWidthMm: 200, trimHeightMm: 200, bleedMm: 3 });
    expect(b.marginMm).toBe(15);
    expect(b.media.w).toBeCloseTo(mmToPt(230), 6);
    expect(b.media.h).toBeCloseTo(651.9685, 3);
    expect(b.trim.x).toBeCloseTo(42.5197, 3);
    expect(b.trim.w).toBeCloseTo(566.9291, 3);
    expect(b.bleed.x).toBeCloseTo(mmToPt(12), 6);
    expect(b.bleed.w).toBeCloseTo(mmToPt(206), 6);
    expect(b.art).toEqual(b.trim);
  });

  it("30 cm square: media is 330 mm", () => {
    const b = pageBoxes({ trimWidthMm: 300, trimHeightMm: 300, bleedMm: 3 });
    expect(b.media.w).toBeCloseTo(mmToPt(330), 6);
    expect(b.bleed.w).toBeCloseTo(mmToPt(306), 6);
  });

  it("A5 landscape 210 x 148: media 240 x 178 mm", () => {
    const b = pageBoxes({ trimWidthMm: 210, trimHeightMm: 148, bleedMm: 3 });
    expect(b.media.w).toBeCloseTo(mmToPt(240), 6);
    expect(b.media.h).toBeCloseTo(mmToPt(178), 6);
    expect(b.trim.h).toBeCloseTo(mmToPt(148), 6);
  });

  it("A5 portrait 148 x 210, 5 mm bleed", () => {
    const b = pageBoxes({ trimWidthMm: 148, trimHeightMm: 210, bleedMm: 5 });
    expect(b.marginMm).toBe(17);
    expect(b.media.w).toBeCloseTo(mmToPt(182), 6);
    expect(b.bleed.h).toBeCloseTo(mmToPt(220), 6);
  });

  it("no bleed: bleed box equals trim box", () => {
    const b = pageBoxes({ trimWidthMm: 150, trimHeightMm: 150, bleedMm: 0 });
    expect(b.bleed).toEqual(b.trim);
    expect(b.media.w).toBeCloseTo(mmToPt(174), 6);
  });

  it("every trim keeps trim inside bleed inside media", () => {
    for (const t of TRIMS) {
      const b = pageBoxes({ trimWidthMm: t.widthMm, trimHeightMm: t.heightMm, bleedMm: 3 });
      expect(b.bleed.x).toBeGreaterThan(b.media.x);
      expect(b.trim.x).toBeGreaterThan(b.bleed.x);
      expect(b.trim.x + b.trim.w).toBeLessThan(b.bleed.x + b.bleed.w);
      expect(b.bleed.x + b.bleed.w).toBeLessThan(b.media.w);
    }
  });

  it("sheetMmOf is trim plus bleed on both sides", () => {
    expect(sheetMmOf({ trimWidthMm: 210, trimHeightMm: 148, bleedMm: 3 })).toEqual({ w: 216, h: 154 });
  });
});
