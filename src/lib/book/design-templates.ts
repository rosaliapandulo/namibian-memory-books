import { autofillStudio, newStudioPage, padStudioPages, STARTER_LAYOUTS, type CoverItem, type CoverDecoration, type CoverItemColour, type StudioCover, type StudioDesign, type StudioPalette } from "./studio";
import type { LayoutId, RenderImage } from "./types";
import { templateImages, templateToDesign, type StudioTemplateData } from "./template-data";
import { isSampleImageId } from "./sample-images";
import { NAMIBIA_SAMPLE_MAGAZINE } from "./templates-data/namibia-sample-magazine";
import { MAGAZINE_COAST } from "./templates-data/magazine-coast";
import { GALLERY_PORTRAITS } from "./templates-data/gallery-portraits";

// Reusable, original design templates. Add a new entry here to add a design; the editor needs no changes.
export const DESIGN_CATEGORIES = [
  "Minimalist & elegant", "Family memories", "Weddings & anniversaries", "Baby & children",
  "Travel & Namibia", "Birthdays & celebrations", "Graduation & achievements", "Modern & bold",
] as const;
export type DesignCategory = (typeof DESIGN_CATEGORIES)[number];

export type DesignTemplate = {
  id: string; name: string; category: DesignCategory; description: string;
  palette: StudioPalette;
  cover: Pick<StudioCover, "style" | "font" | "placement" | "subtitle"> & { items?: CoverItem[] };
  backTitle: string;
  layouts: LayoutId[];
  sampleCaption: string;
  sample: "wedding" | "family" | "baby" | "travel" | "birthday" | "graduation" | "covers";
  /** A finished book stored as data (see template-data.ts). When present, applying the template uses these pages instead of cycling `layouts`. */
  interior?: StudioTemplateData;
};

const p = (paper: string, ink: string, accent: string, cover: string, coverText: string, italic = false): StudioPalette => ({ paper, ink, accent, cover, coverText, italic });

/** Namibian destination covers. All share the same interior (paper, ink, accent and page layouts); only the cover differs. */
const NAMIBIA_INTERIOR = { paper: "oklch(0.96 0.02 70)", ink: "oklch(0.3 0.05 40)", accent: "oklch(0.58 0.13 40)" };
const NAMIBIA_LAYOUTS: LayoutId[] = ["full", "two-rows", "full-caption", "feature-left"];
const destination = (id: string, name: string, place: string, description: string, cover: string, light: boolean, clip: CoverDecoration, clipColour: CoverItemColour, caption: string): DesignTemplate => ({
  id, name, category: "Travel & Namibia", description,
  palette: p(NAMIBIA_INTERIOR.paper, NAMIBIA_INTERIOR.ink, NAMIBIA_INTERIOR.accent, cover, light ? "oklch(0.97 0.015 80)" : "oklch(0.25 0.03 50)"),
  cover: { style: "minimal", font: "serif", placement: "bottom", subtitle: place, items: [
    { id: `${id}-art`, kind: "decoration", decoration: clip, colour: clipColour, x: 18, y: 7, w: 64, h: 60, rotation: 0 },
    { id: `${id}-line`, kind: "decoration", decoration: "line", colour: clipColour, x: 38, y: 68, w: 24, h: 6, rotation: 0 },
  ] },
  backTitle: "Until next time, Namibia", layouts: NAMIBIA_LAYOUTS, sampleCaption: caption, sample: "travel",
});

/** Photograph-led cover: the picture runs edge to edge and the title sits over a dark foot, like a printed hardback. */
const photoCover = (id: string, name: string, category: DesignTemplate["category"], description: string, subtitle: string, sample: DesignTemplate["sample"], caption: string, accent: string, backTitle: string, layouts: LayoutId[]): DesignTemplate => ({
  id, name, category, description,
  palette: p("oklch(0.975 0.01 80)", "oklch(0.28 0.02 50)", accent, "oklch(0.22 0.02 50)", "oklch(0.97 0.01 85)", true),
  cover: { style: "photo", font: "serif", placement: "bottom", subtitle },
  backTitle, layouts, sampleCaption: caption, sample,
});

/** A template whose pages come from stored data: the cover, palette and every page are taken from `data`. */
const magazineTemplate = (data: StudioTemplateData, description: string, backTitle: string, layouts: LayoutId[], sample: DesignTemplate["sample"] = "travel"): DesignTemplate => ({
  id: data.id, name: data.name, category: data.category, description, palette: data.palette,
  cover: { style: data.front.style, font: data.front.font, placement: data.front.placement, subtitle: data.front.subtitle },
  backTitle, layouts, sampleCaption: data.pages.find((p) => p.text)?.text ?? data.name, sample, interior: data,
});

export const DESIGN_TEMPLATES: DesignTemplate[] = [
  destination("cover-sossusvlei", "Sossusvlei Dunes", "Sossusvlei · Namib Desert", "Red dunes at Sossusvlei.", "oklch(0.55 0.14 38)", true, "wc-sossusvlei","ivory", "Sunrise on Dune 45"),
  destination("cover-deadvlei", "Deadvlei", "Deadvlei · Namib-Naukluft", "Ancient bare trees on white cracked clay.", "oklch(0.93 0.03 80)", false, "wc-deadvlei","ink", "Deadvlei, Namib-Naukluft"),
  destination("cover-etosha", "Etosha Safari", "Etosha National Park", "An elephant at the waterhole.", "oklch(0.5 0.07 130)", true, "wc-etosha","ivory", "Waterhole at dusk"),
  destination("cover-fish-river", "Fish River Canyon", "Fish River Canyon · Ai-Ais", "The great canyon of the south.", "oklch(0.4 0.08 25)", true, "wc-fish-river","ivory", "Edge of the canyon"),
  destination("cover-skeleton-coast", "Skeleton Coast Wreck", "Skeleton Coast", "A shipwreck on fog-covered sand.", "oklch(0.38 0.05 225)", true, "wc-skeleton-coast","ivory", "Skeleton Coast"),
  destination("cover-swakopmund", "Swakopmund Lighthouse", "Swakopmund · Atlantic coast", "The striped lighthouse by the sea.", "oklch(0.9 0.04 220)", false, "wc-swakopmund","ink", "A day on the coast"),
  destination("cover-spitzkoppe", "Spitzkoppe Arch", "Spitzkoppe · Damaraland", "Granite peaks and the Rock Arch.", "oklch(0.5 0.1 55)", true, "wc-spitzkoppe","ivory", "Camping under the arch"),
  destination("cover-kolmanskop", "Kolmanskop Ghost Town", "Kolmanskop · Lüderitz", "A diamond-town house filling with sand.", "oklch(0.82 0.06 85)", false, "wc-kolmanskop","ink", "Sand in every room"),
  destination("cover-damaraland", "Damaraland Welwitschia", "Damaraland · Twyfelfontein", "The thousand-year-old desert plant.", "oklch(0.6 0.08 160)", true, "wc-damaraland","ivory", "A plant that outlives us all"),
  destination("cover-zambezi", "Zambezi Baobab", "Zambezi Region · Caprivi", "A baobab on the green riverbank.", "oklch(0.35 0.06 150)", true, "wc-zambezi","gold", "Evening on the river"),
  { id: "quiet-ivory", name: "Quiet Ivory", category: "Minimalist & elegant", description: "White pages, thin lines, simple serif text.", palette: p("oklch(0.99 0.004 85)", "oklch(0.25 0.01 60)", "oklch(0.25 0.01 60)", "oklch(0.97 0.01 85)", "oklch(0.25 0.01 60)"), cover: { style: "minimal", font: "serif", placement: "center", subtitle: "Selected moments" }, backTitle: "", layouts: ["framed", "full", "two-columns", "framed"], sampleCaption: "A quiet afternoon", sample: "covers" },
  { id: "charcoal-gallery", name: "Charcoal Gallery", category: "Minimalist & elegant", description: "Dark grey pages with photos filling the page.", palette: p("oklch(0.24 0.005 60)", "oklch(0.95 0.005 80)", "oklch(0.8 0.02 80)", "oklch(0.2 0.005 60)", "oklch(0.95 0.005 80)"), cover: { style: "photo", font: "sans", placement: "bottom", subtitle: "Photographs" }, backTitle: "", layouts: ["full", "framed", "two-rows", "full"], sampleCaption: "Light and shadow", sample: "travel" },
  { id: "sunday-table", name: "Sunday Table", category: "Family memories", description: "Cream pages with green accents. Good for family photos.", palette: p("oklch(0.97 0.012 110)", "oklch(0.32 0.03 140)", "oklch(0.58 0.06 145)", "oklch(0.55 0.05 145)", "oklch(0.97 0.012 100)"), cover: { style: "editorial", font: "serif", placement: "bottom", subtitle: "Stories worth keeping" }, backTitle: "Made with love", layouts: ["full-caption", "grid-4", "feature-left", "two-columns"], sampleCaption: "Everyone around the table", sample: "family" },
  { id: "golden-vows", name: "Golden Vows", category: "Weddings & anniversaries", description: "Cream pages, gold details, italic titles.", palette: p("oklch(0.975 0.012 85)", "oklch(0.32 0.03 60)", "oklch(0.7 0.1 80)", "oklch(0.93 0.025 85)", "oklch(0.4 0.06 70)", true), cover: { style: "linen", font: "serif", placement: "bottom", subtitle: "The day we said yes" }, backTitle: "Forever starts here", layouts: ["framed", "full", "two-columns", "full-caption", "feature-left"], sampleCaption: "Our first dance", sample: "wedding" },
  { id: "silver-years", name: "Silver Years", category: "Weddings & anniversaries", description: "Light grey and pink pages for anniversary photos.", palette: p("oklch(0.97 0.006 20)", "oklch(0.33 0.02 20)", "oklch(0.7 0.06 15)", "oklch(0.82 0.04 18)", "oklch(0.3 0.03 20)", true), cover: { style: "editorial", font: "serif", placement: "bottom", subtitle: "Twenty-five years together" }, backTitle: "Still us", layouts: ["full-caption", "two-rows", "framed", "two-columns"], sampleCaption: "Then and now", sample: "wedding" },
  { id: "little-steps", name: "Little Steps", category: "Baby & children", description: "Pale pink and yellow pages with plenty of space around photos.", palette: p("oklch(0.985 0.012 60)", "oklch(0.42 0.04 30)", "oklch(0.78 0.08 30)", "oklch(0.9 0.05 70)", "oklch(0.42 0.05 35)", true), cover: { style: "editorial", font: "serif", placement: "bottom", subtitle: "Our first year together" }, backTitle: "Hello, little one", layouts: ["framed", "two-rows", "full-caption", "feature-left"], sampleCaption: "First smile", sample: "baby" },
  { id: "red-dunes", name: "Red Dunes", category: "Travel & Namibia", description: "Red-brown pages with a full-photo cover.", palette: p("oklch(0.96 0.02 70)", "oklch(0.3 0.05 40)", "oklch(0.58 0.13 40)", "oklch(0.55 0.13 40)", "oklch(0.97 0.015 80)"), cover: { style: "photo", font: "serif", placement: "bottom", subtitle: "Sossusvlei" }, backTitle: "Until next time, Namib", layouts: ["full", "two-rows", "full-caption", "feature-left"], sampleCaption: "Sunrise over the dunes", sample: "travel" },
  { id: "skeleton-coast", name: "Skeleton Coast Journal", category: "Travel & Namibia", description: "Blue-grey and sand colours.", palette: p("oklch(0.95 0.02 85)", "oklch(0.3 0.03 240)", "oklch(0.5 0.05 230)", "oklch(0.42 0.04 235)", "oklch(0.95 0.02 85)"), cover: { style: "editorial", font: "sans", placement: "bottom", subtitle: "Swakopmund · Etosha · Windhoek" }, backTitle: "The road is the destination", layouts: ["feature-left", "full-caption", "grid-4", "two-columns"], sampleCaption: "Mile 108", sample: "travel" },
  { id: "confetti-pop", name: "Confetti Pop", category: "Birthdays & celebrations", description: "Orange-red and cream pages with plain bold headings.", palette: p("oklch(0.985 0.012 80)", "oklch(0.3 0.05 20)", "oklch(0.68 0.17 28)", "oklch(0.72 0.15 30)", "oklch(0.99 0.005 80)"), cover: { style: "editorial", font: "sans", placement: "bottom", subtitle: "Here's to you" }, backTitle: "Make a wish", layouts: ["grid-4", "full-caption", "two-columns", "feature-left"], sampleCaption: "Blowing out the candles", sample: "birthday" },
  { id: "honour-roll", name: "Honour Roll", category: "Graduation & achievements", description: "Navy and gold.", palette: p("oklch(0.98 0.005 250)", "oklch(0.28 0.06 260)", "oklch(0.72 0.11 80)", "oklch(0.28 0.07 262)", "oklch(0.88 0.08 85)"), cover: { style: "linen", font: "serif", placement: "bottom", subtitle: "The hard work paid off" }, backTitle: "The future starts here", layouts: ["full-caption", "two-columns", "feature-left", "framed"], sampleCaption: "Cap in the air", sample: "graduation" },
  { id: "electric-kalahari", name: "Electric Kalahari", category: "Modern & bold", description: "Black and yellow with large headings.", palette: p("oklch(0.98 0.01 90)", "oklch(0.18 0.01 60)", "oklch(0.8 0.16 80)", "oklch(0.82 0.16 82)", "oklch(0.18 0.01 60)"), cover: { style: "editorial", font: "sans", placement: "bottom", subtitle: "Big moments" }, backTitle: "", layouts: ["full", "grid-4", "two-rows", "feature-left"], sampleCaption: "Birthday", sample: "birthday" },
  { id: "ocean-block", name: "Ocean Block", category: "Modern & bold", description: "Teal and white pages with simple layouts.", palette: p("oklch(0.97 0.01 200)", "oklch(0.25 0.04 220)", "oklch(0.55 0.1 200)", "oklch(0.45 0.09 205)", "oklch(0.97 0.01 200)"), cover: { style: "photo", font: "sans", placement: "bottom", subtitle: "Summer on the coast" }, backTitle: "", layouts: ["two-columns", "full", "grid-4", "full-caption"], sampleCaption: "Waves at Walvis Bay", sample: "family" },
  photoCover("photo-deadvlei", "Deadvlei at Dawn", "Travel & Namibia", "Dead camelthorn trees against the tallest dunes.", "Deadvlei · Namib-Naukluft", "travel", "Deadvlei, Namib-Naukluft", "oklch(0.65 0.14 45)", "Until next time, Namibia", NAMIBIA_LAYOUTS),
  photoCover("photo-dune-walk", "Dune Walk", "Travel & Namibia", "A line of walkers on a red ridge before the heat.", "Sossusvlei · first light", "travel", "Climbing before the heat", "oklch(0.62 0.14 40)", "Until next time, Namibia", NAMIBIA_LAYOUTS),
  photoCover("photo-etosha", "Etosha Wild", "Travel & Namibia", "Elephants at the waterhole, in black and white.", "Etosha National Park", "travel", "Waterhole at dusk", "oklch(0.6 0.02 80)", "Until next time, Namibia", NAMIBIA_LAYOUTS),
  photoCover("photo-golden-hour", "Golden Hour", "Weddings & anniversaries", "Wedding photos in warm light.", "Forever begins", "wedding", "The first dance", "oklch(0.72 0.11 75)", "Forever starts here", ["full", "framed", "two-columns", "full-caption", "feature-left"]),
  photoCover("photo-tiny-beginnings", "Tiny Beginnings", "Baby & children", "Baby photos, first weeks.", "The first weeks", "baby", "First hello", "oklch(0.75 0.08 35)", "Hello, little one", ["framed", "full", "full-caption", "feature-left"]),
  photoCover("photo-big-day", "The Big Day", "Graduation & achievements", "Caps in the air and a day to remember.", "Graduation", "graduation", "Cap in the air", "oklch(0.7 0.1 80)", "Proud of you", ["full-caption", "two-rows", "framed", "feature-left"]),
  magazineTemplate(NAMIBIA_SAMPLE_MAGAZINE, "A twenty-page travel and family magazine: full-page photos, a collage page, pull quotes, page numbers and gold-ruled text pages. Pictures are AI-generated samples.", "Until next time, Namibia", NAMIBIA_LAYOUTS),
  magazineTemplate(MAGAZINE_COAST, "A road-trip magazine in blue-grey and sand: full-page stops, a route page, a contents page, page numbers and a drop cap. Pictures are AI-generated samples.", "The road is the destination", ["feature-left", "full-caption", "grid-4", "two-columns"]),
  magazineTemplate(GALLERY_PORTRAITS, "A quiet portrait gallery on dark pages: full-page photographs, one-line captions, section dividers and small page numbers. Pictures are AI-generated samples.", "", ["full", "framed", "two-rows", "full"], "family"),
];

export const getDesignTemplate = (id: string | undefined) => DESIGN_TEMPLATES.find((t) => t.id === id);

/** New books use template defaults; existing books keep all interior pages and customer content. */
export function selectCoverDesign(design: StudioDesign, template: DesignTemplate, occasionId: string, order: string[]): StudioDesign {
  if (design.templateId === template.id) return { ...design, occasionId };
  const next = applyDesignTemplate(design, template, order);
  return { ...next, occasionId, ...(design.templateId ? { pages: design.pages } : {}) };
}

/** True when the customer has changed styling that applying a new template would replace. */
export function hasCustomStyling(design: StudioDesign): boolean {
  const t = getDesignTemplate(design.templateId);
  if (!t) return design.front.colour !== "ivory" || design.front.style !== "editorial";
  return design.front.style !== t.cover.style || design.front.font !== t.cover.font || design.front.colour !== "template" || design.front.placement !== t.cover.placement;
}

/** The sample pictures a design points at (ids s1, s2, ...), found through its template. Empty for designs without sample pictures. */
export const designSampleImages = (design: Pick<StudioDesign, "templateId">): Record<string, RenderImage> => {
  const data = getDesignTemplate(design.templateId)?.interior;
  return data ? templateImages(data) : {};
};

/**
 * A template with stored pages: the pages, colours, page numbers and clip art come from the data. The customer's photos take the
 * sample pictures' places one by one (cover first); photos left over are placed by Autofill. Sample pictures that are not replaced stay
 * as samples. Once the customer has photos in the book, the sample words are left out, so a caption never describes the wrong picture.
 */
function applyInteriorTemplate(design: StudioDesign, template: DesignTemplate, data: StudioTemplateData, order: string[]): StudioDesign {
  const own = (id: string | null | undefined): id is string => !!id && !isSampleImageId(id);
  const photos = [...new Set([design.front.imageId, ...design.pages.flatMap((pg) => pg.slots.map((s) => s.imageId)), ...order].filter(own))];
  const built = templateToDesign(data, { photos });
  const words = photos.length > 0;
  const pages = words ? built.pages.map((pg) => ({ ...pg, text: "", ...(pg.items ? { items: pg.items.filter((i) => i.kind !== "text") } : {}) })) : built.pages;
  const previous = getDesignTemplate(design.templateId);
  const front = {
    ...built.front, title: design.front.title || built.front.title, date: design.front.date, dedication: words ? design.front.dedication : built.front.dedication,
    subtitle: !design.front.subtitle || design.front.subtitle === previous?.cover.subtitle ? built.front.subtitle : design.front.subtitle,
  };
  const back = { ...built.back, title: !design.back.title || design.back.title === previous?.backTitle ? built.back.title : design.back.title };
  const next: StudioDesign = { ...design, templateId: template.id, palette: template.palette, pages, front, back, ...(built.pageNumbers ? { pageNumbers: built.pageNumbers } : {}) };
  return words ? autofillStudio(next, order.filter(own)).design : next;
}

/** Applies a template's colours, fonts and layouts; keeps the title, every placed photo (in order) and captions. */
export function applyDesignTemplate(design: StudioDesign, template: DesignTemplate, order: string[]): StudioDesign {
  if (template.interior) return applyInteriorTemplate(design, template, template.interior, order);
  const placed = design.pages.flatMap((pg) => pg.slots.map((s) => s.imageId)).filter((id): id is string => !!id);
  const photos = [...new Set([...placed, ...order])];
  const captions = design.pages.map((pg) => pg.text);
  const pages: StudioDesign["pages"] = [];
  let i = 0;
  do {
    const page = newStudioPage(template.layouts[pages.length % template.layouts.length] ?? "full", photos.slice(i));
    i += Math.max(1, page.slots.length);
    const items = design.pages[pages.length]?.items;
    pages.push({ ...page, text: captions[pages.length] ?? "", ...(items?.length ? { items } : {}) });
  } while (i < photos.length);
  const textColour = "template" as const;
  return {
    // Start at the minimum printable page count, in the theme's own mix of layouts.
    ...design, templateId: template.id, palette: template.palette, pages: padStudioPages(pages, undefined, [...new Set([...template.layouts, ...STARTER_LAYOUTS])]),
    front: { ...design.front, ...template.cover, ...(template.cover.items ? { items: template.cover.items.map((i) => ({ ...i, id: crypto.randomUUID() })) } : {}), subtitle: !design.front.subtitle || design.front.subtitle === getDesignTemplate(design.templateId)?.cover.subtitle ? template.cover.subtitle : design.front.subtitle, colour: "template", textColour, imageId: design.front.imageId ?? photos[0] ?? null },
    back: { ...design.back, style: "minimal", font: template.cover.font, placement: "center", colour: "template", textColour, title: !design.back.title || design.back.title === getDesignTemplate(design.templateId)?.backTitle ? template.backTitle : design.back.title },
  };
}
