import { FONT_LIBRARY } from "@/lib/book/fonts";
import { DEFAULT_BLEED_MM } from "@/lib/book/print-spec";
import { PAGE_COUNTS, TRIMS, isAllowedCount, printedCountFor, resolveKind, trimById, type BookKind } from "@/lib/book/trims";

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
  /** Kinds of book this trim can carry. */
  kinds: readonly BookKind[];
  /** Interior page counts the printer accepts, per kind of book. A kind the trim cannot carry has no entry. */
  pageCounts: Partial<Record<BookKind, readonly number[]>>;
}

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
  /** Text in a children's book is read by small eyes, so the smallest allowed size is much larger (14 pt, the size of a large-print body). */
  childrenMinTextPt: 14,
  /** A spine this thin (mm) cannot carry readable wording. */
  minSpineTextMm: 6,
  /** One row per trim, built from the trim data (src/lib/book/trims.ts). ALL values are unconfirmed until the printer agrees. */
  trims: TRIMS.map((t): TrimRow => ({
    id: t.id, name: `${t.name} ${t.widthMm / 10} x ${t.heightMm / 10} cm`, widthMm: t.widthMm, heightMm: t.heightMm, kinds: t.kinds,
    pageCounts: Object.fromEntries(t.kinds.map((k) => [k, PAGE_COUNTS[k]])),
  })) as TrimRow[],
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
  return rows.find((r) => r.id === sizeId) ?? rows.find((r) => r.id === trimById(undefined).id) ?? rows[0]!;
};

/** The page counts the printer takes for a trim and kind (the kind falls back to what the trim carries). */
export function pageCountsOf(sizeId: string | undefined, kind?: BookKind): readonly number[] {
  const t = trimFor(sizeId);
  return t.pageCounts[resolveKind(t.id, kind)] ?? PAGE_COUNTS.photo;
}

/** True when `interiorPages` is a count the printer takes as it is (no blank pages added). */
export function isAllowedPageCount(sizeId: string | undefined, interiorPages: number, kind?: BookKind): boolean {
  return isAllowedCount(pageCountsOf(sizeId, kind), interiorPages);
}

/** The printed count a design of `interiorPages` becomes: rounded up to the next allowed count. Null above the largest. */
export function printedPageCountFor(sizeId: string | undefined, interiorPages: number, kind?: BookKind): number | null {
  return printedCountFor(pageCountsOf(sizeId, kind), interiorPages);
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
