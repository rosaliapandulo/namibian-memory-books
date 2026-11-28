import { describe, expect, it } from "vitest";
import { FONT_LIBRARY } from "@/lib/book/fonts";
import { PRINT_CONTRACT } from "@/lib/print/contract";
import { getTextStyle, minCqwForTrim, STYLE_IDS, TEXT_STYLES, fontOfStyle } from "./styles";

/** The planned 15 x 15 cm trim (roadmap B1) is smaller than anything on sale today; presets must work there too. */
const SMALLEST_TRIM_MM = Math.min(150, ...PRINT_CONTRACT.trims.map((t) => t.widthMm));

const range = (weights: string): [number, number] => {
  const nums = weights.split(/[-,]/).map((n) => Number(n.trim()));
  return [Math.min(...nums), Math.max(...nums)];
};

describe("magazine text styles", () => {
  it("has one preset for every style the panel offers", () => {
    expect(TEXT_STYLES.map((s) => s.id)).toEqual([...STYLE_IDS]);
    expect(STYLE_IDS).toEqual(expect.arrayContaining(["masthead", "cover-line", "kicker", "headline", "standfirst", "body", "pull-quote", "caption", "running-head", "folio"]));
  });

  it("uses only fonts from the registry, in a weight and style the family offers", () => {
    for (const s of TEXT_STYLES) {
      const f = FONT_LIBRARY.find((x) => x.id === s.fontId);
      expect(f, `${s.id} font ${s.fontId}`).toBeDefined();
      const [lo, hi] = range(f!.weights);
      expect(s.weight, `${s.id} weight`).toBeGreaterThanOrEqual(lo);
      expect(s.weight, `${s.id} weight`).toBeLessThanOrEqual(hi);
      if (s.italic) expect(f!.italic, `${s.id} italic needs a real italic face`).toBe(true);
      expect(fontOfStyle(s)).toBe(f);
    }
  });

  it("keeps every size at or above the print contract minimum at the smallest trim", () => {
    const min = minCqwForTrim(SMALLEST_TRIM_MM, PRINT_CONTRACT.minTextPt);
    for (const s of TEXT_STYLES) expect(s.size, s.id).toBeGreaterThanOrEqual(min);
  });

  it("is set in plain, sane numbers", () => {
    for (const s of TEXT_STYLES) {
      expect(s.leading).toBeGreaterThan(0.8);
      expect(s.leading).toBeLessThan(2);
      expect(Math.abs(s.tracking)).toBeLessThan(0.5);
    }
  });

  it("falls back to body text for an unknown id", () => {
    expect(getTextStyle("nonsense").id).toBe("body");
    expect(getTextStyle(undefined).id).toBe("body");
  });

  it("makes the body text justified and the masthead the biggest style", () => {
    expect(getTextStyle("body").align).toBe("justify");
    expect(Math.max(...TEXT_STYLES.map((s) => s.size))).toBe(getTextStyle("masthead").size);
  });
});
