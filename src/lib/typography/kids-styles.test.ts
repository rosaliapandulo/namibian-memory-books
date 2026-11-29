import { describe, expect, it } from "vitest";
import { FONT_LIBRARY } from "@/lib/book/fonts";
import { PRINT_CONTRACT } from "@/lib/print/contract";
import { TRIMS, trimById } from "@/lib/book/trims";
import { newCoverItem } from "@/lib/book/studio";
import { wantsHyphens } from "./book-flow";
import { bubbleDefaults, kidsFrameDefaults, kidsPresetPatch, panelFrameDefaults, panelPatch } from "./kids-ops";
import { KIDS_STYLES, KIDS_STYLE_IDS, isKidsStyleId } from "./kids-styles";
import { getTextStyle, minCqwForTrim, fontOfStyle } from "./styles";
import { smartTypography } from "./smart";

const SMALLEST_CHILDREN_TRIM = Math.min(...TRIMS.filter((t) => t.kinds.includes("children")).map((t) => t.widthMm));
const range = (weights: string): [number, number] => { const n = weights.split(/[-,]/).map((x) => Number(x.trim())); return [Math.min(...n), Math.max(...n)]; };

describe("children's text styles", () => {
  it("has one style for every id, with plain names and hints", () => {
    expect(KIDS_STYLES.map((s) => s.id)).toEqual([...KIDS_STYLE_IDS]);
    for (const s of KIDS_STYLES) {
      expect(s.name, s.id).toMatch(/^[A-Za-z][A-Za-z ]+$/);
      expect(s.hint, s.id).not.toMatch(/—|–/);
      expect(isKidsStyleId(s.id)).toBe(true);
    }
    expect(isKidsStyleId("body")).toBe(false);
  });

  it("uses only registry fonts, in a weight the family offers (kid-friendly faces)", () => {
    const friendly = ["nunito", "lexend", "atkinson-hyperlegible", "patrick-hand", "caveat"];
    for (const s of KIDS_STYLES) {
      const f = FONT_LIBRARY.find((x) => x.id === s.fontId);
      expect(f, `${s.id} font ${s.fontId}`).toBeDefined();
      expect(friendly, s.id).toContain(s.fontId);
      const [lo, hi] = range(f!.weights);
      expect(s.weight, s.id).toBeGreaterThanOrEqual(lo);
      expect(s.weight, s.id).toBeLessThanOrEqual(hi);
      if (s.italic) expect(f!.italic, s.id).toBe(true);
      expect(fontOfStyle(s)).toBe(f);
    }
  });

  it("keeps every size at or above the children's minimum on the narrowest children's trim (A5 portrait, 148 mm; the 15 cm square is nearly the same)", () => {
    expect(SMALLEST_CHILDREN_TRIM).toBeLessThanOrEqual(150); // A5 portrait (148 mm wide) is a hair narrower than the 15 cm square
    const min = minCqwForTrim(SMALLEST_CHILDREN_TRIM, PRINT_CONTRACT.childrenMinTextPt);
    expect(PRINT_CONTRACT.childrenMinTextPt).toBeGreaterThanOrEqual(14);
    for (const s of KIDS_STYLES) expect(s.size, s.id).toBeGreaterThanOrEqual(min);
  });

  it("never hyphenates, even when a frame has columns or is justified", () => {
    for (const s of KIDS_STYLES) expect(s.hyphenate, s.id).toBe(false);
    const item = { ...newCoverItem("text", kidsFrameDefaults("kid-story")) };
    item.frame = { ...item.frame!, columns: 2, justify: true };
    expect(wantsHyphens(item)).toBe(false);
  });

  it("is set in sane numbers, left aligned story text and centred rhyme", () => {
    for (const s of KIDS_STYLES) { expect(s.leading, s.id).toBeGreaterThan(1); expect(s.leading, s.id).toBeLessThan(2); }
    expect(getTextStyle("kid-story").align).toBe("left");
    expect(getTextStyle("kid-rhyme").align).toBe("center");
    expect(getTextStyle("kid-story").leading).toBeGreaterThanOrEqual(1.4);
    expect(getTextStyle("kid-sound").tilt).toBeLessThan(0);
    expect(Math.max(...KIDS_STYLES.map((s) => s.size))).toBe(getTextStyle("kid-title").size);
  });

  it("keeps the magazine presets working", () => {
    expect(getTextStyle("body").id).toBe("body");
    expect(getTextStyle("nonsense").id).toBe("body");
  });

  it("makes smart quotes for story text", () => {
    expect(smartTypography('She said "hello" and it\'s fun...')).toBe("She said “hello” and it’s fun…");
  });
});

describe("children's text items", () => {
  it("makes a frame of every style, inside the safe area, at the style's own size", () => {
    for (const id of KIDS_STYLE_IDS) {
      const item = newCoverItem("text", kidsFrameDefaults(id));
      expect(item.frame?.preset).toBe(id);
      expect(item.size).toBe(getTextStyle(id).size);
      expect(item.x).toBeGreaterThanOrEqual(5);
      expect(item.x + item.w).toBeLessThanOrEqual(95);
      expect(item.y + item.h).toBeLessThanOrEqual(95);
    }
    expect(newCoverItem("text", kidsFrameDefaults("kid-sound")).rotation).toBe(-6);
  });

  it("puts text on a panel and keeps it readable", () => {
    const item = newCoverItem("text", panelFrameDefaults("ink"));
    expect(item.frame?.panel?.colour).toBe("ink");
    expect(item.colour).toBe("ivory");
    const back = panelPatch({ ...item, colour: "ink" }, { colour: "ink", opacity: 1 });
    expect(back.colour).toBe("ivory");
    expect(panelPatch(item, undefined).frame?.panel).toBeUndefined();
  });

  it("switches style and keeps the panel", () => {
    const item = newCoverItem("text", panelFrameDefaults("sage"));
    const next = kidsPresetPatch(item, "kid-rhyme");
    expect(next.frame?.preset).toBe("kid-rhyme");
    expect(next.frame?.panel?.colour).toBe("sage");
    expect(next.align).toBe("center");
  });

  it("makes a bubble with centred words in the middle", () => {
    const item = newCoverItem("text", bubbleDefaults("thought"));
    expect(item.bubble?.shape).toBe("thought");
    expect(item.frame?.preset).toBe("kid-bubble");
    expect(item.valign).toBe("middle");
    expect(item.align).toBe("center");
    expect(trimById("square-15").widthMm).toBe(150);
  });
});
