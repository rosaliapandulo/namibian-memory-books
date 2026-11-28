import { describe, expect, it } from "vitest";
import { SIZES } from "@/lib/catalog";
import { sizeOutline } from "./size-outline";

describe("sizeOutline", () => {
  it("draws every size to one common scale, the biggest edge being 100%", () => {
    const grand = sizeOutline(SIZES.find((s) => s.id === "square-30")!);
    expect(grand).toEqual({ widthCm: 30, heightCm: 30, widthPct: 100, heightPct: 100 });
    const classic = sizeOutline(SIZES.find((s) => s.id === "square-20")!);
    expect(classic.widthPct).toBeCloseTo(66.67, 1);
    expect(classic.heightPct).toBeCloseTo(66.67, 1);
  });

  it("reads width and height from the dimensions text, so landscape is wider than tall", () => {
    const land = sizeOutline(SIZES.find((s) => s.id === "landscape-a4")!);
    const port = sizeOutline(SIZES.find((s) => s.id === "portrait-a4")!);
    expect(land.widthCm).toBe(29.7);
    expect(land.heightCm).toBe(21);
    expect(port.widthCm).toBe(21);
    expect(port.heightCm).toBe(29.7);
  });

  it("keeps every outline inside the box and in the size's own aspect ratio", () => {
    for (const s of SIZES) {
      const o = sizeOutline(s);
      expect(o.widthPct).toBeLessThanOrEqual(100);
      expect(o.heightPct).toBeLessThanOrEqual(100);
      expect(o.widthPct / o.heightPct).toBeCloseTo(s.aspect, 2);
    }
  });
});
