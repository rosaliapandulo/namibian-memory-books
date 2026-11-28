import { addCoverItem, newCoverItem, newStudioPage, studioCrop, type CoverItem, type StudioCover, type StudioDesign, type StudioPalette } from "./studio";
import type { BookPageData, CaptionStyle, Crop, LayoutId, PageBorder, RenderImage } from "./types";

/**
 * Sample books built as plain data: a typed StudioDesign made by a pure builder, drawn by the same page renderer
 * as the editor (see src/routes/sample-book.tsx), then turned into template data with designToTemplate
 * (see src/lib/book/templates-data/). The pictures are AI-generated and are shown as samples only.
 */

/** Every picture the sample books use, by short name. All AI-generated (see public/samples/CREDITS.md). */
export const SAMPLE_PICTURES = {
  hero: { url: "/samples/hero-album.webp", width: 1376, height: 768 },
  family: { url: "/samples/family.webp", width: 1264, height: 848 },
  wedding: { url: "/samples/wedding.webp", width: 1264, height: 848 },
  birthday: { url: "/samples/birthday.webp", width: 1264, height: 848 },
  graduation: { url: "/samples/graduation.webp", width: 1264, height: 848 },
  baby: { url: "/samples/baby.webp", width: 1264, height: 848 },
  travel: { url: "/samples/travel.webp", width: 1264, height: 848 },
  memorial: { url: "/samples/memorial.webp", width: 1264, height: 848 },
  calendars: { url: "/samples/calendars.webp", width: 1264, height: 848 },
  prints: { url: "/samples/prints-and-boxes.webp", width: 1264, height: 848 },
  spitzkoppe: { url: "/samples/places/spitzkoppe.webp", width: 1264, height: 848 },
  fishRiver: { url: "/samples/places/fish-river-canyon.webp", width: 1264, height: 848 },
  kolmanskop: { url: "/samples/places/kolmanskop.webp", width: 1264, height: 848 },
  skeletonCoast: { url: "/samples/places/skeleton-coast.webp", width: 1264, height: 848 },
  swakopmund: { url: "/samples/places/swakopmund.webp", width: 1264, height: 848 },
  toddler: { url: "/samples/toddler-first-steps.webp", width: 1264, height: 848 },
  olderCouple: { url: "/samples/older-couple.webp", width: 1264, height: 848 },
  birthdayFriends: { url: "/samples/adult-birthday-friends.webp", width: 1264, height: 848 },
  capToss: { url: "/samples/graduation-cap-toss.webp", width: 1264, height: 848 },
  redDune: { url: "/samples/red-dune-crest-sunrise.webp", width: 1264, height: 848 },
  walvis: { url: "/samples/walvis-bay-coast.webp", width: 1264, height: 848 },
  welwitschia: { url: "/samples/welwitschia.webp", width: 1264, height: 848 },
  baobab: { url: "/samples/zambezi-baobab.webp", width: 1264, height: 848 },
} as const;
export type SamplePictureName = keyof typeof SAMPLE_PICTURES;

export const SAMPLE_CREDIT = "AI-generated sample picture";
export const samplePictureImages = (): Record<string, RenderImage> =>
  Object.fromEntries(Object.entries(SAMPLE_PICTURES).map(([name, p]) => [name, { id: name, url: p.url, width: p.width, height: p.height }]));

export type SampleBookId = "namibia-sample-magazine" | "travel-magazine" | "portrait-gallery" | "childrens-story-book" | "family-cookbook" | "school-yearbook";
export type SampleBook = { id: SampleBookId; name: string; design: StudioDesign; images: Record<string, RenderImage> };

/* ---------- small helpers shared by the builders ---------- */
export const at = (x: number, y: number, zoom = 1): Crop => ({ x, y, zoom });
type PhotoSpec = SamplePictureName | [SamplePictureName, Crop];
const cap = (o: Partial<CaptionStyle> = {}): CaptionStyle => ({ font: "serif", size: "medium", colour: "ink", align: "center", ...o });
export const textItem = (text: string, o: Partial<CoverItem>): CoverItem => newCoverItem("text", { text, font: "serif", size: 3.4, colour: "ink", align: "left", ...o });
export const clip = (decoration: NonNullable<CoverItem["decoration"]>, o: Partial<CoverItem>): CoverItem => newCoverItem("decoration", { decoration, colour: "terracotta", ...o });
/** A fade from clear to dark across the lower part of a full-page photo, so words on top can be read. */
export const scrim = (y: number, colour = "ink", opacity = 0.72): CoverItem =>
  newCoverItem("decoration", { decoration: "rect", colour: "ink", bleed: true, x: 0, y, w: 100, h: 100 - y, fill: { colour, opacity, gradient: true } });

/** A page with its layout, photos (each with an optional crop) and any extra fields or items. */
export function pageOf(layoutId: LayoutId, photos: PhotoSpec[], fields: Partial<BookPageData> = {}, items: CoverItem[] = []): BookPageData {
  const page = newStudioPage(layoutId, photos.map((p) => (typeof p === "string" ? p : p[0])));
  photos.forEach((p, i) => { if (typeof p !== "string" && page.slots[i]) page.slots[i]!.crop = p[1]; });
  return items.reduce((acc, item) => addCoverItem(acc, item), { ...page, ...fields });
}
export const border = (colour: string, inset = 4.5, width = 0.25): PageBorder => ({ colour, width, inset });
/** Gives photo places their own rectangles (percent of the page), instead of the layout's. */
export function withFrames(page: BookPageData, rects: { x: number; y: number; w: number; h: number }[]): BookPageData {
  return { ...page, slots: page.slots.map((s, i) => rects[i] ? { ...s, frame: { ...rects[i]!, rotation: 0, layer: i } } : s) };
}

/**
 * The palette and closing line of the "Deadvlei at Dawn" design (photo-deadvlei in design-templates.ts). Kept here as plain values so
 * this file does not import the template list (which imports the data made from this file); a test checks they still match.
 */
export const DEADVLEI_BASE = {
  backTitle: "Until next time, Namibia",
  palette: { paper: "oklch(0.975 0.01 80)", ink: "oklch(0.28 0.02 50)", accent: "oklch(0.65 0.14 45)", cover: "oklch(0.22 0.02 50)", coverText: "oklch(0.97 0.01 85)", italic: true } satisfies StudioPalette,
};

/* ---------- Book 1: Namibia Sample Magazine (based on the "Deadvlei at Dawn" design) ---------- */
export function buildNamibiaMagazine(): SampleBook {
  const base = DEADVLEI_BASE;
  const frame = "thin" as const;
  const pages: BookPageData[] = [
    // Spread 1: title page and the opening picture
    pageOf("title-page", [], { text: "Our Namibia", textStyle: cap({ size: "large", colour: "ink" }) }, [
      clip("line-flourish", { x: 30, y: 46, w: 40, h: 8 }),
      textItem("A SAMPLE MAGAZINE", { x: 16, y: 58, w: 68, h: 8, font: "sans", size: 2.6, letterSpacing: 0.28, align: "center", colour: "ink" }),
      textItem("The pictures in this book were made with AI, to show what a book can look like.", { x: 20, y: 80, w: 60, h: 12, size: 3, italic: true, align: "center" }),
    ]),
    pageOf("full", [["hero", at(50, 50)]], {}, [
      scrim(52),
      textItem("Looking through the album", { x: 7, y: 70, w: 86, h: 12, size: 6.6, italic: true, colour: "ivory", lineHeight: 1.1 }),
      textItem("The old album, open between them, on a sand road.", { x: 7, y: 84, w: 86, h: 8, font: "sans", size: 2.7, colour: "ivory", letterSpacing: 0.02 }),
    ]),
    // Spread 2: a story page and a quiet portrait
    pageOf("text", [], { background: "sage" }, [
      textItem("ABOUT THIS BOOK", { x: 12, y: 13, w: 76, h: 6, font: "sans", size: 2.4, letterSpacing: 0.26, colour: "ink" }),
      textItem("A sample you can make your own", { x: 12, y: 21, w: 76, h: 22, size: 7.4, lineHeight: 1.05, weight: 500 }),
      clip("line", { x: 12, y: 45, w: 16, h: 6, colour: "ink" }),
      textItem("Every page here shows how a picture, a caption and a few words can sit together. Put your own photographs in the same places and the words become yours.", { x: 12, y: 54, w: 76, h: 32, size: 3.5, lineHeight: 1.5, dropCap: true }),
    ]),
    pageOf("full-caption", [["calendars", at(40, 45)]], { text: "A calendar for her wall, with the dunes on it.", textStyle: cap(), photoBorder: frame }),
    // Spread 3: the magazine page and a family story
    pageOf("magazine", [["birthday", at(46, 50)], ["graduation", at(52, 45)], ["baby", at(46, 45, 1.5)], ["prints", at(45, 55, 1.2)], ["travel", at(55, 55, 1.25)]], { text: "Seven candles, a hug in a gown, a small hand, a box of prints, a map on the bonnet.", textStyle: cap({ size: "small" }), photoBorder: frame }),
    pageOf("one-story", [["family", at(46, 62)]], { text: "Two grandmothers on a bench, three children on a blanket, and the fire already going. Someone is at the grill.", textStyle: cap({ align: "left" }), photoBorder: frame, textRect: { x: 4, y: 60, w: 92, h: 30, align: "left" } }),
    // Spread 4: the road
    pageOf("full", [["kolmanskop", at(50, 50)]], {}, [
      scrim(55),
      textItem("Kolmanskop", { x: 7, y: 71, w: 86, h: 12, size: 7, italic: true, colour: "ivory", lineHeight: 1.1 }),
      textItem("Sand has moved into the room and kept the chair.", { x: 7, y: 84, w: 86, h: 8, font: "sans", size: 2.7, colour: "ivory" }),
    ]),
    withFrames(pageOf("two-rows", [["spitzkoppe", at(50, 45)], ["fishRiver", at(50, 48)]], {
      text: "Spitzkoppe in the late light. Fish River Canyon at dusk.", textStyle: cap({ size: "small" }), photoBorder: frame, textRect: { x: 6, y: 86, w: 88, h: 8 },
    }), [{ x: 6, y: 6, w: 88, h: 38 }, { x: 6, y: 46, w: 88, h: 38 }]),
    // Spread 5: the coast
    pageOf("memory-details", [["swakopmund", at(55, 50)]], { text: "A walk on the jetty, with the fog down over the sea. Two of them hold hands.", textStyle: cap({ align: "left" }), textRect: { x: 68, y: 30, w: 26, h: 58, align: "left" }, photoBorder: frame }, [
      textItem("Swakopmund", { x: 70, y: 10, w: 25, h: 8, size: 4.2, italic: true, weight: 500 }),
      clip("line", { x: 70, y: 20, w: 12, h: 6, colour: "terracotta" }),
    ]),
    pageOf("full-caption", [["skeletonCoast", at(50, 55)]], { text: "Skeleton Coast. Driftwood and bones on the sand, and the fog coming in.", textStyle: cap(), photoBorder: frame }),
    // Spread 6: five places, and a quiet photograph
    pageOf("text", [], { background: "ink", border: border("gold", 4) }, [
      textItem("IN THIS BOOK", { x: 14, y: 18, w: 72, h: 6, font: "sans", size: 2.4, letterSpacing: 0.3, colour: "gold", align: "center" }),
      textItem("Five places", { x: 14, y: 26, w: 72, h: 14, size: 8.4, italic: true, colour: "ivory", align: "center" }),
      clip("line", { x: 40, y: 42, w: 20, h: 6, colour: "gold" }),
      textItem("Spitzkoppe\nFish River Canyon\nKolmanskop\nSkeleton Coast\nSwakopmund", { x: 14, y: 52, w: 72, h: 34, size: 3.8, lineHeight: 1.75, colour: "ivory", align: "center" }),
    ]),
    pageOf("quote-photo", [["memorial", at(52, 48, 1.1)]], { text: "Some pages are for the people we miss.", textStyle: cap({ font: "script", size: "large", colour: "terracotta" }), photoBorder: frame }),
    // Spread 7: small hands, a wedding walk
    pageOf("one-whitespace", [["baby", at(46, 45, 1.5)]], { background: "rose", photoBorder: "polaroid" }, [
      textItem("Small hand, big hand. Hold on.", { x: 14, y: 78, w: 72, h: 12, font: "script", size: 5.6, colour: "ink", align: "center" }),
    ]),
    pageOf("framed", [["wedding", at(56, 50)]], { text: "Walking out of the ceremony, hand in hand.", textStyle: cap(), photoBorder: "polaroid" }),
    // Spread 8: notes from the road
    pageOf("one-title", [["travel", at(47, 55)]], { text: "Notes from the road", textStyle: cap({ size: "large", colour: "terracotta" }), photoBorder: frame }),
    pageOf("text", [], { background: "sage" }, [
      textItem("THE MAP IS OUT", { x: 12, y: 16, w: 76, h: 6, font: "sans", size: 2.4, letterSpacing: 0.26 }),
      textItem("The map is open on the bonnet. The road ahead is gravel and empty, and nobody is in a hurry.", { x: 12, y: 26, w: 76, h: 44, size: 5.4, lineHeight: 1.4, dropCap: true }),
      clip("line-flourish", { x: 30, y: 72, w: 40, h: 8, colour: "ink" }),
    ]),
    // Spread 9: two more days to keep
    pageOf("full-caption", [["graduation", at(52, 40)]], { text: "A hug on graduation day.", textStyle: cap(), photoBorder: frame }),
    pageOf("full-caption", [["birthday", at(50, 50)]], { text: "Seven candles, and the braai still smoking.", textStyle: cap(), photoBorder: frame }),
    // Spread 10: about the pictures, and the last page
    pageOf("text", [], { background: "ink", border: border("gold", 4) }, [
      textItem("ABOUT THESE PICTURES", { x: 14, y: 22, w: 72, h: 6, font: "sans", size: 2.4, letterSpacing: 0.3, colour: "gold", align: "center" }),
      textItem("Made with AI", { x: 14, y: 30, w: 72, h: 14, size: 8, italic: true, colour: "ivory", align: "center" }),
      textItem("Every picture in this sample was generated with AI. The people and places are invented. They are not real customers and not real photographs.", { x: 16, y: 50, w: 68, h: 30, size: 3.4, lineHeight: 1.55, colour: "ivory", align: "center" }),
    ]),
    pageOf("text", [], {}, [
      clip("line-flourish", { x: 30, y: 34, w: 40, h: 8 }),
      textItem("Made with Namibian Memory Books", { x: 8, y: 46, w: 84, h: 16, size: 5.2, italic: true, align: "center" }),
      textItem("Your photos, your words.", { x: 12, y: 66, w: 76, h: 8, font: "sans", size: 2.8, letterSpacing: 0.2, align: "center" }),
    ]),
  ];
  const cover: StudioCover = {
    style: "photo", colour: "template", textColour: "template", font: "serif", placement: "bottom",
    title: "Our Namibia", subtitle: "Spitzkoppe · Kolmanskop · Swakopmund", date: "", dedication: "A sample book with AI-generated pictures",
    imageId: "spitzkoppe", crop: at(52, 50),
  };
  const design: StudioDesign = {
    version: 1, binding: "hardcover", sizeId: "square-20", front: cover,
    back: { ...cover, style: "minimal", placement: "center", title: base.backTitle, subtitle: "", dedication: "", imageId: null, crop: studioCrop() },
    pages, pageNumbers: { position: "outside", style: "plain", skipFirst: true, skipFullBleed: true },
    templateId: "namibia-sample-magazine", palette: base.palette,
  };
  return { id: "namibia-sample-magazine", name: "Namibia Sample Magazine", design, images: samplePictureImages() };
}
