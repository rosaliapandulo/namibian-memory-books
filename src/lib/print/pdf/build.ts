import { PDFDocument, StandardFonts, clip, endPath, popGraphicsState, pushGraphicsState, rectangle, rgb, type PDFPage } from "@cantoo/pdf-lib";
import { mmToPt, pageBoxes, type PageSpec, type Rect } from "./boxes";
import { applyMeta, decoratePage, slugLine, type PdfMeta } from "./pdf-post";
import type { CoverWrapLayout, MmRect } from "./cover-wrap";

/**
 * Builds the two print PDFs from page pictures. A `PageSource` makes one picture at a time (the browser
 * rasteriser in rasterize.ts, or a stand in during tests), so the file never holds more than the picture it is
 * placing plus the finished pages. The page loop gives the browser a breath between pages and reports progress.
 */

export type Rgb = readonly [number, number, number];

export type RenderedImage = {
  bytes: Uint8Array; format: "jpeg" | "png"; widthPx: number; heightPx: number;
  /** Colour at the outer edge of a cover sheet (0 to 1), used to fill the wrap and the bleed around it. */
  edge?: Rgb;
};

export type BuildProgress = { part: "interior" | "cover"; done: number; total: number; label: string };

export type BuildOptions = {
  bookId: string;
  title: string;
  /** True while print values are unconfirmed: adds the DRAFT line to every page. */
  unconfirmed: boolean;
  onProgress?: (p: BuildProgress) => void;
  /** Stop between pages when this signal aborts. */
  signal?: AbortSignal;
  /** Called between pages so the page stays responsive. Tests pass an instant one. */
  yieldToBrowser?: () => Promise<void>;
  now?: Date;
};

export class BuildCancelled extends Error {
  constructor() { super("The file was cancelled."); this.name = "BuildCancelled"; }
}

const defaultYield = () => new Promise<void>((r) => setTimeout(r, 0));
const check = (signal?: AbortSignal) => { if (signal?.aborted) throw new BuildCancelled(); };

async function embed(doc: PDFDocument, img: RenderedImage) {
  return img.format === "jpeg" ? doc.embedJpg(img.bytes) : doc.embedPng(img.bytes);
}

const meta = (o: BuildOptions, part: string): PdfMeta => ({
  title: o.title, subject: `${part} print file, draft for the printer`, keywords: ["print", "memory book", part.toLowerCase()], ...(o.now ? { now: o.now } : {}),
});

export type InteriorInput = {
  /** One spec for every page (all interior pages share a size). */
  spec: PageSpec;
  /** Pages in the design. */
  pageCount: number;
  /** Pages the printer takes; pages beyond `pageCount` are added blank. */
  printedPages: number;
  /** The picture for interior page `index` (0 based): trim plus bleed. */
  renderPage: (index: number) => Promise<RenderedImage>;
};

/** The interior as one PDF: every page at trim + bleed, boxes and marks set, blank pages added at the end. */
export async function buildInteriorPdf(input: InteriorInput, opts: BuildOptions): Promise<{ bytes: Uint8Array; blankPagesAdded: number; minDpi: number }> {
  const doc = await PDFDocument.create();
  applyMeta(doc, meta(opts, "Interior"));
  const font = await doc.embedStandardFont(StandardFonts.Helvetica);
  const total = Math.max(input.printedPages, input.pageCount);
  const boxes = pageBoxes(input.spec);
  const yielder = opts.yieldToBrowser ?? defaultYield;
  let minDpi = Infinity;
  for (let i = 0; i < total; i++) {
    check(opts.signal);
    const page = doc.addPage([boxes.media.w, boxes.media.h]);
    if (i < input.pageCount) {
      const img = await input.renderPage(i);
      const embedded = await embed(doc, img);
      page.drawImage(embedded, { x: boxes.bleed.x, y: boxes.bleed.y, width: boxes.bleed.w, height: boxes.bleed.h });
      minDpi = Math.min(minDpi, img.widthPx / (boxes.bleed.w / 72));
    }
    decoratePage(page, input.spec, slugLine({ bookId: opts.bookId, title: opts.title, part: "Interior", spec: input.spec, unconfirmed: opts.unconfirmed, pageLabel: `Page ${i + 1} of ${total}${i >= input.pageCount ? " (blank, added to reach the page count)" : ""}` }), font);
    opts.onProgress?.({ part: "interior", done: i + 1, total, label: `Page ${i + 1} of ${total}` });
    await yielder();
  }
  return { bytes: await doc.save(), blankPagesAdded: total - input.pageCount, minDpi: Number.isFinite(minDpi) ? Math.round(minDpi) : 0 };
}

export type CoverInput = {
  layout: CoverWrapLayout;
  /** Pictures of the back and front sheets, each trim + bleed. */
  renderBack: () => Promise<RenderedImage>;
  renderFront: () => Promise<RenderedImage>;
  /** The spine strip (spine width x flat height + bleed) with its wording, or null to leave plain colour. */
  renderSpine: () => Promise<RenderedImage | null>;
  /** Used when a sheet reports no edge colour. */
  fallbackColour?: Rgb;
};

/** Places a rectangle given in mm from the top left of the flat TRIM into PDF points. */
export function mmRectToPdf(page: PageSpec, r: MmRect, outsetMm = 0): Rect {
  const b = pageBoxes(page);
  return { x: b.trim.x + mmToPt(r.x - outsetMm), y: b.trim.y + b.trim.h - mmToPt(r.y + r.h + outsetMm), w: mmToPt(r.w + 2 * outsetMm), h: mmToPt(r.h + 2 * outsetMm) };
}

function drawClipped(page: PDFPage, clipRect: Rect, draw: () => void) {
  page.pushOperators(pushGraphicsState(), rectangle(clipRect.x, clipRect.y, clipRect.w, clipRect.h), clip(), endPath());
  draw();
  page.pushOperators(popGraphicsState());
}

/** The cover as one flat PDF page: back, spine and front, with the wrap, fold marks and crop marks. */
export async function buildCoverPdf(input: CoverInput, opts: BuildOptions): Promise<{ bytes: Uint8Array; minDpi: number }> {
  const { layout } = input;
  const spec = layout.spec;
  const doc = await PDFDocument.create();
  applyMeta(doc, meta(opts, "Cover"));
  const font = await doc.embedStandardFont(StandardFonts.Helvetica);
  const boxes = pageBoxes(spec);
  const page = doc.addPage([boxes.media.w, boxes.media.h]);
  const yielder = opts.yieldToBrowser ?? defaultYield;
  const steps = 4;
  const step = async (done: number, label: string) => { check(opts.signal); opts.onProgress?.({ part: "cover", done, total: steps, label }); await yielder(); };
  let minDpi = Infinity;

  // One picture at a time: render, embed, drop the reference. Back and front are held (as small encoded files) until the colours are known.
  await step(0, "Back cover");
  const back = await input.renderBack();
  const backImg = await embed(doc, back);
  await step(1, "Front cover");
  const front = await input.renderFront();
  const frontImg = await embed(doc, front);
  await step(2, "Spine");
  const spine = await input.renderSpine();
  const spineImg = spine ? await embed(doc, spine) : null;
  const fallback = input.fallbackColour ?? [1, 1, 1];
  const backColour = back.edge ?? fallback, frontColour = front.edge ?? fallback;

  // Plain colour under everything: the wrap and the bleed. Left of the spine centre is the back colour.
  const mid = mmRectToPdf(spec, layout.spine);
  const full = boxes.bleed;
  const split = mid.x + mid.w / 2;
  page.drawRectangle({ x: full.x, y: full.y, width: split - full.x, height: full.h, color: rgb(...backColour) });
  page.drawRectangle({ x: split, y: full.y, width: full.x + full.w - split, height: full.h, color: rgb(...frontColour) });

  // Back and front sheets. Each runs into its own bleed but is clipped at the spine edge, so a thin spine is never covered.
  const backRect = mmRectToPdf(spec, layout.back, layout.bleedMm);
  drawClipped(page, { x: 0, y: 0, w: mid.x, h: boxes.media.h }, () => page.drawImage(backImg, { x: backRect.x, y: backRect.y, width: backRect.w, height: backRect.h }));
  minDpi = Math.min(minDpi, back.widthPx / (backRect.w / 72));
  const frontRect = mmRectToPdf(spec, layout.front, layout.bleedMm);
  drawClipped(page, { x: mid.x + mid.w, y: 0, w: boxes.media.w - mid.x - mid.w, h: boxes.media.h }, () => page.drawImage(frontImg, { x: frontRect.x, y: frontRect.y, width: frontRect.w, height: frontRect.h }));
  minDpi = Math.min(minDpi, front.widthPx / (frontRect.w / 72));

  // Spine on top: full flat height plus bleed.
  const spineBox: Rect = { x: mid.x, y: full.y, w: mid.w, h: full.h };
  if (spineImg) page.drawImage(spineImg, { x: spineBox.x, y: spineBox.y, width: spineBox.w, height: spineBox.h });
  else page.drawRectangle({ x: spineBox.x, y: spineBox.y, width: spineBox.w, height: spineBox.h, color: rgb(...frontColour) });
  await step(3, "Marks");

  decoratePage(page, spec, slugLine({ bookId: opts.bookId, title: opts.title, part: `Cover (back, spine ${layout.spineMm} mm, front)`, spec, unconfirmed: opts.unconfirmed }), font);
  opts.onProgress?.({ part: "cover", done: steps, total: steps, label: "Cover done" });
  return { bytes: await doc.save(), minDpi: Number.isFinite(minDpi) ? Math.round(minDpi) : 0 };
}
