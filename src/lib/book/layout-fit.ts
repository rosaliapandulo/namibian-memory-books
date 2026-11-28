import type { LayoutDef } from "./types";
import type { Trim } from "./trims";

/** A photo space smaller than this on either side (mm) is too small to hold a picture. */
export const MIN_SLOT_MM = 15;
/** A photo space longer than this many times its short side is a sliver, not a picture. */
export const MAX_SLOT_RATIO = 6;
/** Caption sizes the page renderer uses (BookPage.tsx): body caption and words-only page, in percent of the page width, and its line height. */
const CAPTION_CQW = 3.6, TEXT_PAGE_CQW = 6.5, CAPTION_LEADING = 1.375;

/**
 * Layouts are percent of the page, so a trim changes their real size in millimetres. This lists every layout that
 * would be unusable on a trim: a photo space that is too small or a sliver, or a caption box too short for one line of its text.
 * An empty list means every layout still works on every trim given.
 */
export function layoutFitProblems(layouts: readonly LayoutDef[], trims: readonly Pick<Trim, "id" | "widthMm" | "heightMm">[]): string[] {
  const out: string[] = [];
  for (const t of trims) {
    for (const l of layouts) {
      l.slots.forEach((s, i) => {
        const w = (s.w / 100) * t.widthMm, h = (s.h / 100) * t.heightMm;
        if (Math.min(w, h) < MIN_SLOT_MM) out.push(`${t.id} ${l.id}: photo space ${i + 1} is ${w.toFixed(0)} x ${h.toFixed(0)} mm, too small`);
        else if (Math.max(w, h) / Math.min(w, h) > MAX_SLOT_RATIO) out.push(`${t.id} ${l.id}: photo space ${i + 1} is ${w.toFixed(0)} x ${h.toFixed(0)} mm, a sliver`);
      });
      if (l.text) {
        const fontMm = ((l.slots.length === 0 ? TEXT_PAGE_CQW : CAPTION_CQW) / 100) * t.widthMm;
        const boxH = (l.text.h / 100) * t.heightMm;
        if (boxH < fontMm * CAPTION_LEADING) out.push(`${t.id} ${l.id}: caption box is ${boxH.toFixed(0)} mm high, less than one line (${(fontMm * CAPTION_LEADING).toFixed(0)} mm)`);
      }
    }
  }
  return out;
}

/** The layouts a trim can use well. A layout is left out of the picker for a trim where one of its spaces would be a sliver or too small. */
export function layoutsForTrim<T extends LayoutDef>(layouts: readonly T[], trim: Pick<Trim, "id" | "widthMm" | "heightMm">, keep: readonly string[] = []): T[] {
  return layouts.filter((l) => keep.includes(l.id) || layoutFitProblems([l], [trim]).length === 0);
}
