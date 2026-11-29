import { describe, expect, it } from "vitest";
import { PDFArray, PDFDocument, PDFRawStream, decodePDFRawStream, type PDFPage } from "@cantoo/pdf-lib";
import { applyMeta, postProcessPdf, readBoxesMm, slugLine, slugSafe } from "./pdf-post";
import { mmToPt } from "./boxes";

const spec = { trimWidthMm: 200, trimHeightMm: 200, bleedMm: 3 };

async function tinyPdf(pages: number, wMm: number, hMm: number): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage([mmToPt(wMm), mmToPt(hMm)]).drawRectangle({ x: 5, y: 5, width: 20, height: 20 });
  return doc.save();
}

/** The drawing instructions of a page as text. */
function contentText(page: PDFPage): string {
  const contents = page.node.Contents();
  const refs = contents instanceof PDFArray ? contents.asArray() : [contents!];
  return refs.map((r) => {
    const s = page.doc.context.lookup(r as never);
    const bytes = s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : (s as unknown as { getContents(): Uint8Array }).getContents();
    return new TextDecoder().decode(bytes);
  }).join("\n");
}

describe("postProcessPdf", () => {
  it("makes larger pages, sets all boxes and keeps the page count", async () => {
    const out = await postProcessPdf(await tinyPdf(3, 206, 206), spec, { title: "My Book", bookId: "B-1", part: "Interior", unconfirmed: true });
    const doc = await PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(3);
    const boxes = readBoxesMm(doc.getPage(0));
    expect(boxes.media).toEqual({ x: 0, y: 0, w: 230, h: 230 });
    expect(boxes.bleed).toEqual({ x: 12, y: 12, w: 206, h: 206 });
    expect(boxes.trim).toEqual({ x: 15, y: 15, w: 200, h: 200 });
    expect(boxes.art).toEqual(boxes.trim);
    const crop = doc.getPage(2).getCropBox();
    expect(crop.width).toBeCloseTo(mmToPt(230), 4);
  });

  it("draws 8 crop marks and the slug text on each page", async () => {
    const out = await postProcessPdf(await tinyPdf(2, 206, 206), spec, { title: "My Book", bookId: "B-1", part: "Interior", unconfirmed: true });
    const doc = await PDFDocument.load(out);
    const text = contentText(doc.getPage(1));
    expect((text.match(/\bS\b/g) ?? []).length).toBeGreaterThanOrEqual(8);
    expect(text).toContain("Tj");
  });

  it("writes the metadata", async () => {
    const out = await postProcessPdf(await tinyPdf(1, 206, 206), spec, { title: "Our Namibia", bookId: "B-1", part: "Interior", unconfirmed: true, now: new Date("2026-11-28T10:00:00Z") });
    const doc = await PDFDocument.load(out);
    expect(doc.getTitle()).toBe("Our Namibia");
    expect(doc.getCreator()).toBe("Namibian Memory Books");
    expect(doc.getCreationDate()?.toISOString()).toBe("2026-11-28T10:00:00.000Z");
  });

  it("accepts one spec per page (a cover page can differ)", async () => {
    const cover = { trimWidthMm: 434.3, trimHeightMm: 230, bleedMm: 3, foldXsMm: [15, 215, 219.3, 419.3] };
    const out = await postProcessPdf(await tinyPdf(2, 206, 206), [spec, cover], { title: "T", bookId: "B-1", part: "Mixed", unconfirmed: false });
    const doc = await PDFDocument.load(out);
    expect(readBoxesMm(doc.getPage(1)).trim.w).toBe(434.3);
  });
});

describe("slug line", () => {
  it("names the book, the part, the size and the draft notice", () => {
    const s = slugLine({ bookId: "B-1", title: "Our Namibia", part: "Interior", spec, unconfirmed: true, pageLabel: "Page 2 of 20" });
    expect(s).toBe("Book B-1 | Our Namibia | Interior | Page 2 of 20 | 200 x 200 mm, bleed 3 mm | DRAFT: print values unconfirmed");
  });

  it("drops the draft notice once the values are confirmed", () => {
    expect(slugLine({ bookId: "B-1", title: "T", part: "Cover", spec, unconfirmed: false })).not.toContain("DRAFT");
  });

  it("shortens a long title and keeps only letters the slug font can draw", () => {
    expect(slugSafe("Café Ðéjà")).toBe("Cafe ?ej" + "a");
    const s = slugLine({ bookId: "B", title: "x".repeat(80), part: "Cover", spec, unconfirmed: true });
    expect(s).toContain("...");
    expect(s.length).toBeLessThan(150);
  });

  it("applyMeta survives a title in another script", async () => {
    const doc = await PDFDocument.create();
    applyMeta(doc, { title: "书" });
    expect(doc.getTitle()).toBe("?");
  });
});
