import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { applyDesignTemplate, DESIGN_TEMPLATES, designSampleImages, getDesignTemplate, getInteriorData } from "./design-templates";
import { isSampleImageId } from "./sample-images";
import { buildSampleBook, SAMPLE_BOOK_IDS } from "./sample-book-registry";
import { migrateStudio, studioUsedImageIds, type StudioDesign } from "./studio";
import { normalizeStudio, templateToDesign } from "./template-data";
import { buildSampleDesign } from "@/components/site/sample-design";
import { previewUrlFor } from "./sample-photos";

const interior = DESIGN_TEMPLATES.filter((t) => t.interior);
const galleryCovers: Record<string, string> = {
  "childrens-story-book": "/samples/baby-feet-held.jpg",
  "school-yearbook": "/samples/themes/graduation.webp",
  "family-cookbook": "/samples/themes/family.webp",
  "portrait-gallery": "/samples/themes/wedding.webp",
};
const blank = (): StudioDesign => migrateStudio({ title: "Our trip", order: [], layouts: {} as never, studio: undefined } as never);
const pageTextOf = (d: StudioDesign) => d.pages.flatMap((p) => [p.text, ...(p.items ?? []).map((i) => i.text ?? "")]).filter(Boolean);
const textOf = (d: StudioDesign) => [d.front.title, d.front.subtitle, d.front.dedication, d.back.title, ...d.pages.flatMap((p) => [p.text, ...(p.items ?? []).map((i) => i.text ?? "")])].filter(Boolean);

describe("sample magazine templates", () => {
  it("registers every sample book as a design template with its stored pages, except the website sample", () => {
    expect(interior.map((t) => t.id).sort()).toEqual(SAMPLE_BOOK_IDS.filter((id) => id !== "namibia-sample-magazine").sort());
    for (const t of interior) expect(t.interior!.pages.length).toBeGreaterThanOrEqual(20);
    expect(getDesignTemplate("travel-magazine")).toMatchObject({ name: "Travel magazine, blue-grey and sand", category: "Travel and Namibia" });
  });
  it("the Namibia magazine is a website sample: it is not in the gallery, but its old id still finds its pictures", () => {
    expect(DESIGN_TEMPLATES.some((t) => t.id === "namibia-sample-magazine")).toBe(false);
    expect(getInteriorData("namibia-sample-magazine")!.pages.length).toBeGreaterThanOrEqual(20);
    const saved = { ...blank(), templateId: "namibia-sample-magazine" };
    expect(Object.keys(designSampleImages(saved))).toHaveLength(15);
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
      it("uses plain copy: no em dashes, and no real place name", () => {
        const all = textOf(templateToDesign(data)).join(" | ");
        expect(all).not.toMatch(/[—–]/);
        expect(all).not.toMatch(/Sossusvlei|Etosha|Windhoek|Deadvlei|Walvis|Lüderitz|Luderitz|Damaraland|Zambezi|Kalahari/);
        expect(all).not.toMatch(/Spitzkoppe|Kolmanskop|Swakopmund|Skeleton Coast|Fish River/);
      });
      it("shows sample pictures and words until the customer adds photos", () => {
        const applied = applyDesignTemplate(blank(), t, []);
        expect(applied.templateId).toBe(t.id);
        expect(applied.pages).toHaveLength(data.pages.length);
        expect(textOf(applied).length).toBeGreaterThan(10);
        expect(Object.keys(designSampleImages(applied))).toHaveLength(data.images.length);
      });
      it("swaps three uploaded photos in slot by slot, keeps the other samples, and turns the sample words into generic ones", () => {
        const applied = applyDesignTemplate(blank(), t, ["p1", "p2", "p3"]);
        expect(applied.front.imageId).toBe("p1");
        const ids = new Set(applied.pages.flatMap((p) => p.slots.map((s) => s.imageId)));
        expect(ids.has("p2") && ids.has("p3")).toBe(true);
        expect(ids.has("s1") || ids.has("s2")).toBe(false);
        // A book that uses only three pictures has none left over; the others keep their sample pictures.
        expect([...ids].some((id) => isSampleImageId(id))).toBe(data.images.length > 3);
        const original = pageTextOf(templateToDesign(data)).filter((x) => x.length > 12);
        const now = pageTextOf(applied);
        for (const w of original) expect(now).not.toContain(w);
        expect(applied.pages.some((p) => p.text !== "" || (p.items ?? []).some((i) => i.kind === "text"))).toBe(true);
        expect([...studioUsedImageIds(applied)].sort()).toEqual(["p1", "p2", "p3"]);
        expect(applied.front.title).toBe("Our trip");
      });
      it("places extra uploaded photos on added pages", () => {
        const many = Array.from({ length: 40 }, (_, n) => `p${n}`);
        const applied = applyDesignTemplate(blank(), t, many);
        expect([...studioUsedImageIds(applied)].sort()).toEqual([...many].sort());
        expect(applied.pages.length).toBeGreaterThan(data.pages.length);
      });
      it("draws a gallery card: sample cover and spreads come from the stored pages, with the light picture copies on cards", () => {
        const sample = buildSampleDesign(t);
        expect(sample.design.pages).toHaveLength(data.pages.length);
        const cover = galleryCovers[t.id] ?? data.images[0]!.src;
        const thumbnail = cover.startsWith("/samples/themes/") ? cover.replace(".webp", "-640.webp") : previewUrlFor(cover);
        expect(sample.images["s1"]?.url).toBe(cover);
        expect(buildSampleDesign(t, "preview").images["s1"]?.url).toBe(thumbnail);
        expect(existsSync(join(process.cwd(), "public", thumbnail))).toBe(true);
      });
    });
  }
  it("builder output is a valid design (no repairs needed)", () => {
    for (const id of SAMPLE_BOOK_IDS) expect(normalizeStudio(buildSampleBook(id).design).issues).toEqual([]);
  });
});
