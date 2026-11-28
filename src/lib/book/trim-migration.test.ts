import { describe, expect, it } from "vitest";
import { sheetSize } from "./print-spec";
import { buildSampleBook, SAMPLE_BOOK_IDS } from "./sample-book-registry";
import { designToTemplate, normalizeStudio, templateToDesign } from "./template-data";
import { migrateStudio, type StudioDesign } from "./studio";
import { bookLimits, trimAspect, trimById } from "./trims";
import { checkPrintContract } from "@/lib/print/issues";
import { pageMm } from "@/lib/print/geometry";
import { printedPageCountFor } from "@/lib/print/contract";

/** The shape of a draft saved before page shapes existed: no `sizeId`, no `kind`. */
const oldDraft = (id: (typeof SAMPLE_BOOK_IDS)[number]): StudioDesign => {
  const { sizeId: _s, kind: _k, ...rest } = buildSampleBook(id).design;
  return rest as StudioDesign;
};

describe("older drafts stay square 20 cm", () => {
  for (const id of SAMPLE_BOOK_IDS) {
    it(`${id}: no size and no kind means the 20 cm square photo book, with nothing repaired`, () => {
      const old = oldDraft(id);
      expect("sizeId" in old || "kind" in old).toBe(false);
      const { design, issues } = normalizeStudio(old);
      expect(issues).toEqual([]);
      expect(design.sizeId).toBeUndefined();
      expect(design.kind).toBeUndefined();
      expect(trimById(design.sizeId).id).toBe("square-20");
      expect(trimAspect(design.sizeId)).toBe(1);
      expect(pageMm(design)).toEqual({ widthMm: 200, heightMm: 200 });
      expect(sheetSize(design.sizeId, 3)).toMatchObject({ trimMm: 200, trimHeightMm: 200, sheetMm: 206, sheetHeightMm: 206 });
      expect(bookLimits(design)).toMatchObject({ kind: "photo", min: 20, max: 100 });
      expect(printedPageCountFor(design.sizeId, design.pages.length)).toBe(Math.max(20, Math.ceil(design.pages.length / 10) * 10));
    });
    it(`${id}: checks the same on an old draft as on the same book set to square-20`, () => {
      const old = oldDraft(id);
      const explicit = { ...old, sizeId: "square-20" as const };
      const images = Object.fromEntries(Object.entries(buildSampleBook(id).images).map(([k, v]) => [k, { width: v.width, height: v.height }]));
      expect(checkPrintContract(old, images)).toEqual(checkPrintContract(explicit, images));
    });
  }

  it("keeps a draft that already says square-30 or square-20, and a draft saved with migrateStudio as it is", () => {
    for (const sizeId of ["square-20", "square-30"] as const) {
      const saved = { ...oldDraft("travel-magazine"), sizeId };
      const again = migrateStudio({ title: "x", order: [], layouts: [], studio: saved });
      expect(again.sizeId).toBe(sizeId);
      expect(normalizeStudio(again).design.sizeId).toBe(sizeId);
    }
  });

  it("survives a trip through saved JSON", () => {
    const json = JSON.stringify(oldDraft("family-cookbook"));
    const back = JSON.parse(json) as StudioDesign;
    expect(normalizeStudio(back).design).toEqual(back);
  });
});

describe("normalizeStudio keeps and checks the page shape", () => {
  const base = oldDraft("childrens-story-book");
  it("keeps every real trim and kind", () => {
    for (const [sizeId, kind] of [["square-15", "children"], ["a5-portrait", "children"], ["a5-landscape", "children"], ["square-30", "photo"], ["square-20", "children"]] as const) {
      const { design, issues } = normalizeStudio({ ...base, sizeId, kind });
      expect(issues).toEqual([]);
      expect([design.sizeId, design.kind]).toEqual([sizeId, kind]);
    }
  });
  it("replaces an unknown size with the default and says so", () => {
    const { design, issues } = normalizeStudio({ ...base, sizeId: "landscape-a4" as never });
    expect(design.sizeId).toBeUndefined();
    expect(issues).toEqual(['Book size "landscape-a4" does not exist, so the 20 cm square is used.']);
  });
  it("drops a kind the shape cannot carry or that does not exist", () => {
    const photoA5 = normalizeStudio({ ...base, sizeId: "a5-portrait", kind: "photo" });
    expect(photoA5.design.sizeId).toBe("a5-portrait");
    expect(photoA5.design.kind).toBeUndefined();
    expect(photoA5.issues).toHaveLength(1);
    expect(bookLimits(photoA5.design).kind).toBe("children");
    const nonsense = normalizeStudio({ ...base, kind: "magazine" as never });
    expect(nonsense.design.kind).toBeUndefined();
    expect(nonsense.issues).toHaveLength(1);
  });
  it("a template keeps its shape and kind when it is saved and loaded", () => {
    const d = { ...buildSampleBook("childrens-story-book").design, sizeId: "a5-landscape" as const, kind: "children" as const };
    const t = designToTemplate(d, { id: "x", name: "X", category: "Travel and Namibia", images: buildSampleBook("childrens-story-book").images, credit: "x" });
    expect([t.sizeId, t.kind]).toEqual(["a5-landscape", "children"]);
    const back = templateToDesign(t);
    expect([back.sizeId, back.kind]).toEqual(["a5-landscape", "children"]);
  });
});
