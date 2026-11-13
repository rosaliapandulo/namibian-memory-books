import { newStudioPage, type StudioCover, type StudioDesign, type StudioPalette } from "./studio";
import type { LayoutId } from "./types";

// Reusable, original design templates. Add a new entry here to add a design; the editor needs no changes.
export const DESIGN_CATEGORIES = [
  "Minimalist & elegant", "Family memories", "Weddings & anniversaries", "Baby & children",
  "Travel & Namibia", "Birthdays & celebrations", "Graduation & achievements", "Modern & bold",
] as const;
export type DesignCategory = (typeof DESIGN_CATEGORIES)[number];

export type DesignTemplate = {
  id: string; name: string; category: DesignCategory; description: string;
  palette: StudioPalette;
  cover: Pick<StudioCover, "style" | "font" | "placement" | "subtitle">;
  backTitle: string;
  layouts: LayoutId[];
  sampleCaption: string;
  sample: "wedding" | "family" | "baby" | "travel" | "birthday" | "graduation" | "covers";
};

const p = (paper: string, ink: string, accent: string, cover: string, coverText: string, italic = false): StudioPalette => ({ paper, ink, accent, cover, coverText, italic });

export const DESIGN_TEMPLATES: DesignTemplate[] = [
  { id: "quiet-ivory", name: "Quiet Ivory", category: "Minimalist & elegant", description: "Generous white space, thin rules and a calm serif.", palette: p("oklch(0.99 0.004 85)", "oklch(0.25 0.01 60)", "oklch(0.25 0.01 60)", "oklch(0.97 0.01 85)", "oklch(0.25 0.01 60)"), cover: { style: "minimal", font: "serif", placement: "center", subtitle: "Selected moments" }, backTitle: "", layouts: ["framed", "full", "two-columns", "framed"], sampleCaption: "A quiet afternoon", sample: "covers" },
  { id: "charcoal-gallery", name: "Charcoal Gallery", category: "Minimalist & elegant", description: "Gallery-style full bleeds on deep charcoal.", palette: p("oklch(0.24 0.005 60)", "oklch(0.95 0.005 80)", "oklch(0.8 0.02 80)", "oklch(0.2 0.005 60)", "oklch(0.95 0.005 80)"), cover: { style: "photo", font: "sans", placement: "bottom", subtitle: "Photographs" }, backTitle: "", layouts: ["full", "framed", "two-rows", "full"], sampleCaption: "Light and shadow", sample: "travel" },
  { id: "sunday-table", name: "Sunday Table", category: "Family memories", description: "Warm sage and cream, made for family stories.", palette: p("oklch(0.97 0.012 110)", "oklch(0.32 0.03 140)", "oklch(0.58 0.06 145)", "oklch(0.55 0.05 145)", "oklch(0.97 0.012 100)"), cover: { style: "editorial", font: "serif", placement: "bottom", subtitle: "Stories worth keeping" }, backTitle: "Made with love", layouts: ["full-caption", "grid-4", "feature-left", "two-columns"], sampleCaption: "Everyone around the table", sample: "family" },
  { id: "golden-vows", name: "Golden Vows", category: "Weddings & anniversaries", description: "Ivory pages, gold accents and romantic italic titles.", palette: p("oklch(0.975 0.012 85)", "oklch(0.32 0.03 60)", "oklch(0.7 0.1 80)", "oklch(0.93 0.025 85)", "oklch(0.4 0.06 70)", true), cover: { style: "linen", font: "serif", placement: "bottom", subtitle: "The day we said yes" }, backTitle: "Forever starts here", layouts: ["framed", "full", "two-columns", "full-caption", "feature-left"], sampleCaption: "Our first dance", sample: "wedding" },
  { id: "silver-years", name: "Silver Years", category: "Weddings & anniversaries", description: "Soft dove grey and rose for anniversaries.", palette: p("oklch(0.97 0.006 20)", "oklch(0.33 0.02 20)", "oklch(0.7 0.06 15)", "oklch(0.82 0.04 18)", "oklch(0.3 0.03 20)", true), cover: { style: "editorial", font: "serif", placement: "top", subtitle: "Twenty-five years together" }, backTitle: "Still us", layouts: ["full-caption", "two-rows", "framed", "two-columns"], sampleCaption: "Then and now", sample: "wedding" },
  { id: "little-steps", name: "Little Steps", category: "Baby & children", description: "Blush and butter tones with airy layouts.", palette: p("oklch(0.985 0.012 60)", "oklch(0.42 0.04 30)", "oklch(0.78 0.08 30)", "oklch(0.9 0.05 70)", "oklch(0.42 0.05 35)", true), cover: { style: "editorial", font: "serif", placement: "bottom", subtitle: "Our first year together" }, backTitle: "Hello, little one", layouts: ["framed", "two-rows", "full-caption", "feature-left"], sampleCaption: "First smile", sample: "baby" },
  { id: "red-dunes", name: "Red Dunes", category: "Travel & Namibia", description: "Sossusvlei terracotta with bold photographic covers.", palette: p("oklch(0.96 0.02 70)", "oklch(0.3 0.05 40)", "oklch(0.58 0.13 40)", "oklch(0.55 0.13 40)", "oklch(0.97 0.015 80)"), cover: { style: "photo", font: "serif", placement: "bottom", subtitle: "A story in red sand" }, backTitle: "Until next time, Namib", layouts: ["full", "two-rows", "full-caption", "feature-left"], sampleCaption: "Sunrise over the dunes", sample: "travel" },
  { id: "skeleton-coast", name: "Skeleton Coast Journal", category: "Travel & Namibia", description: "Fog-blue and sand, like a well-worn road journal.", palette: p("oklch(0.95 0.02 85)", "oklch(0.3 0.03 240)", "oklch(0.5 0.05 230)", "oklch(0.42 0.04 235)", "oklch(0.95 0.02 85)"), cover: { style: "editorial", font: "sans", placement: "top", subtitle: "Swakopmund · Etosha · Windhoek" }, backTitle: "The road is the destination", layouts: ["feature-left", "full-caption", "grid-4", "two-columns"], sampleCaption: "Mile 108", sample: "travel" },
  { id: "confetti-pop", name: "Confetti Pop", category: "Birthdays & celebrations", description: "Coral and sunshine with joyful sans headings.", palette: p("oklch(0.985 0.012 80)", "oklch(0.3 0.05 20)", "oklch(0.68 0.17 28)", "oklch(0.72 0.15 30)", "oklch(0.99 0.005 80)"), cover: { style: "editorial", font: "sans", placement: "bottom", subtitle: "Here's to you" }, backTitle: "Make a wish", layouts: ["grid-4", "full-caption", "two-columns", "feature-left"], sampleCaption: "Blowing out the candles", sample: "birthday" },
  { id: "honour-roll", name: "Honour Roll", category: "Graduation & achievements", description: "Deep navy and gold for a proud, classic finish.", palette: p("oklch(0.98 0.005 250)", "oklch(0.28 0.06 260)", "oklch(0.72 0.11 80)", "oklch(0.28 0.07 262)", "oklch(0.88 0.08 85)"), cover: { style: "linen", font: "serif", placement: "center", subtitle: "The hard work paid off" }, backTitle: "The future starts here", layouts: ["full-caption", "two-columns", "feature-left", "framed"], sampleCaption: "Cap in the air", sample: "graduation" },
  { id: "electric-kalahari", name: "Electric Kalahari", category: "Modern & bold", description: "High-contrast black and saffron with big type.", palette: p("oklch(0.98 0.01 90)", "oklch(0.18 0.01 60)", "oklch(0.8 0.16 80)", "oklch(0.82 0.16 82)", "oklch(0.18 0.01 60)"), cover: { style: "editorial", font: "sans", placement: "top", subtitle: "Big moments" }, backTitle: "", layouts: ["full", "grid-4", "two-rows", "feature-left"], sampleCaption: "Loud and proud", sample: "birthday" },
  { id: "ocean-block", name: "Ocean Block", category: "Modern & bold", description: "Atlantic teal colour blocks and crisp layouts.", palette: p("oklch(0.97 0.01 200)", "oklch(0.25 0.04 220)", "oklch(0.55 0.1 200)", "oklch(0.45 0.09 205)", "oklch(0.97 0.01 200)"), cover: { style: "photo", font: "sans", placement: "center", subtitle: "Summer on the coast" }, backTitle: "", layouts: ["two-columns", "full", "grid-4", "full-caption"], sampleCaption: "Waves at Walvis Bay", sample: "family" },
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

/** Applies a template's colours, fonts and layouts; keeps the title, every placed photo (in order) and captions. */
export function applyDesignTemplate(design: StudioDesign, template: DesignTemplate, order: string[]): StudioDesign {
  const placed = design.pages.flatMap((pg) => pg.slots.map((s) => s.imageId)).filter((id): id is string => !!id);
  const photos = [...new Set([...placed, ...order])];
  const captions = design.pages.map((pg) => pg.text);
  const pages = [];
  let i = 0;
  do {
    const page = newStudioPage(template.layouts[pages.length % template.layouts.length] ?? "full", photos.slice(i));
    i += Math.max(1, page.slots.length);
    pages.push({ ...page, text: captions[pages.length] ?? "" });
  } while (i < photos.length);
  const textColour = "template" as const;
  return {
    ...design, templateId: template.id, palette: template.palette, pages,
    front: { ...design.front, ...template.cover, subtitle: !design.front.subtitle || design.front.subtitle === getDesignTemplate(design.templateId)?.cover.subtitle ? template.cover.subtitle : design.front.subtitle, colour: "template", textColour, imageId: design.front.imageId ?? photos[0] ?? null },
    back: { ...design.back, style: "minimal", font: template.cover.font, placement: "center", colour: "template", textColour, title: !design.back.title || design.back.title === getDesignTemplate(design.templateId)?.backTitle ? template.backTitle : design.back.title },
  };
}
