import { MARKS, mmToPt, pageBoxes, type PageSpec } from "./boxes";

/** A line in PDF points. */
export type Segment = { x1: number; y1: number; x2: number; y2: number };

/**
 * Crop marks: two short lines at each trim corner, one along each edge, starting outside the bleed so they never print in it.
 * 8 segments. Cover files also get a short mark top and bottom at every fold (`foldXsMm`).
 */
export function cropMarks(spec: PageSpec): Segment[] {
  const { trim } = pageBoxes(spec);
  const off = mmToPt(Math.max(0, spec.bleedMm) + MARKS.gapMm);
  const len = mmToPt(MARKS.lengthMm);
  const left = trim.x, right = trim.x + trim.w, bottom = trim.y, top = trim.y + trim.h;
  const out: Segment[] = [];
  for (const [x, dx] of [[left, -1], [right, 1]] as const) {
    for (const [y, dy] of [[bottom, -1], [top, 1]] as const) {
      out.push({ x1: x + dx * off, y1: y, x2: x + dx * (off + len), y2: y }); // horizontal, outside the side
      out.push({ x1: x, y1: y + dy * off, x2: x, y2: y + dy * (off + len) }); // vertical, outside the top or bottom
    }
  }
  return out;
}

/** Fold marks of a cover: a short vertical line above and below the page at each fold. */
export function foldMarks(spec: PageSpec): Segment[] {
  const { trim } = pageBoxes(spec);
  const off = mmToPt(Math.max(0, spec.bleedMm) + MARKS.gapMm);
  const len = mmToPt(MARKS.lengthMm);
  const out: Segment[] = [];
  for (const mm of spec.foldXsMm ?? []) {
    const x = trim.x + mmToPt(mm);
    out.push({ x1: x, y1: trim.y - off, x2: x, y2: trim.y - off - len });
    out.push({ x1: x, y1: trim.y + trim.h + off, x2: x, y2: trim.y + trim.h + off + len });
  }
  return out;
}

/** Where the slug text starts: left aligned with the trim, in the band under the marks. Baseline in points. */
export function slugOrigin(spec: PageSpec): { x: number; y: number } {
  const { trim } = pageBoxes(spec);
  const below = mmToPt(Math.max(0, spec.bleedMm) + MARKS.gapMm + MARKS.lengthMm + MARKS.slugBandMm / 2);
  return { x: trim.x, y: trim.y - below - MARKS.slugPt * 0.35 };
}
