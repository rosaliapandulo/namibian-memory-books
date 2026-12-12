import { sampleCover, sampleImages, type SampleQuality } from "./StudioTemplatePreview";
import { kitOf, markKitPages } from "@/lib/book/look-kit";
import type { DesignTemplate } from "@/lib/book/design-templates";
import { newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { getLayout } from "@/lib/book/layouts";
import type { BookPageData, LayoutId, RenderImage } from "@/lib/book/types";
import { templateToDesign } from "@/lib/book/template-data";

/** The cover is s1. The inside pages draw from s2 to s6, so the cover picture is never repeated on page 1. */
const INSIDE = ["s2", "s3", "s4", "s5", "s6"] as const;
function distinctInteriorPhotos(template: DesignTemplate): string[] {
  const images = sampleImages(template);
  const seen = new Set([images["s1"]?.url]);
  return INSIDE.filter((id) => {
    const url = images[id]?.url;
    if (!url || seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}

const slotsOf = (id: LayoutId) => getLayout(id).slots.length;

function samplePage(template: DesignTemplate, layoutId: LayoutId, photos: string[], n: number): BookPageData {
  return {
    ...newStudioPage(layoutId, photos),
    text: template.captions[n % template.captions.length] ?? "",
    ...(template.sampleBorder ? { photoBorder: template.sampleBorder } : {}),
  };
}

/**
 * The four pages a gallery card shows (two spreads). Templates with stored pages show their own pages 1, 2, 5 and 6.
 * Other templates use their own layouts and captions with pictures taken from the template's row in order. The pictures are never
 * repeated on one card: each page only takes a layout that still leaves one picture for every page after it.
 */
export function sampleCardPages(template: DesignTemplate): BookPageData[] {
  if (template.interior) { const pages = templateToDesign(template.interior).pages; return [0, 1, 4, 5].map((i) => pages[i]).filter((p): p is BookPageData => !!p); }
  const layouts: LayoutId[] = template.layouts.length ? template.layouts : ["full-caption", "two-rows"];
  const available = distinctInteriorPhotos(template);
  let left = available.length, used = 0;
  return markKitPages(Array.from({ length: 4 }, (_, k) => {
    if (!left) return samplePage(template, "full-text", [], k);
    const room = Math.max(1, left - (3 - k));
    const layout = [...layouts.slice(k % layouts.length), ...layouts.slice(0, k % layouts.length)].find((id) => slotsOf(id) <= room) ?? "full";
    const take = Math.min(slotsOf(layout), left);
    const photos = available.slice(used, used + take);
    used += take; left -= take;
    return samplePage(template, layout, photos, k);
  }), kitOf(template.palette));
}

/** Interior pages for a longer sample (the flip-through): the template's layouts in order, each sample photograph used at most once. */
export function sampleInteriorPages(template: DesignTemplate, count: number): BookPageData[] {
  if (template.interior) return templateToDesign(template.interior).pages.slice(0, count);
  const layouts: LayoutId[] = template.layouts.length ? template.layouts : ["full-caption", "two-rows"];
  const available = distinctInteriorPhotos(template);
  let used = 0;
  return markKitPages(Array.from({ length: count }, (_, i) => {
    const preferred = layouts[i % layouts.length]!;
    const left = available.length - used;
    const layout = left === 0 ? "full-text" : slotsOf(preferred) <= left ? preferred : "full-caption";
    const photos = available.slice(used, used + slotsOf(layout));
    used += photos.length;
    return samplePage(template, layout, photos, i);
  }), kitOf(template.palette));
}

/**
 * A finished sample book for a design template: its real cover, its own page layouts and colours, its captions and the sample
 * pictures. Drawn by the real renderer, so it matches what a customer would get.
 */
export function buildSampleDesign(template: DesignTemplate, quality: SampleQuality = "full"): { design: StudioDesign; images: Record<string, RenderImage> } {
  if (template.interior) {
    const design = templateToDesign(template.interior);
    return { design: { ...design, palette: template.palette, front: sampleCover(template) }, images: sampleImages(template, quality) };
  }
  return {
    design: { version: 1, binding: "hardcover", front: sampleCover(template), back: sampleCover(template, true), pages: sampleInteriorPages(template, 8), palette: template.palette },
    images: sampleImages(template, quality),
  };
}
