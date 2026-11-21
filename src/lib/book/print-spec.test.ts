import { describe, expect, it } from "vitest";
import { clampBleed, DEFAULT_BLEED_MM, isPrintSize, printSequence, resolveSpine, sheetLabel, sheetSize } from "./print-spec";

describe("print sheets", () => {
  it("adds the bleed to both sides of the trim size and says how much the artwork grows", () => {
    expect(sheetSize("square-20", 3)).toEqual({ trimMm: 200, bleedMm: 3, sheetMm: 206, scale: 206 / 200 });
    expect(sheetSize("square-30", 0)).toEqual({ trimMm: 300, bleedMm: 0, sheetMm: 300, scale: 1 });
  });

  it("falls back to the smallest square size for anything unknown", () => {
    expect(sheetSize(undefined, 3).trimMm).toBe(200);
    expect(sheetSize("landscape-a4", 3).trimMm).toBe(200);
    expect(isPrintSize("square-30")).toBe(true);
    expect(isPrintSize("landscape-a4")).toBe(false);
  });

  it("keeps the bleed sensible", () => {
    expect(clampBleed("nope")).toBe(DEFAULT_BLEED_MM);
    expect(clampBleed(-4)).toBe(0);
    expect(clampBleed(50)).toBe(10);
    expect(clampBleed(2.74)).toBe(2.5);
  });

  it("prints the front cover, every page in order, then the back cover", () => {
    const seq = printSequence({ pages: [{}, {}, {}] as never });
    expect(seq).toHaveLength(5);
    expect(seq[0]).toEqual({ kind: "front" });
    expect(seq[4]).toEqual({ kind: "back" });
    expect(seq.map(sheetLabel)).toEqual(["Front cover", "Page 1", "Page 2", "Page 3", "Back cover"]);
    expect(printSequence({ pages: [] })).toHaveLength(2);
  });

  it("resolves the spine like the preview: own wording/colour, else cover title/colour", () => {
    const front = { title: " Our Namibia ", colour: "sage" } as never;
    expect(resolveSpine({ front })).toEqual({ text: "Our Namibia", colour: "sage", usesCoverColour: true });
    expect(resolveSpine({ front, spine: { text: " Etosha 2025 ", colour: "ink" } })).toEqual({ text: "Etosha 2025", colour: "ink", usesCoverColour: false });
  });
});
