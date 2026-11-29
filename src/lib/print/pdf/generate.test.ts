import { describe, expect, it } from "vitest";
import { PDFArray, PDFDocument, PDFName, PDFRawStream, decodePDFRawStream, type PDFPage } from "@cantoo/pdf-lib";
import { migrateStudio, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { fileStem, generatePrintFiles, type PrintRasterizer } from "./generate";
import { BuildCancelled, type BuildProgress, type RenderedImage } from "./build";
import { readBoxesMm } from "./pdf-post";
import { mmToPt } from "./boxes";

/** The drawing instructions of a page as text. */
function contentText(page: PDFPage): string {
  const contents = page.node.Contents();
  const refs = contents instanceof PDFArray ? contents.asArray() : [contents!];
  return refs.map((r) => {
    const st = page.doc.context.lookup(r as never);
    const bytes = st instanceof PDFRawStream ? decodePDFRawStream(st).decode() : (st as unknown as { getContents(): Uint8Array }).getContents();
    return new TextDecoder().decode(bytes);
  }).join(" ");
}

// A real 1 x 1 PNG. Its pixel size in the file is tiny; the size we report (widthPx) is what the checks use.
const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));

/** Stand in for the browser: tiny files that claim to be 300 dpi sheets, and a log of what was asked and when. */
function fakeRasterizer() {
  const log = { inFlight: 0, maxInFlight: 0, sheets: [] as number[], spine: 0, sheetSizes: [] as { w: number; h: number }[] };
  const r: PrintRasterizer = {
    async sheet(index, sheetMm, dpi) {
      log.inFlight += 1; log.maxInFlight = Math.max(log.maxInFlight, log.inFlight);
      await Promise.resolve();
      log.sheets.push(index); log.sheetSizes.push(sheetMm);
      log.inFlight -= 1;
      const img: RenderedImage = { bytes: PNG, format: "png", widthPx: Math.round((sheetMm.w / 25.4) * dpi), heightPx: Math.round((sheetMm.h / 25.4) * dpi), edge: [0.9, 0.5, 0.3] };
      return img;
    },
    async spine(req) { log.spine += 1; return { bytes: PNG, format: "png", widthPx: Math.round((req.widthMm / 25.4) * req.dpi), heightPx: Math.round((req.heightMm / 25.4) * req.dpi) }; },
  };
  return { r, log };
}

function book(pages: number, patch: Partial<StudioDesign> = {}): StudioDesign {
  const base = migrateStudio({ title: "", order: [], layouts: [], studio: undefined } as never);
  return { ...base, front: { ...base.front, title: "Our Namibia", imageId: "ok", style: "photo" }, pages: Array.from({ length: pages }, () => ({ ...newStudioPage("full-caption", ["ok"]), text: "A day" })), ...patch };
}

const now = new Date("2026-11-28T10:00:00Z");
const instant = () => Promise.resolve();

describe("generatePrintFiles", () => {
  it("builds an interior of N pages with exact boxes, and a one page cover with the contract size", async () => {
    const { r, log } = fakeRasterizer();
    const files = await generatePrintFiles({ bookId: "B-100", title: "Our Namibia", design: book(20), images: { ok: { width: 4000, height: 3000 } }, bleedMm: 3, rasterizer: r, yieldToBrowser: instant, now });
    const interior = await PDFDocument.load(files.interior.bytes);
    expect(interior.getPageCount()).toBe(20);
    const b = readBoxesMm(interior.getPage(0));
    expect(b.trim).toEqual({ x: 15, y: 15, w: 200, h: 200 });
    expect(b.bleed).toEqual({ x: 12, y: 12, w: 206, h: 206 });
    expect(b.media).toEqual({ x: 0, y: 0, w: 230, h: 230 });
    // one picture per page
    expect(log.sheets.slice(0, 20)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));

    const cover = await PDFDocument.load(files.cover.bytes);
    expect(cover.getPageCount()).toBe(1);
    const c = readBoxesMm(cover.getPage(0));
    expect(c.trim.w).toBeCloseTo(434.3, 3); // flat trim: 2 x 200 + 4.3 spine + 2 x 15 wrap
    expect(c.trim.h).toBe(230);
    expect(c.bleed.w).toBeCloseTo(440.3, 3); // the contract's flat cover size
    expect(c.bleed.h).toBe(236);
    expect(log.spine).toBe(1);
    expect(files.interior.name).toBe("our-namibia-b-100-interior.pdf");
  });

  it("adds blank pages at the end up to the printed count (18 pages print as 20)", async () => {
    const { r, log } = fakeRasterizer();
    const files = await generatePrintFiles({ bookId: "B", title: "T", design: book(18), images: {}, bleedMm: 3, rasterizer: r, yieldToBrowser: instant, now });
    expect((await PDFDocument.load(files.interior.bytes)).getPageCount()).toBe(20);
    expect(files.ticket.data.interior.blankPagesAdded).toBe(2);
    expect(files.ticket.data.interior.printedPages).toBe(20);
    expect(log.sheets.filter((i) => i >= 1 && i <= 18)).toHaveLength(18 + 0);
  });

  it("A5 landscape children's book: sheet 216 x 154, cover 428.1 x 154 for a 32 page softcover", async () => {
    const { r, log } = fakeRasterizer();
    const design = book(32, { sizeId: "a5-landscape", kind: "children", binding: "softcover" });
    const files = await generatePrintFiles({ bookId: "K-1", title: "Kids", design, images: {}, bleedMm: 3, rasterizer: r, yieldToBrowser: instant, now });
    expect(log.sheetSizes[0]).toEqual({ w: 216, h: 154 });
    const interior = await PDFDocument.load(files.interior.bytes);
    expect(readBoxesMm(interior.getPage(31)).trim).toEqual({ x: 15, y: 15, w: 210, h: 148 });
    const cover = await PDFDocument.load(files.cover.bytes);
    const c = readBoxesMm(cover.getPage(0));
    expect(c.bleed.w).toBeCloseTo(428.1, 3);
    expect(c.bleed.h).toBe(154);
    expect(files.ticket.data.cover.spineMm).toBe(2.1);
    expect(log.spine).toBe(0); // 2.1 mm is too thin to carry wording
  });

  it("holds one picture at a time and reports progress for 60 pages", async () => {
    const { r, log } = fakeRasterizer();
    const progress: BuildProgress[] = [];
    const design = book(60);
    await generatePrintFiles({ bookId: "B", title: "Big", design, images: {}, bleedMm: 3, rasterizer: r, yieldToBrowser: instant, onProgress: (p) => progress.push(p), now });
    expect(log.maxInFlight).toBe(1);
    expect(progress.filter((p) => p.part === "interior")).toHaveLength(60);
    expect(progress.at(-1)).toMatchObject({ part: "cover", done: 4, total: 4 });
    expect(progress.filter((p) => p.part === "interior").map((p) => p.done)).toEqual(Array.from({ length: 60 }, (_, i) => i + 1));
  });

  it("can be cancelled between pages", async () => {
    const { r, log } = fakeRasterizer();
    const ctl = new AbortController();
    await expect(generatePrintFiles({ bookId: "B", title: "T", design: book(20), images: {}, bleedMm: 3, rasterizer: r, yieldToBrowser: instant, signal: ctl.signal, onProgress: (p) => { if (p.part === "interior" && p.done === 3) ctl.abort(); } })).rejects.toBeInstanceOf(BuildCancelled);
    expect(log.sheets.length).toBe(3);
  });

  it("puts the draft notice and the job ticket details in place", async () => {
    const { r } = fakeRasterizer();
    const files = await generatePrintFiles({ bookId: "B-9", title: "T", design: book(20), images: { ok: { width: 4000, height: 3000 } }, bleedMm: 5, rasterizer: r, yieldToBrowser: instant, now });
    const t = files.ticket.data;
    expect(t.draft).toBe(true);
    expect(t.bleedMm).toBe(5);
    expect(t.book.id).toBe("B-9");
    expect(t.cover.fileSizeMm.width).toBeCloseTo(444.3, 3);
    expect(t.fonts.mode).toBe("pictures");
    expect(JSON.parse(files.ticket.json).format).toBe("namibian-memory-books-job-ticket");
    const interior = await PDFDocument.load(files.interior.bytes);
    expect(readBoxesMm(interior.getPage(0)).media.w).toBe(234); // 200 + 2 x (5 bleed + 12 marks area)
  });

  it("sets the cover images with the right size and clips them at the spine", async () => {
    const { r } = fakeRasterizer();
    const files = await generatePrintFiles({ bookId: "B", title: "T", design: book(20), images: {}, bleedMm: 3, rasterizer: r, yieldToBrowser: instant, now });
    const cover = await PDFDocument.load(files.cover.bytes);
    const page = cover.getPage(0);
    const xobjects = page.node.Resources()?.lookup(PDFName.of("XObject"));
    expect(xobjects).toBeTruthy();
    // three pictures: back, front, spine (the 1 x 1 stand in is reused only if identical; names differ per embed)
    const text = contentText(page);
    expect(text).toMatch(/(^|[^A-Za-z])W[ \n]+n([^A-Za-z]|$)/); // clip operator
    expect((text.match(/\bDo\b/g) ?? []).length).toBe(3);
    expect(page.getTrimBox().width).toBeCloseTo(mmToPt(434.3), 3);
  });
});

describe("fileStem", () => {
  it("is safe on any computer", () => {
    expect(fileStem("Draft 7/ABC", "Café: Our Trip!")).toBe("cafe-our-trip-draft-7-abc");
    expect(fileStem("", "")).toBe("book");
  });
});
