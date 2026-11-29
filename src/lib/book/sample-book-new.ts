import { at, clip, pageOf, samplePictureImages, scrim, textItem, type SampleBook, type SamplePictureName } from "./sample-book";
import { studioCrop, type CoverItem, type StudioCover, type StudioDesign, type StudioPalette } from "./studio";
import type { BookPageData, CaptionStyle, Crop } from "./types";

/**
 * Three more sample books, built the same way as the magazines (plain data, then designToTemplate, see templates-data):
 * a children's story book, a family cookbook and a school or club yearbook. They use the existing layouts only.
 */
const SANS = { font: "sans" } as const;
const eyebrow = (t: string, o: Partial<CoverItem> = {}) => textItem(t, { ...SANS, size: 2.3, letterSpacing: 0.28, ...o });
const cap = (o: Partial<CaptionStyle> = {}): CaptionStyle => ({ font: "serif", size: "medium", colour: "ink", align: "center", ...o });
const NOTE = "The pictures in this book were made with AI, to show what a book can look like.";
const closing = (colour: "ink" | "ivory" = "ink", font: "serif" | "sans" = "serif", tagSize = 2.8): BookPageData => pageOf("text", [], {}, [
  clip("line-flourish", { x: 30, y: 34, w: 40, h: 8, colour }),
  textItem("Made with Namibian Memory Books", { font, x: 8, y: 46, w: 84, h: 16, size: 5.2, italic: font === "serif", align: "center", colour }),
  textItem("Your photos, your words.", { ...SANS, x: 12, y: 66, w: 76, h: 8, size: tagSize, letterSpacing: 0.2, align: "center", colour }),
]);
const coverOf = (c: Pick<StudioCover, "style" | "font" | "title" | "subtitle" | "imageId" | "crop">): StudioCover => ({
  colour: "template", textColour: "template", placement: "bottom", date: "", dedication: "A sample book with AI-generated pictures", ...c,
});
const backOf = (cover: StudioCover, title: string): StudioCover => ({ ...cover, style: "minimal", placement: "center", title, subtitle: "", dedication: "", imageId: null, crop: studioCrop() });

/* ---------- Book 4: Children's story book ---------- */
export const STORY_BASE = {
  backTitle: "The end",
  palette: { paper: "oklch(0.985 0.014 95)", ink: "oklch(0.3 0.05 250)", accent: "oklch(0.68 0.13 55)", cover: "oklch(0.7 0.1 235)", coverText: "oklch(0.99 0.005 95)", italic: false } satisfies StudioPalette,
};

/** Smallest words in the story book, as cqw: 3.6 is 15 pt on the 20 cm square and 15.6 pt on A5 portrait, above the children's minimum of 14 pt on every children's size. */
const KIDS_SMALL = 3.6;

export function buildStoryBook(): SampleBook {
  // A story beat is two pages: a full-page picture with its title, then the words, large, on a colour panel.
  const beat = (name: SamplePictureName, crop: Crop, heading: string, words: string, panel: "cover" | "accent"): BookPageData[] => [
    pageOf("full", [[name, crop]], {}, [
      scrim(55, "ink", 0.66),
      textItem(heading, { x: 7, y: 74, w: 86, h: 14, size: 7, italic: true, colour: "ivory", lineHeight: 1.1 }),
    ]),
    pageOf("text", [], { background: panel }, [
      clip("line-sunburst", { x: 38, y: 8, w: 24, h: 14, colour: "ivory" }),
      textItem(words, { x: 12, y: 26, w: 76, h: 58, size: 6, lineHeight: 1.4, colour: "ivory", valign: "middle", align: "center" }),
    ]),
  ];
  const pages: BookPageData[] = [
    pageOf("title-page", [], { text: "Our story", textStyle: cap({ size: "large" }) }, [
      clip("line-flourish", { x: 30, y: 46, w: 40, h: 8 }),
      eyebrow("A STORY FOR YOU", { x: 16, y: 58, w: 68, h: 6, size: KIDS_SMALL, align: "center" }),
      textItem(NOTE, { x: 12, y: 78, w: 76, h: 14, size: KIDS_SMALL, italic: true, align: "center" }),
    ]),
    pageOf("text", [], { background: "ink" }, [
      eyebrow("THIS BOOK IS FOR", { x: 14, y: 30, w: 72, h: 6, size: KIDS_SMALL, colour: "gold", align: "center" }),
      textItem("You", { x: 14, y: 40, w: 72, h: 20, size: 12, italic: true, colour: "ivory", align: "center" }),
      clip("line", { x: 42, y: 66, w: 16, h: 6, colour: "gold" }),
    ]),
    ...beat("toddler", at(40, 50), "Once upon a morning", "The sun came in through the window, and someone small was ready to go.", "cover"),
    ...beat("toddler", at(30, 60, 1.5), "Off we went", "One step, then two. The floor was warm, and everyone was watching.", "accent"),
    ...beat("hero", at(50, 50), "Something was waiting", "Past the last house there was a long sand road, and at the end of it, a great red hill.", "cover"),
    ...beat("family", at(46, 62), "Time for a snack", "Everyone sat down by the fire. There was plenty for all, and the best seat was saved.", "accent"),
    ...beat("baby", at(46, 45, 1.5), "A new friend", "A small hand held on tight. That was how it began.", "cover"),
    ...beat("birthday", at(50, 50), "A big day", "There was a cake, and candles, and everyone sang at once.", "accent"),
    ...beat("toddler", at(62, 55, 1.8), "Home again", "The day was done. The house was quiet, and everyone was close.", "cover"),
    ...beat("baby", at(46, 45, 2), "Goodnight", "Close your eyes. We will be here in the morning.", "accent"),
    pageOf("text", [], { background: "ink" }, [
      textItem("The end", { x: 14, y: 36, w: 72, h: 24, size: 11, italic: true, colour: "ivory", align: "center" }),
      clip("line", { x: 42, y: 64, w: 16, h: 6, colour: "gold" }),
    ]),
    closing("ink", "serif", KIDS_SMALL),
  ];
  const cover = coverOf({ style: "photo", font: "serif", title: "Our story", subtitle: "A story for you", imageId: "toddler", crop: at(42, 50) });
  const design: StudioDesign = {
    version: 1, binding: "hardcover", sizeId: "square-20", front: cover, back: backOf(cover, STORY_BASE.backTitle),
    pages, pageNumbers: { position: "outside", style: "plain", skipFirst: true, skipFullBleed: true },
    templateId: "childrens-story-book", palette: STORY_BASE.palette,
  };
  return { id: "childrens-story-book", name: "Children's story book", design, images: samplePictureImages() };
}

/* ---------- Book 5: Family cookbook ---------- */
export const COOKBOOK_BASE = {
  backTitle: "Index",
  palette: { paper: "oklch(0.978 0.014 88)", ink: "oklch(0.3 0.04 35)", accent: "oklch(0.56 0.16 32)", cover: "oklch(0.5 0.15 32)", coverText: "oklch(0.97 0.012 85)", italic: false } satisfies StudioPalette,
};

export function buildCookbook(): SampleBook {
  const divider = (word: string, n: string): BookPageData => pageOf("text", [], { background: "accent" }, [
    eyebrow(n, { x: 14, y: 36, w: 72, h: 6, colour: "ivory", align: "center" }),
    clip("line", { x: 44, y: 43, w: 12, h: 6, colour: "ivory" }),
    textItem(word, { x: 8, y: 50, w: 84, h: 16, size: 8.4, italic: true, colour: "ivory", align: "center" }),
  ]);
  // A recipe page is words only: the name, then the ingredients beside the method.
  const recipe = (name: string, ingredients: string, method: string): BookPageData => pageOf("text", [], {}, [
    textItem(name, { x: 12, y: 12, w: 76, h: 14, size: 6.4, lineHeight: 1.05, weight: 500 }),
    clip("line", { x: 12, y: 28, w: 16, h: 6, colour: "terracotta" }),
    eyebrow("INGREDIENTS", { x: 12, y: 38, w: 34, h: 5 }),
    textItem(ingredients, { x: 12, y: 45, w: 34, h: 46, size: 3, lineHeight: 1.6 }),
    eyebrow("METHOD", { x: 52, y: 38, w: 36, h: 5 }),
    textItem(method, { x: 52, y: 45, w: 36, h: 46, size: 3, lineHeight: 1.6 }),
  ]);
  const pages: BookPageData[] = [
    pageOf("title-page", [], { text: "Recipes from our family", textStyle: cap({ size: "large" }) }, [
      clip("line", { x: 42, y: 46, w: 16, h: 6, colour: "terracotta" }),
      eyebrow("FAMILY RECIPES", { x: 16, y: 56, w: 68, h: 6, align: "center" }),
      textItem(NOTE, { x: 20, y: 80, w: 60, h: 12, size: 3, italic: true, align: "center" }),
    ]),
    pageOf("full-caption", [["family", at(46, 62)]], { text: "A big pot on the fire.", textStyle: cap(), photoBorder: "thin" }),
    pageOf("text", [], {}, [
      eyebrow("IN THIS BOOK", { x: 12, y: 14, w: 76, h: 5 }),
      textItem("Recipes", { x: 12, y: 21, w: 76, h: 12, size: 6.6, weight: 500, lineHeight: 1.05 }),
      clip("line", { x: 12, y: 36, w: 14, h: 6, colour: "terracotta" }),
      textItem("Starters\nMains\nSides\nBaking\nSweet things", { x: 12, y: 48, w: 56, h: 40, size: 3.8, lineHeight: 2.1 }),
      textItem("4\n6\n9\n11\n14", { x: 70, y: 48, w: 18, h: 40, size: 3.8, lineHeight: 2.1, align: "right" }),
    ]),
    divider("Starters", "ONE"),
    recipe("Tomato soup", "2 tins of tomatoes\n1 onion, chopped\n1 cup of stock\nSalt and pepper\nA little cream", "Soften the onion in a pot.\nAdd the tomatoes and stock.\nSimmer for twenty minutes.\nBlend until smooth.\nStir in the cream."),
    divider("Mains", "TWO"),
    pageOf("full-caption", [["olderCouple", at(50, 50)]], { text: "Dinner is ready.", textStyle: cap(), photoBorder: "thin" }),
    recipe("Roast chicken and potatoes", "1 whole chicken\n6 potatoes\nOlive oil\nGarlic and herbs\nSalt and pepper", "Heat the oven.\nRub the chicken with oil and herbs.\nCut the potatoes around it.\nRoast until golden.\nRest before carving."),
    divider("Sides", "THREE"),
    pageOf("memory-details", [["calendars", at(32, 45)]], { text: "A handful of beans, a little butter, salt.", textStyle: cap({ size: "small", align: "left" }), textRect: { x: 68, y: 30, w: 26, h: 58, align: "left" }, photoBorder: "thin" }, [
      textItem("Green beans", { x: 70, y: 10, w: 25, h: 8, size: 4.2, italic: true, weight: 500 }),
      clip("line", { x: 70, y: 20, w: 12, h: 6, colour: "terracotta" }),
    ]),
    divider("Baking", "FOUR"),
    pageOf("full-caption", [["birthday", at(52, 50)]], { text: "The finished dish.", textStyle: cap(), photoBorder: "thin" }),
    recipe("Chocolate cake", "2 cups of flour\n1 cup of sugar\n1/2 cup of cocoa\n2 eggs\n1 cup of milk", "Mix the dry things.\nBeat in the eggs and milk.\nPour into a tin.\nBake until a knife comes out clean.\nLet it cool."),
    divider("Sweet things", "FIVE"),
    recipe("Pancakes", "1 cup of flour\n1 egg\n1 cup of milk\nA pinch of salt\nButter for the pan", "Whisk everything together.\nRest the batter for ten minutes.\nHeat the pan with butter.\nPour in a thin layer.\nTurn when golden."),
    pageOf("full-caption", [["prints", at(45, 55)]], { text: "Recipe cards in a box.", textStyle: cap(), photoBorder: "thin" }),
    pageOf("text", [], {}, [
      eyebrow("NOTES", { x: 12, y: 16, w: 76, h: 5 }),
      textItem("Changes and tips", { x: 12, y: 24, w: 76, h: 12, size: 6, weight: 500, lineHeight: 1.1 }),
      clip("line", { x: 12, y: 40, w: 14, h: 6, colour: "terracotta" }),
      textItem("Less sugar, more time in the oven.", { x: 12, y: 50, w: 76, h: 30, size: 4.4, lineHeight: 1.5, dropCap: true }),
    ]),
    pageOf("full", [["family", at(40, 55, 1.3)]], {}, [
      scrim(55, "ink", 0.7),
      textItem("Dinner is ready", { x: 7, y: 74, w: 86, h: 12, size: 7, italic: true, colour: "ivory", lineHeight: 1.1 }),
      textItem("Everyone, around one table.", { ...SANS, x: 7, y: 87, w: 86, h: 7, size: 2.7, colour: "ivory" }),
    ]),
    pageOf("text", [], {}, [
      eyebrow("INDEX", { x: 12, y: 16, w: 76, h: 5 }),
      textItem("Tomato soup\nRoast chicken and potatoes\nGreen beans\nChocolate cake\nPancakes", { x: 12, y: 26, w: 60, h: 56, size: 3.8, lineHeight: 2 }),
      textItem("5\n8\n10\n13\n15", { x: 72, y: 26, w: 16, h: 56, size: 3.8, lineHeight: 2, align: "right" }),
    ]),
    closing(),
  ];
  const cover = coverOf({ style: "editorial", font: "serif", title: "Our kitchen", subtitle: "Family recipes", imageId: "family", crop: at(40, 55) });
  const design: StudioDesign = {
    version: 1, binding: "hardcover", sizeId: "square-20", front: cover, back: backOf(cover, COOKBOOK_BASE.backTitle),
    pages, pageNumbers: { position: "outside", style: "plain", skipFirst: true, skipFullBleed: true },
    templateId: "family-cookbook", palette: COOKBOOK_BASE.palette,
  };
  return { id: "family-cookbook", name: "Family cookbook", design, images: samplePictureImages() };
}

/* ---------- Book 6: School or club yearbook ---------- */
export const YEARBOOK_BASE = {
  backTitle: "See you next year",
  palette: { paper: "oklch(0.97 0.01 200)", ink: "oklch(0.25 0.04 220)", accent: "oklch(0.55 0.1 200)", cover: "oklch(0.45 0.09 205)", coverText: "oklch(0.97 0.01 200)", italic: false } satisfies StudioPalette,
};

export function buildYearbook(): SampleBook {
  const c = (o: Partial<CaptionStyle> = {}) => cap({ font: "sans", size: "small", ...o });
  const frame = "thin" as const;
  const divider = (word: string, n: string): BookPageData => pageOf("text", [], { background: "cover" }, [
    eyebrow(n, { x: 14, y: 36, w: 72, h: 6, colour: "ivory", align: "center" }),
    clip("line", { x: 44, y: 43, w: 12, h: 6, colour: "ivory" }),
    textItem(word, { ...SANS, x: 8, y: 50, w: 84, h: 16, size: 7.6, weight: 300, letterSpacing: 0.06, colour: "ivory", align: "center" }),
  ]);
  // Faces: crops that pick one person out of a group picture, so a grid of small portraits looks like a class page.
  const faces: [SamplePictureName, Crop][] = [
    ["capToss", at(31, 52, 2.8)], ["capToss", at(40, 52, 2.8)], ["capToss", at(51, 50, 2.8)], ["capToss", at(62, 52, 2.8)], ["capToss", at(76, 52, 2.8)], ["graduation", at(40, 40, 2.4)],
    ["birthdayFriends", at(13, 42, 2.6)], ["birthdayFriends", at(28, 40, 2.6)], ["birthdayFriends", at(52, 40, 2.6)], ["birthdayFriends", at(74, 40, 2.6)], ["birthdayFriends", at(88, 44, 2.6)], ["graduation", at(63, 42, 2.4)],
  ];
  const faceRow = (from: number, n: number) => Array.from({ length: n }, (_, i) => faces[(from + i) % faces.length]!);
  const pages: BookPageData[] = [
    pageOf("title-page", [], { text: "Our yearbook", textStyle: c({ size: "large" }) }, [
      clip("line", { x: 42, y: 46, w: 16, h: 6, colour: "ink" }),
      eyebrow("THE YEAR IN PHOTOS", { x: 16, y: 56, w: 68, h: 6, align: "center" }),
      textItem(NOTE, { ...SANS, x: 20, y: 80, w: 60, h: 12, size: 2.6, align: "center" }),
    ]),
    pageOf("full", [["graduation", at(52, 42)]], {}, [
      scrim(58, "ink", 0.7),
      eyebrow("THE END OF THE YEAR", { x: 7, y: 78, w: 70, h: 5, colour: "ivory" }),
      textItem("Together", { ...SANS, x: 7, y: 84, w: 86, h: 9, size: 5, weight: 600, colour: "ivory" }),
    ]),
    pageOf("text", [], {}, [
      eyebrow("IN THIS BOOK", { x: 12, y: 14, w: 76, h: 5 }),
      textItem("The year", { ...SANS, x: 12, y: 21, w: 76, h: 12, size: 6.6, weight: 600, lineHeight: 1.05 }),
      clip("line", { x: 12, y: 36, w: 14, h: 6, colour: "ink" }),
      textItem("The team\nThe year\nClass photos\nNotes from friends", { ...SANS, x: 12, y: 48, w: 56, h: 40, size: 3.8, lineHeight: 2.1 }),
      textItem("4\n7\n11\n15", { ...SANS, x: 70, y: 48, w: 18, h: 40, size: 3.8, lineHeight: 2.1, align: "right" }),
    ]),
    divider("The team", "ONE"),
    pageOf("yearbook", faceRow(0, 12), { text: "The whole team.", textStyle: c(), photoBorder: frame }),
    pageOf("four-caption", faceRow(6, 4), { text: "Practice after school.", textStyle: c(), photoBorder: frame }),
    divider("The year", "TWO"),
    pageOf("family-collage", [["capToss", at(50, 55)], ...faceRow(2, 4)], { text: "First day back.", textStyle: c(), photoBorder: frame }),
    pageOf("full-caption", [["capToss", at(50, 50)]], { text: "The end of the year.", textStyle: c(), photoBorder: frame }),
    pageOf("six-grid", faceRow(3, 6), { photoBorder: frame }),
    divider("Class photos", "THREE"),
    pageOf("yearbook", faceRow(5, 12), { text: "Our class.", textStyle: c(), photoBorder: frame }),
    pageOf("nine-grid", faceRow(1, 9), { photoBorder: frame }),
    pageOf("three-caption", faceRow(7, 3), { text: "A good match.", textStyle: c(), photoBorder: frame }),
    divider("Notes from friends", "FOUR"),
    pageOf("text", [], {}, [
      eyebrow("A NOTE", { x: 12, y: 16, w: 76, h: 5 }),
      textItem("Have a great summer.", { ...SANS, x: 12, y: 24, w: 76, h: 22, size: 6.4, weight: 600, lineHeight: 1.1 }),
      clip("line", { x: 12, y: 50, w: 76, h: 3, colour: "ink" }),
      clip("line", { x: 12, y: 62, w: 76, h: 3, colour: "ink" }),
      clip("line", { x: 12, y: 74, w: 76, h: 3, colour: "ink" }),
    ]),
    pageOf("full-caption", [["birthdayFriends", at(50, 50)]], { text: "A good day.", textStyle: c(), photoBorder: frame }),
    pageOf("text", [], {}, [
      textItem("See you next year.", { ...SANS, x: 12, y: 36, w: 76, h: 28, size: 7, weight: 300, lineHeight: 1.2, align: "center" }),
    ]),
    pageOf("full", [["capToss", at(50, 50)]], {}, [
      scrim(60, "ink", 0.7),
      textItem("The year in photos", { ...SANS, x: 7, y: 84, w: 86, h: 9, size: 4.4, weight: 600, colour: "ivory" }),
    ]),
    closing("ink", "sans"),
  ];
  const cover = coverOf({ style: "photo", font: "sans", title: "Our yearbook", subtitle: "The year in photos", imageId: "capToss", crop: at(50, 50) });
  const design: StudioDesign = {
    version: 1, binding: "hardcover", sizeId: "square-20", front: cover, back: backOf(cover, YEARBOOK_BASE.backTitle),
    pages, pageNumbers: { position: "centre", style: "padded", skipFirst: true, skipFullBleed: true },
    templateId: "school-yearbook", palette: YEARBOOK_BASE.palette,
  };
  return { id: "school-yearbook", name: "School or club yearbook", design, images: samplePictureImages() };
}
