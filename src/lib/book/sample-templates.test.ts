import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { applyDesignTemplate, DESIGN_TEMPLATES, designSampleImages, getDesignTemplate } from "./design-templates";
import { isSampleImageId } from "./sample-images";
import { buildSampleBook, SAMPLE_BOOK_IDS } from "./sample-book-registry";
import { DEADVLEI_BASE } from "./sample-book";
import { migrateStudio, studioUsedImageIds, type StudioDesign } from "./studio";
import { normalizeStudio, templateToDesign } from "./template-data";
import { samplePhotoKeys } from "@/components/site/StudioTemplatePreview";
import { buildSampleDesign } from "@/components/site/sample-design";

const interior = DESIGN_TEMPLATES.filter((t) => t.interior);
const blank = (): StudioDesign => migrateStudio({ title: "Our trip", order: [], layouts: {} as never, studio: undefined } as never);
const textOf = (d: StudioDesign) => [d.front.title, d.front.subtitle, d.front.dedication, d.back.title, ...d.pages.flatMap((p) => [p.text, ...(p.items ?? []).map((i) => i.text ?? "")])].filter(Boolean);

describe("sample magazine templates", () => {
  it("registers every sample book as a design template with its stored pages", () => {
    expect(interior.map((t) => t.id).sort()).toEqual([...SAMPLE_BOOK_IDS].sort());
    for (const t of interior) expect(t.interior!.pages.length).toBeGreaterThanOrEqual(20);
    expect(getDesignTemplate("namibia-sample-magazine")).toMatchObject({ name: "Namibia Sample Magazine", category: "Travel & Namibia" });
  });
  it("the Namibia magazine keeps the Deadvlei at Dawn palette", () => {
    expect(DEADVLEI_BASE.palette).toEqual(getDesignTemplate("photo-deadvlei")!.palette);
    expect(DEADVLEI_BASE.backTitle).toBe(getDesignTemplate("photo-deadvlei")!.backTitle);
  });
  for (const t of interior) {
    describe(t.name, () => {
      const data = t.interior!;
      it("points at sample pictures by URL (ids s1..sN) that exist, never embedded data, and says AI-generated", () => {
        expect(data.images.map((i) => i.id)).toEqual(data.images.map((_, n) => `s${n + 1}`));
        for (const i of data.images) {
          expect(i.src.startsWith("/samples/")).toBe(true);
          expect(existsSync(join(process.cwd(), "public", i.src))).toBe(true);
          expect(i.credit).toMatch(/AI-generated/);
        }
        expect(JSON.stringify(data)).not.toMatch(/data:image/);
      });
      it("is a clean design: valid layouts, slot counts and clip art, every photo id is a sample", () => {
        const design = templateToDesign(data);
        expect(normalizeStudio(design).issues).toEqual([]);
        expect([...studioUsedImageIds(design)]).toEqual([]);
        const ids = [design.front.imageId, ...design.pages.flatMap((p) => p.slots.map((s) => s.imageId))].filter(Boolean) as string[];
        for (const id of ids) expect(isSampleImageId(id)).toBe(true);
      });
      it("uses plain copy: no em dashes and no place that is not one of the five named", () => {
        const all = textOf(templateToDesign(data)).join(" | ");
        expect(all).not.toMatch(/[\u2014\u2013]/);
        expect(all).not.toMatch(/Sossusvlei|Etosha|Windhoek|Deadvlei|Walvis|Lüderitz|Luderitz|Damaraland|Zambezi|Kalahari/);
      });
      it("shows sample pictures and words until the customer adds photos", () => {
        const applied = applyDesignTemplate(blank(), t, []);
        expect(applied.templateId).toBe(t.id);
        expect(applied.pages).toHaveLength(data.pages.length);
        expect(textOf(applied).length).toBeGreaterThan(10);
        expect(Object.keys(designSampleImages(applied))).toHaveLength(data.images.length);
      });
      it("swaps three uploaded photos in slot by slot, keeps the other samples, and drops the sample words", () => {
        const applied = applyDesignTemplate(blank(), t, ["p1", "p2", "p3"]);
        expect(applied.front.imageId).toBe("p1");
        const ids = new Set(applied.pages.flatMap((p) => p.slots.map((s) => s.imageId)));
        expect(ids.has("p2") && ids.has("p3")).toBe(true);
        expect(ids.has("s1") || ids.has("s2")).toBe(false);
        expect([...ids].some((id) => isSampleImageId(id))).toBe(true);
        expect(applied.pages.every((p) => p.text === "")).toBe(true);
        expect(applied.pages.flatMap((p) => p.items ?? []).filter((i) => i.kind === "text")).toHaveLength(0);
        expect([...studioUsedImageIds(applied)].sort()).toEqual(["p1", "p2", "p3"]);
        expect(applied.front.title).toBe("Our trip");
      });
      it("places extra uploaded photos on added pages", () => {
        const many = Array.from({ length: 40 }, (_, n) => `p${n}`);
        const applied = applyDesignTemplate(blank(), t, many);
        expect([...studioUsedImageIds(applied)].sort()).toEqual([...many].sort());
        expect(applied.pages.length).toBeGreaterThan(data.pages.length);
      });
      it("draws a gallery card: sample cover and spreads come from the stored pages", () => {
        const sample = buildSampleDesign(t);
        expect(sample.design.pages).toHaveLength(data.pages.length);
        expect(sample.images["s1"]?.url).toBe(data.images[0]!.src);
      });
    });
  }
  it("builder output is a valid design (no repairs needed)", () => {
    for (const id of SAMPLE_BOOK_IDS) expect(normalizeStudio(buildSampleBook(id).design).issues).toEqual([]);
  });
  it("the five place covers lead with their own picture", () => {
    const lead = (id: string) => samplePhotoKeys(getDesignTemplate(id)!)[0];
    expect(lead("cover-spitzkoppe")).toBe("spitzkoppe");
    expect(lead("cover-fish-river")).toBe("fish-river-canyon");
    expect(lead("cover-kolmanskop")).toBe("kolmanskop");
    expect(lead("cover-skeleton-coast")).toBe("skeleton-coast");
    expect(lead("cover-swakopmund")).toBe("swakopmund");
    for (const k of ["spitzkoppe", "fish-river-canyon", "kolmanskop", "skeleton-coast", "swakopmund"]) expect(existsSync(join(process.cwd(), "public/samples/places", `${k}.webp`))).toBe(true);
  });
});
