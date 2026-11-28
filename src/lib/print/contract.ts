import { FONT_LIBRARY } from "@/lib/book/fonts";
import { MAX_PAGES, MIN_PAGES, PAGE_STEP } from "@/lib/catalog";
import { DEFAULT_BLEED_MM, TRIM_MM } from "@/lib/book/print-spec";

/**
 * THE PRINT CONTRACT. Every number a printed book must respect lives in this file, and nowhere else.
 * The printer has not confirmed any of them yet (`unconfirmed: true`), so each value is a common
 * standard (3 mm bleed, a safe zone inside the trim, PDF/X-4 style files) and is marked in
 * `docs/print-contract.md`. When the printer answers, change the numbers here and the tests follow.
 * Every later feature must keep `contract-invariants.test.ts` passing.
 */

/** One trim size the shop can print. A new size is a new row; no rule below changes. */
export interface TrimRow {
  /** Same id as the catalogue and the editor (`sizeId`). */
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  /** Interior page counts the printer accepts: from `min` to `max` in steps of `step`. */
  pageCounts: { min: number; max: number; step: number };
}

const DEFAULT_COUNTS = { min: MIN_PAGES, max: MAX_PAGES, step: PAGE_STEP } as const;

export const PRINT_CONTRACT = {
  /** Bump when any value changes, so a saved check result can be told apart. */
  version: "1.0.0",
  /** True until the print partner has confirmed every value in this object. */
  unconfirmed: true,
  /** Extra picture drawn beyond the trim on every side. Must equal the print page default (a test checks). */
  bleedMm: DEFAULT_BLEED_MM,
  /** Text and anything that must not be cut off stays at least this far inside the trim. */
  safeMarginMm: 5,
  /** Effective resolution (pixels per inch of the printed picture). */
  dpi: {
    /** Below this a picture prints visibly soft: warn. */
    warnBelow: 150,
    /** Below this a full-page picture prints badly blurred: block level. */
    blockBelow: 100,
    /** The number printers ask for. Shown as a note only; nothing is flagged between 150 and 300. */
    ideal: 300,
  },
  /** A picture covering at least this share of the page counts as a full-page photo. */
  fullPageAreaShare: 0.8,
  /** Text smaller than this in print is hard to read (1 pt = 0.3528 mm). */
  minTextPt: 7,
  /** A spine this thin (mm) cannot carry readable wording. */
  minSpineTextMm: 6,
  trims: [
    ...(["square-20", "square-30"] as const).map((id): TrimRow => ({
      id, name: id === "square-20" ? "Classic Square 20 x 20 cm" : "Grand Square 30 x 30 cm",
      widthMm: TRIM_MM[id], heightMm: TRIM_MM[id], pageCounts: { ...DEFAULT_COUNTS },
    })),
  ] as TrimRow[],
  /**
   * ASSUMPTION, printer to confirm: spine width = leaves x thickness of one leaf + the board allowance.
   * A leaf is one sheet, so two pages. 0.13 mm is a typical 150 gsm silk photo paper.
   */
  paper: {
    assumption: "150 gsm silk photo paper, 0.13 mm per leaf (two pages), unconfirmed",
    leafThicknessMm: 0.13,
    /** Added to the page block for the cover boards or the glued cover. */
    boardAllowanceMm: { hardcover: 3, softcover: 0 },
  },
  /** Extra cover material folded round the boards of a hardcover (each side of the whole wrap). */
  coverWrapMm: { hardcover: 15, softcover: 0 },
  /** Fonts must be files we host and the print file can embed. Today's list is the self-hosted library. */
  fonts: {
    rule: "Every font on a page must be self-hosted (public/fonts) so the print file can embed it. No font may load from another site.",
    embeddable: FONT_LIBRARY.map((f) => f.family),
  },
  colour: {
    mode: "RGB",
    note: "Files go to the printer in RGB (sRGB). The printer converts to its press colours, so very bright greens and blues may print duller. CMYK is not produced here.",
  },
  file: {
    standard: "PDF/X-4 style",
    note: "Whether the printer wants PDF/X-4, one cover file or separate covers is unconfirmed. The PDF is built last (roadmap D1).",
  },
} as const;

export type PrintBinding = "hardcover" | "softcover";

export const trimFor = (sizeId: string | undefined): TrimRow => {
  const rows = PRINT_CONTRACT.trims;
  return rows.find((r) => r.id === sizeId) ?? rows[0]!;
};

/** True when `interiorPages` is a count the printer takes as it is (no blank pages added). */
export function isAllowedPageCount(sizeId: string | undefined, interiorPages: number): boolean {
  const { min, max, step } = trimFor(sizeId).pageCounts;
  return Number.isInteger(interiorPages) && interiorPages >= min && interiorPages <= max && (interiorPages - min) % step === 0;
}

/** The printed count a design of `interiorPages` becomes: rounded up to the next allowed step. Null above the maximum. */
export function printedPageCountFor(sizeId: string | undefined, interiorPages: number): number | null {
  const { min, max, step } = trimFor(sizeId).pageCounts;
  const pages = Math.max(min, Math.ceil(interiorPages));
  const printed = min + Math.ceil((pages - min) / step) * step;
  return printed > max ? null : printed;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Spine width in mm for a printed page count. Unconfirmed: see `PRINT_CONTRACT.paper`. */
export function spineWidthMm(printedPages: number, binding: PrintBinding = "hardcover"): number {
  const { leafThicknessMm, boardAllowanceMm } = PRINT_CONTRACT.paper;
  return round1((printedPages / 2) * leafThicknessMm + boardAllowanceMm[binding]);
}

/** The flat size of the whole cover (back, spine, front) including bleed, and the wrap of a hardcover. */
export function coverWrapSize(sizeId: string | undefined, printedPages: number, binding: PrintBinding = "hardcover") {
  const trim = trimFor(sizeId);
  const spine = spineWidthMm(printedPages, binding);
  const margin = PRINT_CONTRACT.bleedMm + PRINT_CONTRACT.coverWrapMm[binding];
  return {
    spineMm: spine,
    widthMm: round1(trim.widthMm * 2 + spine + 2 * margin),
    heightMm: round1(trim.heightMm + 2 * margin),
  };
}
