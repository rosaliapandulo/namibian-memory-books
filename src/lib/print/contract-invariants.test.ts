import { describe, expect, it } from "vitest";
import { applyDesignTemplate, DESIGN_TEMPLATES } from "@/lib/book/design-templates";
import { SAMPLE_PICTURES } from "@/lib/book/sample-book";
import { buildSampleBook, SAMPLE_BOOK_IDS } from "@/lib/book/sample-book-registry";
import { isSampleImageId } from "@/lib/book/sample-images";
import { migrateStudio, type StudioDesign } from "@/lib/book/studio";
import { checkPrintContract, type ImageSizes, type PrintIssue } from "./issues";

/**
 * THE GUARD. Every shipped template and every sample book is built the way a customer gets it and run through the
 * print contract. A new template, layout, clip art, cover style or editor feature that pushes a book outside the contract
 * (text off the page, a page past the page limit, a text box that bleeds without saying so) fails here.
 *
 * Documented exceptions, and nothing else:
 *  - "sample-picture" block issues: a template still shows its sample pictures until the customer's own photos replace them.
 *    The order check tells the customer; the print page leaves those spaces empty.
 *  - Sample books name their pictures (hero, family, ...) and the pictures are about 1264 px wide, small for a full page.
 *    They are website samples that are never ordered, so a low-resolution block on one of those names is allowed.
 */

/** Every trim the shop can print, with the kind of book it is checked as (the children's trims are checked as children's books of 12 to 32 pages). */
const SIZES = [
  { id: "square-20", kind: "photo" }, { id: "square-30", kind: "photo" },
  { id: "square-15", kind: "children" }, { id: "a5-portrait", kind: "children" }, { id: "a5-landscape", kind: "children" },
] as const;
type Size = (typeof SIZES)[number];
const blank = (s: Size): StudioDesign => ({ ...migrateStudio({ title: "Our trip", order: [], layouts: [], studio: undefined } as never), sizeId: s.id, kind: s.kind });
const customerPhotos = (n: number) => Array.from({ length: n }, (_, i) => `p${i + 1}`);
const photoSizes = (ids: string[]): ImageSizes => Object.fromEntries(ids.map((id) => [id, { width: 4500, height: 3000 }]));
const blocks = (issues: PrintIssue[]) => issues.filter((i) => i.severity === "block");
const label = (i: PrintIssue) => `${i.rule} ${i.pageId === "front" || i.pageId === "back" ? i.pageId : `page ${i.pageNumber}`}: ${i.message}`;

describe("print contract invariants: design templates", () => {
  for (const size of SIZES) {
    describe(size.id, () => {
      for (const t of DESIGN_TEMPLATES) {
        it(`${t.id} with no photos: only sample pictures may block`, () => {
          const d = applyDesignTemplate(blank(size), t, []);
          const bad = blocks(checkPrintContract(d, {})).filter((i) => i.rule !== "sample-picture");
          expect(bad.map(label)).toEqual([]);
          // sample pictures that appear must really be sample ids
          for (const i of checkPrintContract(d, {}).filter((x) => x.rule === "sample-picture")) expect(isSampleImageId(i.imageId)).toBe(true);
        });
        it(`${t.id} with the customer's photos: nothing blocks`, () => {
          const photos = customerPhotos(120);
          const d = applyDesignTemplate(blank(size), t, photos);
          const issues = checkPrintContract(d, photoSizes(photos));
          expect(blocks(issues).map(label)).toEqual([]);
        });
        it(`${t.id} with a few photos: only sample pictures may block`, () => {
          const photos = customerPhotos(3);
          const d = applyDesignTemplate(blank(size), t, photos);
          const bad = blocks(checkPrintContract(d, photoSizes(photos))).filter((i) => i.rule !== "sample-picture");
          expect(bad.map(label)).toEqual([]);
        });
      }
    });
  }
});

describe("print contract invariants: sample books", () => {
  const names = new Set<string>(Object.keys(SAMPLE_PICTURES));
  for (const id of SAMPLE_BOOK_IDS) {
    for (const size of SIZES) {
      it(`${id} at ${size.id}: no block except the sample pictures' own size`, () => {
        const book = buildSampleBook(id);
        const sizes = Object.fromEntries(Object.entries(book.images).map(([k, v]) => [k, { width: v.width, height: v.height }]));
        // A sample book is a photo book; on a children's trim only the shape is checked, so its page count is not.
        const design = { ...book.design, sizeId: size.id, kind: size.kind };
        const bad = blocks(checkPrintContract(size.kind === "children" ? { ...design, pages: design.pages.slice(0, 32) } : design, sizes)).filter((i) => !(i.imageId && names.has(i.imageId)));
        expect(bad.map(label)).toEqual([]);
      });
    }
  }
});

describe("print contract invariants: the guard itself", () => {
  it("fails when a template is pushed outside the contract", () => {
    const t = DESIGN_TEMPLATES.find((x) => x.interior)!;
    const d = applyDesignTemplate(blank(SIZES[0]), t, customerPhotos(120));
    const broken: StudioDesign = { ...d, pages: d.pages.map((p, i) => i === 0 ? { ...p, items: [{ id: "x", kind: "text", x: -5, y: 40, w: 30, h: 10, rotation: 0, text: "Off the page", size: 4 }] } : p) };
    expect(blocks(checkPrintContract(broken, photoSizes(customerPhotos(120)))).map((i) => i.rule)).toContain("text-outside-trim");
  });
});
