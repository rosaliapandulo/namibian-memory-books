import {
  at, clip, pageOf, samplePictureImages, scrim, textItem, withFrames,
  type SampleBook, type SamplePictureName,
} from "./sample-book";
import { studioCrop, type CoverItem, type StudioCover, type StudioDesign, type StudioPalette } from "./studio";
import type { BookPageData, CaptionStyle, Crop, PageBorder } from "./types";

const border = (colour: string, inset = 4.5, width = 0.25): PageBorder => ({ colour, width, inset });
const SANS = { font: "sans" } as const;
const eyebrow = (t: string, o: Partial<CoverItem> = {}) => textItem(t, { ...SANS, size: 2.3, letterSpacing: 0.28, ...o });

/* ---------- Book 2: Travel magazine, blue-grey and sand (template id travel-magazine; the colours of the former Skeleton Coast Journal) ---------- */
export const SKELETON_BASE = {
  backTitle: "Where we went",
  palette: { paper: "oklch(0.95 0.02 85)", ink: "oklch(0.3 0.03 240)", accent: "oklch(0.5 0.05 230)", cover: "oklch(0.42 0.04 235)", coverText: "oklch(0.95 0.02 85)", italic: false } satisfies StudioPalette,
};

const caption = (o: Partial<CaptionStyle> = {}): CaptionStyle => ({ font: "sans", size: "small", colour: "ink", align: "center", ...o });
/** A full-page photograph with a dark fade and a stop number, a heading and one line, as in a travel magazine. */
const stop = (name: SamplePictureName, crop: Crop, n: string, heading: string, line: string): BookPageData => pageOf("full", [[name, crop]], {}, [
  scrim(52, "ink", 0.7),
  ...(n ? [eyebrow(n, { x: 7, y: 66, w: 40, h: 5, colour: "ivory" })] : []),
  textItem(heading, { ...SANS, x: 7, y: 72, w: 86, h: 10, size: 6, weight: 600, colour: "ivory", lineHeight: 1.1 }),
  textItem(line, { ...SANS, x: 7, y: 85, w: 86, h: 7, size: 2.6, colour: "ivory" }),
]);

export function buildCoastMagazine(): SampleBook {
  const frame = "thin" as const;
  const c = caption;
  const pages: BookPageData[] = [
    pageOf("title-page", [], { text: "Our trip", textStyle: c({ size: "large" }) }, [
      clip("line", { x: 42, y: 46, w: 16, h: 6, colour: "ink" }),
      eyebrow("A SAMPLE ROAD-TRIP MAGAZINE", { x: 12, y: 56, w: 76, h: 6, align: "center" }),
      textItem("The pictures in this book were made with AI, to show what a book can look like.", { ...SANS, x: 20, y: 80, w: 60, h: 12, size: 2.6, align: "center" }),
    ]),
    stop("fishRiver", at(50, 55), "STOP 1", "The canyon at dusk", "The river is a thin line far below."),
    pageOf("text", [], {}, [
      eyebrow("IN THIS ISSUE", { x: 12, y: 14, w: 76, h: 5 }),
      textItem("Along the road", { ...SANS, x: 12, y: 21, w: 76, h: 12, size: 6.6, weight: 600, lineHeight: 1.05 }),
      clip("line", { x: 12, y: 36, w: 14, h: 6, colour: "ink" }),
      textItem("The canyon\nThe rocks\nThe house of sand\nThe jetty\nThe beach", { ...SANS, x: 12, y: 48, w: 56, h: 40, size: 3.6, lineHeight: 2.1 }),
      textItem("2\n4\n5\n9\n10", { ...SANS, x: 70, y: 48, w: 18, h: 40, size: 3.6, lineHeight: 2.1, align: "right" }),
    ]),
    pageOf("one-story", [["spitzkoppe", at(52, 55)]], { text: "Granite domes and a rock arch, lit low and gold.", textStyle: c({ size: "medium", align: "left" }), photoBorder: frame, textRect: { x: 4, y: 60, w: 92, h: 30, align: "left" } }),
    pageOf("full-caption", [["kolmanskop", at(50, 50)]], { text: "Sand across the floor and a bed frame by the window.", textStyle: c(), photoBorder: frame }),
    pageOf("travel-collage", [["spitzkoppe", at(50, 60)], ["fishRiver", at(50, 55)], ["kolmanskop", at(50, 70)], ["skeletonCoast", at(55, 62)], ["swakopmund", at(50, 62)]], { text: "Five stops on one road.", textStyle: c(), photoBorder: frame }),
    pageOf("text", [], { background: "cover" }, [
      eyebrow("THE ROAD", { x: 12, y: 14, w: 76, h: 5, colour: "ivory" }),
      textItem("The road out here is long and mostly empty. You stop when something is worth stopping for: a rock arch, a canyon, a house full of sand, a beach of bones, a pier in the fog.", { ...SANS, x: 12, y: 24, w: 76, h: 56, size: 4.3, lineHeight: 1.5, colour: "ivory", dropCap: true }),
    ]),
    withFrames(pageOf("grid-4", [["spitzkoppe", at(50, 55)], ["kolmanskop", at(50, 55)], ["fishRiver", at(50, 50)], ["skeletonCoast", at(55, 60)]], { text: "Four stops, side by side.", textStyle: c(), photoBorder: frame, textRect: { x: 6, y: 87, w: 88, h: 7 } }),
      [{ x: 6, y: 6, w: 43, h: 38 }, { x: 51, y: 6, w: 43, h: 38 }, { x: 6, y: 46, w: 43, h: 38 }, { x: 51, y: 46, w: 43, h: 38 }]),
    stop("swakopmund", at(50, 50), "STOP 4", "The jetty", "A wooden jetty in the fog, with people walking back."),
    pageOf("memory-details", [["skeletonCoast", at(55, 55)]], { text: "Driftwood and bones on the sand, a grey sea and low cloud.", textStyle: c({ size: "medium", align: "left" }), textRect: { x: 68, y: 30, w: 27, h: 58, align: "left" }, photoBorder: frame }, [
      eyebrow("STOP 5", { x: 70, y: 10, w: 25, h: 5 }),
      textItem("The beach", { ...SANS, x: 70, y: 15, w: 26, h: 12, size: 3.8, weight: 600, lineHeight: 1.1 }),
    ]),
    pageOf("text", [], {}, [
      clip("line", { x: 12, y: 30, w: 14, h: 6, colour: "ink" }),
      textItem("Stop when something is worth stopping for.", { ...SANS, x: 12, y: 40, w: 76, h: 30, size: 7, weight: 600, lineHeight: 1.1 }),
    ]),
    pageOf("magazine", [["travel", at(50, 55)], ["hero", at(40, 55)], ["prints", at(45, 55, 1.2)], ["calendars", at(40, 45, 1.2)], ["family", at(45, 60, 1.2)]], { text: "Notes from the road: a map, an album, loose prints, a calendar, a fire.", textStyle: c(), photoBorder: frame }),
    pageOf("quote-photo", [["kolmanskop", at(30, 40, 1.4)]], { text: "Sand has moved into the room and kept the chair.", textStyle: c({ size: "large" }), photoBorder: frame }),
    pageOf("text", [], {}, [
      eyebrow("NOTES FROM THE ROAD", { x: 12, y: 16, w: 76, h: 5 }),
      textItem("A map on the bonnet.\nA pickup on a sand road.\nA box of prints.\nA calendar by the window.\nA fire, and someone at the grill.", { ...SANS, x: 12, y: 28, w: 76, h: 56, size: 4.4, lineHeight: 1.9 }),
    ]),
    pageOf("one-title", [["skeletonCoast", at(50, 60)]], { text: "Where the road meets the sea", textStyle: c({ size: "large" }), photoBorder: frame }),
    stop("spitzkoppe", at(50, 50), "", "The rocks", "Low light on the rocks."),
    pageOf("full-caption", [["travel", at(52, 55)]], { text: "Stopping to read the map.", textStyle: c(), photoBorder: frame }),
    pageOf("text", [], { background: "ink", border: border("ivory") }, [
      eyebrow("FIVE STOPS", { x: 14, y: 20, w: 72, h: 5, colour: "ivory", align: "center" }),
      textItem("The canyon\nThe rocks\nThe house of sand\nThe jetty\nThe beach", { ...SANS, x: 14, y: 32, w: 72, h: 46, size: 4.4, lineHeight: 1.9, colour: "ivory", align: "center" }),
    ]),
    pageOf("text", [], {}, [
      eyebrow("ABOUT THESE PICTURES", { x: 14, y: 24, w: 72, h: 5, align: "center" }),
      textItem("Every picture in this sample was generated with AI. The people and places are invented. They are not real customers and not real photographs.", { ...SANS, x: 16, y: 36, w: 68, h: 40, size: 3.4, lineHeight: 1.6, align: "center" }),
    ]),
    pageOf("text", [], {}, [
      clip("line", { x: 42, y: 40, w: 16, h: 6, colour: "ink" }),
      textItem("Made with Namibian Memory Books", { ...SANS, x: 8, y: 50, w: 84, h: 10, size: 4.4, weight: 600, align: "center" }),
      textItem("Your photos, your words.", { ...SANS, x: 12, y: 64, w: 76, h: 7, size: 2.6, letterSpacing: 0.2, align: "center" }),
    ]),
  ];
  const cover: StudioCover = {
    style: "editorial", colour: "template", textColour: "template", font: "sans", placement: "bottom",
    title: "Our trip", subtitle: "Notes from the road", date: "", dedication: "A sample book with AI-generated pictures",
    imageId: "skeletonCoast", crop: at(50, 55),
  };
  const design: StudioDesign = {
    version: 1, binding: "hardcover", sizeId: "square-20", front: cover,
    back: { ...cover, style: "minimal", placement: "center", title: SKELETON_BASE.backTitle, subtitle: "", dedication: "", imageId: null, crop: studioCrop() },
    pages, pageNumbers: { position: "outside", style: "padded", skipFirst: true, skipFullBleed: true },
    templateId: "travel-magazine", palette: SKELETON_BASE.palette,
  };
  return { id: "travel-magazine", name: "Travel magazine, blue-grey and sand", design, images: samplePictureImages() };
}

/* ---------- Book 3: Portrait gallery, dark pages (template id portrait-gallery; the colours of the former Charcoal Gallery) ---------- */
export const CHARCOAL_BASE = {
  backTitle: "The people in this book",
  palette: { paper: "oklch(0.24 0.005 60)", ink: "oklch(0.95 0.005 80)", accent: "oklch(0.8 0.02 80)", cover: "oklch(0.2 0.005 60)", coverText: "oklch(0.95 0.005 80)", italic: false } satisfies StudioPalette,
};

export function buildGalleryPortraits(): SampleBook {
  const c = (o: Partial<CaptionStyle> = {}) => caption({ colour: "ivory", ...o });
  const divider = (word: string, n: string) => pageOf("text", [], {}, [
    textItem(n, { ...SANS, x: 20, y: 34, w: 60, h: 6, size: 2.4, letterSpacing: 0.4, colour: "gold", align: "center" }),
    clip("line", { x: 46, y: 41, w: 8, h: 6, colour: "gold" }),
    textItem(word, { ...SANS, x: 10, y: 48, w: 80, h: 14, size: 7.4, weight: 300, letterSpacing: 0.12, colour: "ivory", align: "center" }),
  ]);
  const bottom = (title: string, line: string, gold = false): CoverItem[] => [
    scrim(60, "ink", 0.78),
    textItem(title, { ...SANS, x: 7, y: 82, w: 86, h: 5, size: 2.3, letterSpacing: 0.3, colour: gold ? "gold" : "ivory" }),
    textItem(line, { ...SANS, x: 7, y: 88, w: 86, h: 6, size: 3, colour: "ivory" }),
  ];
  const quiet = (name: SamplePictureName, crop: Crop, line: string) => pageOf("one-whitespace", [[name, crop]], {}, [
    textItem(line, { ...SANS, x: 14, y: 80, w: 72, h: 8, size: 2.8, colour: "gold", align: "center", letterSpacing: 0.04 }),
  ]);
  const pages: BookPageData[] = [
    pageOf("title-page", [], { text: "Portraits", textStyle: c({ size: "large" }) }, [
      clip("line", { x: 46, y: 46, w: 8, h: 6, colour: "gold" }),
      eyebrow("A GALLERY OF PEOPLE", { x: 12, y: 56, w: 76, h: 5, colour: "gold", align: "center" }),
      textItem("The pictures in this book were made with AI, to show what a book can look like.", { ...SANS, x: 20, y: 80, w: 60, h: 12, size: 2.5, colour: "ivory", align: "center" }),
    ]),
    divider("Together", "I"),
    pageOf("full", [["family", at(46, 60)]], {}, bottom("AT HOME", "Two grandmothers, three children and a fire.")),
    quiet("hero", at(60, 50, 1.3), "The old album, open between them."),
    pageOf("full", [["hero", at(50, 50)]], {}, bottom("ON THE ROAD", "A pickup, the dunes, and the album open on a sand road.")),
    pageOf("full-caption", [["birthday", at(50, 50)]], { text: "Seven candles, and the braai still smoking.", textStyle: c() }),
    divider("Milestones", "II"),
    pageOf("full", [["wedding", at(55, 50)]], {}, bottom("A WEDDING", "Walking out of the ceremony, hand in hand.", true)),
    quiet("graduation", at(52, 42, 1.4), "A hug on graduation day."),
    pageOf("full", [["graduation", at(55, 40)]], {}, bottom("GRADUATION", "A mother and her graduate, outside the hall.")),
    pageOf("full-caption", [["wedding", at(55, 50, 1.6)]], { text: "The two of them, a little closer.", textStyle: c() }),
    pageOf("full", [["baby", at(50, 50)]], {}, bottom("NEWBORN", "A small hand holding on.", true)),
    pageOf("text", [], {}, [
      textItem("Small hand, big hand.", { ...SANS, x: 10, y: 38, w: 80, h: 14, size: 6.4, weight: 300, letterSpacing: 0.04, colour: "ivory", align: "center" }),
      textItem("Hold on.", { font: "script", x: 10, y: 54, w: 80, h: 12, size: 6.4, colour: "gold", align: "center" }),
    ]),
    pageOf("two-columns", [["birthday", at(50, 50, 1.6)], ["family", at(60, 45, 1.8)]], {}, []),
    divider("Remembering", "III"),
    pageOf("full", [["memorial", at(50, 50)]], {}, bottom("REMEMBERING", "A candle, dried flowers and a framed portrait.")),
    pageOf("text", [], {}, [
      textItem("Some pages are for the people we miss.", { ...SANS, x: 14, y: 36, w: 72, h: 28, size: 5, weight: 300, lineHeight: 1.35, colour: "ivory", align: "center" }),
    ]),
    quiet("memorial", at(52, 48, 1.5), "The light from the window, late in the day."),
    pageOf("text", [], { border: border("gold") }, [
      eyebrow("ABOUT THESE PICTURES", { x: 14, y: 24, w: 72, h: 5, colour: "gold", align: "center" }),
      textItem("Every picture in this sample was generated with AI. The people and places are invented. They are not real customers and not real photographs.", { ...SANS, x: 16, y: 36, w: 68, h: 40, size: 3.4, lineHeight: 1.6, colour: "ivory", align: "center" }),
    ]),
    pageOf("text", [], {}, [
      clip("line", { x: 46, y: 40, w: 8, h: 6, colour: "gold" }),
      textItem("Made with Namibian Memory Books", { ...SANS, x: 8, y: 50, w: 84, h: 10, size: 4.4, weight: 300, colour: "ivory", align: "center" }),
      textItem("Your photos, your words.", { ...SANS, x: 12, y: 64, w: 76, h: 7, size: 2.6, letterSpacing: 0.2, colour: "gold", align: "center" }),
    ]),
  ];
  const cover: StudioCover = {
    style: "photo", colour: "template", textColour: "template", font: "sans", placement: "bottom",
    title: "Portraits", subtitle: "A gallery of people", date: "", dedication: "A sample book with AI-generated pictures",
    imageId: "wedding", crop: at(55, 50),
  };
  const design: StudioDesign = {
    version: 1, binding: "hardcover", sizeId: "square-20", front: cover,
    back: { ...cover, style: "minimal", placement: "center", title: CHARCOAL_BASE.backTitle, subtitle: "", dedication: "", imageId: null, crop: studioCrop() },
    pages, pageNumbers: { position: "centre", style: "padded", skipFirst: true, skipFullBleed: true },
    templateId: "portrait-gallery", palette: CHARCOAL_BASE.palette,
  };
  return { id: "portrait-gallery", name: "Portrait gallery, dark pages", design, images: samplePictureImages() };
}
