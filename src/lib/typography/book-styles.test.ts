import { describe, expect, it } from "vitest";
import { FONT_LIBRARY } from "@/lib/book/fonts";
import { TRIMS } from "@/lib/book/trims";
import { PRINT_CONTRACT } from "@/lib/print/contract";
import { wantsHyphens } from "./book-flow";
import { newCoverItem } from "@/lib/book/studio";
import { BOOK_STYLES, BOOK_STYLE_IDS, STYLE_FOR_KIND, bookFrameDefaults, getBookStyle, isBookStyleId } from "./book-styles";
import { fontOfStyle, getTextStyle, minCqwForTrim } from "./styles";

const range = (weights: string): [number, number] => { const n = weights.split(/[-,]/).map((x) => Number(x.trim())); return [Math.min(...n), Math.max(...n)]; };
const SERIFS = ["lora", "source-serif-4", "eb-garamond"];
/** A5 portrait is the narrowest trim a text book can use; the photo trims (20 cm and up) are wider. */
const NARROWEST = Math.min(148, ...TRIMS.filter((t) => t.kinds.includes("photo")).map((t) => t.widthMm));

describe("text book styles", () => {
  it("has one style for every id, with plain names and hints", () => {
    expect(BOOK_STYLES.map((s) => s.id)).toEqual([...BOOK_STYLE_IDS]);
    expect(new Set(BOOK_STYLE_IDS).size).toBe(BOOK_STYLE_IDS.length);
    for (const s of BOOK_STYLES) {
      expect(s.name, s.id).toMatch(/^[A-Za-z][A-Za-z ]+$/);
      expect(s.hint, s.id).not.toMatch(/—|–/);
      expect(isBookStyleId(s.id)).toBe(true);
    }
    expect(isBookStyleId("body")).toBe(false);
  });

  it("uses book serifs from the registry, in a weight the family offers", () => {
    for (const s of BOOK_STYLES) {
      const f = FONT_LIBRARY.find((x) => x.id === s.fontId);
      expect(f, `${s.id} font ${s.fontId}`).toBeDefined();
      expect(SERIFS, s.id).toContain(s.fontId);
      const [lo, hi] = range(f!.weights);
      expect(s.weight, s.id).toBeGreaterThanOrEqual(lo);
      expect(s.weight, s.id).toBeLessThanOrEqual(hi);
      if (s.italic) expect(f!.italic, s.id).toBe(true);
      expect(fontOfStyle(s)).toBe(f);
    }
  });

  it("keeps every size at or above the print minimum on the narrowest trim", () => {
    const min = minCqwForTrim(NARROWEST, PRINT_CONTRACT.minTextPt);
    for (const s of BOOK_STYLES) expect(s.size, s.id).toBeGreaterThanOrEqual(min);
    expect(getBookStyle("book-footnote").size).toBeGreaterThanOrEqual(min);
  });

  it("sets body text justified and hyphenated, notes and headings plain", () => {
    expect(getBookStyle("book-body").align).toBe("justify");
    const body = { ...newCoverItem("text", bookFrameDefaults("book-body")) };
    expect(wantsHyphens(body)).toBe(true);
    for (const id of ["book-chapter-title", "book-footnote", "book-list"] as const) expect(getBookStyle(id).hyphenate, id).toBe(false);
    expect(getBookStyle("book-chapter-title").size).toBeGreaterThan(getBookStyle("book-section").size);
    expect(getBookStyle("book-section").size).toBeGreaterThan(getBookStyle("book-subheading").size);
    expect(getBookStyle("book-subheading").size).toBeGreaterThan(getBookStyle("book-body").size);
  });

  it("is found through the same lookup as every other style", () => {
    for (const id of BOOK_STYLE_IDS) expect(getTextStyle(id).id).toBe(id);
  });

  it("maps every Word paragraph kind to a book style", () => {
    for (const style of Object.values(STYLE_FOR_KIND)) expect(isBookStyleId(style)).toBe(true);
    expect(STYLE_FOR_KIND.heading1).toBe("book-chapter-title");
    expect(STYLE_FOR_KIND.body).toBe("book-body");
  });
});
