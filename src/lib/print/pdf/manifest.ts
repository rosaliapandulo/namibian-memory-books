import type { StudioDesign } from "@/lib/book/studio";
import { PRINT_SPEC_CONFIRMED } from "@/lib/book/print-spec";
import { BOOK_KIND_NAME, resolveKind } from "@/lib/book/trims";
import { PRINT_CONTRACT, trimFor } from "../contract";
import { checkPrintContract, worstSeverity, type ImageSizes, type PrintIssue, type PrintSeverity } from "../issues";
import { MARKS, MARKS_AREA_MM } from "./boxes";
import { coverWrapLayout } from "./cover-wrap";

/**
 * The job ticket: a plain JSON file that travels with the two PDFs and tells the printer what is in them,
 * which values are still unconfirmed and which pre-flight problems were found. No personal data: no names,
 * addresses or photo file names, only the book id, the title and numbers.
 */

/** What the files contain, filled in when they are built. */
export type BuiltFileInfo = {
  /** Pixels per inch of the page pictures (text and artwork are drawn into them). */
  rasterDpi: number;
  interiorFile: string;
  coverFile: string;
  /** Pages added at the end so the count matches what the printer takes. */
  blankPagesAdded: number;
};

export type JobTicketInput = {
  bookId: string;
  title: string;
  design: StudioDesign;
  images: ImageSizes;
  bleedMm: number;
  files: BuiltFileInfo;
  now?: Date;
};

export type JobTicketIssue = { severity: PrintSeverity; rule: PrintIssue["rule"]; page: string; message: string; fix: string };

export type JobTicket = {
  format: "namibian-memory-books-job-ticket";
  version: 1;
  generatedAt: string;
  /** True until the printer has confirmed every print value; the files carry a DRAFT line while this is true. */
  draft: boolean;
  unconfirmed: { contract: boolean; printSpec: boolean; contractVersion: string; mustConfirm: string[] };
  book: { id: string; title: string; kind: string; binding: string; finish: string | null; language: string };
  trim: { id: string; name: string; widthMm: number; heightMm: number };
  bleedMm: number;
  safeMarginMm: number;
  marks: { cropMarks: boolean; slugLine: boolean; gapMm: number; lengthMm: number; marginOutsideBleedMm: number };
  colour: { mode: string; note: string };
  interior: { file: string; pages: number; printedPages: number; blankPagesAdded: number; pageSizeMm: { width: number; height: number }; note: string };
  cover: {
    file: string; flatTrimMm: { width: number; height: number }; fileSizeMm: { width: number; height: number };
    spineMm: number; wrapMm: number; backMm: Rect4; spineRectMm: Rect4; frontMm: Rect4; foldXsMm: number[]; note: string;
  };
  fonts: { mode: "pictures"; embedded: string[]; library: string[]; note: string };
  pictures: { rasterDpi: number; note: string };
  preflight: { worst: PrintSeverity | null; counts: Record<PrintSeverity, number>; issues: JobTicketIssue[] };
};
type Rect4 = { x: number; y: number; w: number; h: number };

const MUST_CONFIRM = [
  "Bleed (3 mm) and safe margin (5 mm)",
  "Minimum sharpness (150 dpi warn, 100 dpi block, 300 dpi ideal)",
  "Trim sizes and accepted page counts",
  "Paper weight, leaf thickness, board allowance and wrap width (they decide the spine width)",
  "Cover as one file (back, spine, front) or separate files; interior as one file",
  "RGB or CMYK, and whether PDF/X-4 is wanted",
  "Whether wording on a spine under 6 mm is acceptable",
  "Whether live text and embedded fonts are required (the files hold text as 300 dpi pictures)",
];

const pageLabel = (i: PrintIssue) => (i.pageId === "front" ? "Front cover" : i.pageId === "back" ? "Back cover" : i.pageNumber ? `Page ${i.pageNumber}` : "Whole book");

export function buildJobTicket(input: JobTicketInput): JobTicket {
  const { design, bleedMm } = input;
  const trim = trimFor(design.sizeId);
  const kind = resolveKind(trim.id, design.kind);
  const layout = coverWrapLayout(design.sizeId, design.pages.length, design.binding, bleedMm, kind);
  const issues = checkPrintContract(design, input.images);
  const counts: Record<PrintSeverity, number> = { info: 0, warn: 0, block: 0 };
  for (const i of issues) counts[i.severity] += 1;
  const f = input.files;
  const sheetW = trim.widthMm + 2 * bleedMm, sheetH = trim.heightMm + 2 * bleedMm;
  return {
    format: "namibian-memory-books-job-ticket",
    version: 1,
    generatedAt: (input.now ?? new Date()).toISOString(),
    draft: PRINT_CONTRACT.unconfirmed || !PRINT_SPEC_CONFIRMED,
    unconfirmed: { contract: PRINT_CONTRACT.unconfirmed, printSpec: !PRINT_SPEC_CONFIRMED, contractVersion: PRINT_CONTRACT.version, mustConfirm: MUST_CONFIRM },
    book: { id: input.bookId, title: input.title, kind: BOOK_KIND_NAME[kind], binding: design.binding, finish: design.finish ?? null, language: design.language ?? "en" },
    trim: { id: trim.id, name: trim.name, widthMm: trim.widthMm, heightMm: trim.heightMm },
    bleedMm,
    safeMarginMm: PRINT_CONTRACT.safeMarginMm,
    marks: { cropMarks: true, slugLine: true, gapMm: MARKS.gapMm, lengthMm: MARKS.lengthMm, marginOutsideBleedMm: MARKS_AREA_MM },
    colour: { mode: PRINT_CONTRACT.colour.mode, note: PRINT_CONTRACT.colour.note },
    interior: {
      file: f.interiorFile, pages: design.pages.length, printedPages: layout.printedPages, blankPagesAdded: f.blankPagesAdded,
      pageSizeMm: { width: sheetW, height: sheetH },
      note: "One file, first interior page first. The front and back cover are in the cover file. A picture across the fold is already split: each page holds its own half. Trim box, bleed box and art box are set on every page.",
    },
    cover: {
      file: f.coverFile,
      flatTrimMm: { width: layout.trimWidthMm, height: layout.trimHeightMm },
      fileSizeMm: { width: layout.sheetWidthMm, height: layout.sheetHeightMm },
      spineMm: layout.spineMm, wrapMm: layout.wrapMm,
      backMm: layout.back, spineRectMm: layout.spine, frontMm: layout.front, foldXsMm: layout.foldXsMm,
      note: "One flat file: back, spine, front. Rectangles are in mm from the top left of the trim box. Spine width follows the assumed paper (unconfirmed). Fold marks are drawn in the margin.",
    },
    fonts: {
      mode: "pictures", embedded: [], library: [...PRINT_CONTRACT.fonts.embeddable],
      note: "Text, clip art and borders are drawn into the page pictures with the self-hosted fonts, so no font file is needed to print. Text is not live and cannot be searched or edited in the PDF.",
    },
    pictures: { rasterDpi: f.rasterDpi, note: "Each page is one RGB picture at this resolution, made from the original photos (never the small preview)." },
    preflight: {
      worst: worstSeverity(issues), counts,
      issues: issues.map((i) => ({ severity: i.severity, rule: i.rule, page: pageLabel(i), message: i.message, fix: i.fix })),
    },
  };
}

/** A one-line summary for the panel: "2 problems, 5 warnings, 3 notes". */
export function preflightSummary(counts: Record<PrintSeverity, number>): string {
  const bit = (n: number, one: string, many: string) => (n ? [`${n} ${n === 1 ? one : many}`] : []);
  const parts = [...bit(counts.block, "serious problem", "serious problems"), ...bit(counts.warn, "warning", "warnings"), ...bit(counts.info, "note", "notes")];
  return parts.length ? parts.join(", ") : "No problems found";
}
