import { sampleCover, sampleImages } from "./StudioTemplatePreview";
import type { DesignTemplate } from "@/lib/book/design-templates";
import { addCoverItem, newCoverItem, newStudioPage, type CoverDecoration, type CoverItemColour, type StudioDesign } from "@/lib/book/studio";
import type { PhotoBorderId } from "@/lib/book/photo-borders";
import type { BookPageData, RenderImage } from "@/lib/book/types";
import { templateToDesign } from "@/lib/book/template-data";

/** What a theme's sample interior is made of: its own clip art, captions, ink colour for the art and photo border. */
type Flavour = { clips: CoverDecoration[]; captions: string[]; colour: CoverItemColour; border?: PhotoBorderId };

const FLAVOURS: Record<string, Flavour> = {
  "quiet-ivory": { clips: ["line-flourish", "wc-mem-postcard", "line-corner"], captions: ["A quiet afternoon", "Small things we keep", "Tea, slowly"], colour: "ink" },
  "charcoal-gallery": { clips: ["line-trv-camera", "line-corner", "line-flourish"], captions: ["Light and shadow", "Held for a second", "The long exposure"], colour: "gold", border: "thin" },
  "sunday-table": { clips: ["st-fam-braai", "wc-fam-tree", "st-fam-home"], captions: ["Everyone around the table", "Seconds, always", "Home is where they are"], colour: "sage", border: "rounded" },
  "golden-vows": { clips: ["st-wed-rings", "wc-wed-bouquet", "wc-wed-dove"], captions: ["Our first dance", "Just the two of us", "Forever starts here"], colour: "gold", border: "thin" },
  "silver-years": { clips: ["line-wed-bells", "wc-mem-locket", "st-wed-cake"], captions: ["Then and now", "Twenty-five years of us", "Still dancing"], colour: "rose", border: "polaroid" },
  "little-steps": { clips: ["st-baby-teddy", "wc-baby-moon", "st-baby-duck"], captions: ["First smile", "Tiny toes, big love", "Sleepy little one"], colour: "rose", border: "rounded" },
  "red-dunes": { clips: ["wc-sossusvlei", "st-camelthorn", "line-dunes"], captions: ["Sunrise over the dunes", "Climbing before the heat", "Sand in everything"], colour: "terracotta" },
  "skeleton-coast": { clips: ["wc-skeleton-coast", "st-trv-suitcase", "line-dunes"], captions: ["Mile 108", "Fog on the gravel road", "Edge of the world"], colour: "ink", border: "polaroid" },
  "confetti-pop": { clips: ["st-bday-cake", "st-bday-balloons", "wc-bday-gift"], captions: ["Blowing out the candles", "Make a wish!", "Cake for breakfast"], colour: "terracotta", border: "rounded" },
  "honour-roll": { clips: ["st-grad-cap", "wc-grad-diploma", "line-grad-trophy"], captions: ["Cap in the air", "Years of work, one day", "Proud of you"], colour: "gold", border: "thin" },
  "electric-kalahari": { clips: ["st-frd-cheers", "line-sunburst", "wc-frd-headphones"], captions: ["Birthday", "The whole gang", "Turn it up"], colour: "ink" },
  "photo-deadvlei": { clips: ["line-flourish"], captions: ["Deadvlei, Namib-Naukluft", "White clay, red dunes", "Silence, completely"], colour: "ink", border: "thin" },
  "photo-dune-walk": { clips: ["line-flourish"], captions: ["Climbing before the heat", "Sand in everything", "First light"], colour: "ink", border: "thin" },
  "photo-etosha": { clips: ["line-flourish"], captions: ["Waterhole at dusk", "The herd moves on", "Patience"], colour: "ink", border: "thin" },
  "photo-golden-hour": { clips: ["line-flourish"], captions: ["The first dance", "Just the two of us", "Forever starts here"], colour: "gold", border: "thin" },
  "photo-tiny-beginnings": { clips: ["line-flourish"], captions: ["First hello", "Tiny toes, big love", "Sleepy little one"], colour: "rose", border: "thin" },
  "photo-big-day": { clips: ["line-flourish"], captions: ["Cap in the air", "Years of work, one day", "Proud of you"], colour: "gold", border: "thin" },
  "namibia-sample-magazine": { clips: ["line-flourish"], captions: ["Looking through the album", "Spitzkoppe in the late light", "A walk on the jetty"], colour: "terracotta", border: "thin" },
  "magazine-coast": { clips: ["line-flourish"], captions: ["Five places on one road", "Fish River Canyon", "Swakopmund"], colour: "ink", border: "thin" },
  "gallery-portraits": { clips: ["line-flourish"], captions: ["At home", "A hug on graduation day", "A candle by the window"], colour: "gold", border: "thin" },
  "ocean-block": { clips: ["wc-swakopmund", "st-trv-suitcase", "wc-trv-compass"], captions: ["Waves at Walvis Bay", "Salt on our skin", "Sea breeze, no plans"], colour: "sage", border: "rounded" },
};

/** Destination covers share one interior, so each gets its own place's art and the matching captions. */
const destinationFlavour = (template: DesignTemplate): Flavour => {
  const own = template.cover.items?.find((i) => i.kind === "decoration" && i.decoration && i.decoration !== "line")?.decoration ?? "line-dunes";
  return { clips: [own, "line-sunburst", "st-welwitschia"], captions: [template.sampleCaption, "Golden hour, long shadows", "The road we took"], colour: "terracotta" };
};
const flavourOf = (template: DesignTemplate): Flavour =>
  FLAVOURS[template.id] ?? (template.id.startsWith("cover-") ? destinationFlavour(template) : { clips: ["line-flourish", "st-mem-polaroid"], captions: [template.sampleCaption, "A moment worth keeping", "Remember this"], colour: "terracotta" });

/**
 * Interior pages for a theme's sample book: the theme's own layouts, palette, captions, clip art and photo border,
 * with placeholder pictures tinted in the theme's colours. `from` starts later in the sequence for a second spread.
 */
export function sampleInteriorPages(template: DesignTemplate, count: number, from = 0): BookPageData[] {
  // A template with stored pages shows its own: the opening spread, or (from = 2) the spread of pages 5 and 6.
  if (template.interior) return templateToDesign(template.interior).pages.slice(from * 2, from * 2 + count);
  const layouts = template.layouts.length ? template.layouts : (["full", "two-rows"] as const);
  const f = flavourOf(template);
  return Array.from({ length: count }, (_, n) => {
    const i = from + n;
    const page: BookPageData = {
      ...newStudioPage(layouts[i % layouts.length]!, ["s1", "s2", "s3", "s4"].slice(i % 4, (i % 4) + 3)),
      text: i % 2 === 0 ? f.captions[(i / 2) % f.captions.length]! : "",
      ...(f.border ? { photoBorder: f.border } : {}),
    };
    const clip = f.clips[i % f.clips.length]!;
    const right = i % 2 === 0;
    const withArt = addCoverItem(page, newCoverItem("decoration", { decoration: clip, colour: f.colour, x: right ? 72 : 6, y: 4, w: 22, h: 22 }));
    // Every third page gets a second, smaller piece in the opposite top corner.
    return i % 3 === 2 ? addCoverItem(withArt, newCoverItem("decoration", { decoration: f.clips[(i + 1) % f.clips.length]!, colour: f.colour, x: right ? 8 : 72, y: 6, w: 16, h: 16 })) : withArt;
  });
}

/**
 * A finished sample book for a design template: its real cover, its own page layouts and colours, themed clip art,
 * captions and tinted placeholder pictures. Drawn by the real renderer, so it matches what a customer would get.
 */
export function buildSampleDesign(template: DesignTemplate): { design: StudioDesign; images: Record<string, RenderImage> } {
  if (template.interior) return { design: templateToDesign(template.interior), images: sampleImages(template) };
  return {
    design: { version: 1, binding: "hardcover", front: sampleCover(template), back: sampleCover(template, true), pages: sampleInteriorPages(template, 8), palette: template.palette },
    images: sampleImages(template),
  };
}
