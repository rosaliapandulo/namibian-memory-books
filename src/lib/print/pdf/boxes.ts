/**
 * Page box maths for the print PDF. Pure numbers, no PDF library. Millimetres in, PDF points out.
 *
 * A page of the file is, from the outside in:
 *   MediaBox  the whole page: trim + bleed + the marks area (crop marks and the slug line)
 *   BleedBox  trim + bleed on every side (the picture runs to here)
 *   TrimBox   the finished page (where the printer cuts)
 *   ArtBox    the same as the trim: the content that matters
 * PDF coordinates start at the bottom left corner and go up.
 * Every value here follows the print contract, which the printer has not confirmed yet.
 */

export const PT_PER_MM = 72 / 25.4;
export const mmToPt = (mm: number): number => mm * PT_PER_MM;

/** Where the crop marks and the slug line sit, measured outward from the BLEED edge (so marks never print in the bleed). */
export const MARKS = {
  /** Empty gap between the bleed edge and the start of a mark. */
  gapMm: 2,
  /** Length of one mark. */
  lengthMm: 5,
  /** Band below the marks that holds the slug line (book id, DRAFT notice). */
  slugBandMm: 5,
  /** Line weight of a mark, in points. */
  weightPt: 0.25,
  /** Slug text size, in points. */
  slugPt: 6,
} as const;

/** Space outside the bleed edge that the page keeps for marks and slug. */
export const MARKS_AREA_MM = MARKS.gapMm + MARKS.lengthMm + MARKS.slugBandMm;

export type Rect = { x: number; y: number; w: number; h: number };

export type PageSpec = {
  /** Finished page size in mm. For a cover this is the whole flat cover (back, spine, front and any wrap). */
  trimWidthMm: number;
  trimHeightMm: number;
  /** Bleed on every side, mm. */
  bleedMm: number;
  /** Cover only: x positions (mm from the left trim edge) of folds that get a short mark in the margin. */
  foldXsMm?: readonly number[];
};

export type PageBoxes = {
  /** Distance from the MediaBox edge to the trim edge, mm. */
  marginMm: number;
  media: Rect;
  bleed: Rect;
  trim: Rect;
  art: Rect;
};

/** All four boxes in points for one page spec. */
export function pageBoxes(spec: PageSpec): PageBoxes {
  const bleed = Math.max(0, spec.bleedMm);
  const marginMm = bleed + MARKS_AREA_MM;
  const w = mmToPt(spec.trimWidthMm), h = mmToPt(spec.trimHeightMm);
  const m = mmToPt(marginMm), b = mmToPt(bleed);
  const trim: Rect = { x: m, y: m, w, h };
  return {
    marginMm,
    media: { x: 0, y: 0, w: w + 2 * m, h: h + 2 * m },
    bleed: { x: m - b, y: m - b, w: w + 2 * b, h: h + 2 * b },
    trim,
    art: { ...trim },
  };
}

/** Size of the sheet art (trim plus bleed) in mm: what the page picture must cover. */
export const sheetMmOf = (spec: PageSpec) => ({
  w: spec.trimWidthMm + 2 * Math.max(0, spec.bleedMm),
  h: spec.trimHeightMm + 2 * Math.max(0, spec.bleedMm),
});
