import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "@cantoo/pdf-lib";
import { MARKS, mmToPt, pageBoxes, type PageSpec } from "./boxes";
import { cropMarks, foldMarks, slugOrigin } from "./marks";

/**
 * The finishing step of the print PDF, built on pdf-lib: page boxes, crop marks, slug line and file metadata.
 * `decoratePage` works on a page we draw ourselves (see build.ts). `postProcessPdf` takes any finished PDF whose
 * pages are one sheet each (trim plus bleed, for example the browser's Save as PDF from /print) and returns a new
 * file with larger pages, the sheet in the middle, the boxes set and the marks drawn.
 */

export type PdfMeta = {
  title: string;
  subject?: string;
  keywords?: string[];
  /** Fixed in tests so a file is the same twice. */
  now?: Date;
};

/** Letters the standard slug font cannot draw are replaced, so a title in any script never stops the file. */
export function slugSafe(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "?").replace(/\s+/g, " ").trim();
}

export type SlugInput = { bookId: string; title: string; part: string; spec: PageSpec; unconfirmed: boolean; pageLabel?: string | undefined };

/** The text printed outside the trim: book id, part, size, page and the draft notice. */
export function slugLine(s: SlugInput): string {
  const title = s.title.length > 36 ? `${s.title.slice(0, 35)}...` : s.title;
  const size = `${round1(s.spec.trimWidthMm)} x ${round1(s.spec.trimHeightMm)} mm, bleed ${round1(s.spec.bleedMm)} mm`;
  const parts = [`Book ${s.bookId}`, title, s.part, ...(s.pageLabel ? [s.pageLabel] : []), size];
  if (s.unconfirmed) parts.push("DRAFT: print values unconfirmed");
  return slugSafe(parts.join(" | "));
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Set the five boxes of a page from its spec. */
export function setPageBoxes(page: PDFPage, spec: PageSpec): void {
  const b = pageBoxes(spec);
  page.setMediaBox(b.media.x, b.media.y, b.media.w, b.media.h);
  page.setCropBox(b.media.x, b.media.y, b.media.w, b.media.h);
  page.setBleedBox(b.bleed.x, b.bleed.y, b.bleed.w, b.bleed.h);
  page.setTrimBox(b.trim.x, b.trim.y, b.trim.w, b.trim.h);
  page.setArtBox(b.art.x, b.art.y, b.art.w, b.art.h);
}

/** Draw crop marks, fold marks and the slug line. Marks are black, so they print on every plate. */
export function drawMarks(page: PDFPage, spec: PageSpec, slug: string, font: PDFFont): void {
  const black = rgb(0, 0, 0);
  for (const s of [...cropMarks(spec), ...foldMarks(spec)]) {
    page.drawLine({ start: { x: s.x1, y: s.y1 }, end: { x: s.x2, y: s.y2 }, thickness: MARKS.weightPt, color: black });
  }
  const o = slugOrigin(spec);
  const maxW = pageBoxes(spec).trim.w;
  let size: number = MARKS.slugPt;
  while (size > 3 && font.widthOfTextAtSize(slug, size) > maxW) size -= 0.25;
  page.drawText(slug, { x: o.x, y: o.y, size, font, color: black });
}

/** Boxes, marks and slug in one call. */
export function decoratePage(page: PDFPage, spec: PageSpec, slug: string, font: PDFFont): void {
  setPageBoxes(page, spec);
  drawMarks(page, spec, slug, font);
}

export function applyMeta(doc: PDFDocument, meta: PdfMeta): void {
  const now = meta.now ?? new Date();
  doc.setTitle(slugSafe(meta.title) || "Book");
  doc.setSubject(meta.subject ?? "Print file (draft for the printer)");
  doc.setKeywords(meta.keywords ?? []);
  doc.setCreator("Namibian Memory Books");
  doc.setProducer("Namibian Memory Books print file builder");
  doc.setCreationDate(now);
  doc.setModificationDate(now);
}

/**
 * Wrap a finished PDF (one page per sheet) with boxes and marks. `specs` has one entry per page, or one entry for all.
 * The source page is drawn at its own size inside the BleedBox; a page of another size is scaled to fit the bleed box.
 */
export async function postProcessPdf(
  source: Uint8Array | ArrayBuffer,
  specs: PageSpec | readonly PageSpec[],
  meta: PdfMeta & { bookId: string; part: string; unconfirmed: boolean },
): Promise<Uint8Array> {
  const src = await PDFDocument.load(source);
  const out = await PDFDocument.create();
  applyMeta(out, meta);
  const font = await out.embedStandardFont(StandardFonts.Helvetica);
  const count = src.getPageCount();
  const embedded = await out.embedPdf(src, Array.from({ length: count }, (_, i) => i));
  embedded.forEach((ep, i) => {
    const spec = Array.isArray(specs) ? (specs[i] ?? specs[specs.length - 1]!) : (specs as PageSpec);
    const b = pageBoxes(spec);
    const page = out.addPage([b.media.w, b.media.h]);
    page.drawPage(ep, { x: b.bleed.x, y: b.bleed.y, width: b.bleed.w, height: b.bleed.h });
    decoratePage(page, spec, slugLine({ bookId: meta.bookId, title: meta.title, part: meta.part, spec, unconfirmed: meta.unconfirmed, pageLabel: count > 1 ? `Page ${i + 1} of ${count}` : undefined }), font);
  });
  return out.save();
}

/** Read the boxes of a page back, in millimetres, for a check or a report. */
export function readBoxesMm(page: PDFPage) {
  const mm = (r: { x: number; y: number; width: number; height: number }) => ({ x: round3(r.x / mmToPt(1)), y: round3(r.y / mmToPt(1)), w: round3(r.width / mmToPt(1)), h: round3(r.height / mmToPt(1)) });
  return { media: mm(page.getMediaBox()), bleed: mm(page.getBleedBox()), trim: mm(page.getTrimBox()), art: mm(page.getArtBox()) };
}
const round3 = (n: number) => Math.round(n * 1000) / 1000;
