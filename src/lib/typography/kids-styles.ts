import type { TextStyle } from "./styles";

/**
 * Children's book text styles, as data. Same shape as the magazine presets (styles.ts) and the same font registry
 * (src/lib/book/fonts.ts), so the flow engine, the renderer and the print page treat them alike.
 * Sizes are cqw (percent of the page width) and every one stays at or above the children's minimum
 * (`PRINT_CONTRACT.childrenMinTextPt`) at the smallest children's trim, 15 x 15 cm: a test checks it.
 * No children's style hyphenates a word: a young reader should never meet a word split over two lines.
 * See docs/childrens-book.md.
 */
export const KIDS_STYLE_IDS = ["kid-story", "kid-title", "kid-rhyme", "kid-sound", "kid-caption", "kid-bubble"] as const;
export type KidsStyleId = (typeof KIDS_STYLE_IDS)[number];

export const KIDS_STYLES: readonly TextStyle[] = [
  { id: "kid-story", name: "Story text", hint: "Big, friendly words for the story on a page.", fontId: "nunito", size: 4.6, weight: 600, italic: false, uppercase: false, tracking: 0.01, leading: 1.5, align: "left", paragraphGap: 0.6, hyphenate: false },
  { id: "kid-title", name: "Big title", hint: "The title of the book or a chapter.", fontId: "nunito", size: 11, weight: 900, italic: false, uppercase: false, tracking: 0, leading: 1.05, align: "center", paragraphGap: 0, hyphenate: false },
  { id: "kid-rhyme", name: "Rhyme", hint: "A short verse, centred, easy to read aloud.", fontId: "lexend", size: 4.8, weight: 400, italic: false, uppercase: false, tracking: 0.01, leading: 1.55, align: "center", paragraphGap: 0.5, hyphenate: false },
  { id: "kid-sound", name: "Sound word", hint: "BOOM! SPLASH! Big and a little tilted.", fontId: "patrick-hand", size: 9, weight: 400, italic: false, uppercase: true, tracking: 0.02, leading: 1.05, align: "center", paragraphGap: 0, hyphenate: false, tilt: -6 },
  { id: "kid-caption", name: "Small note", hint: "A short note beside a picture, still easy to read.", fontId: "atkinson-hyperlegible", size: 3.6, weight: 400, italic: false, uppercase: false, tracking: 0.01, leading: 1.4, align: "left", paragraphGap: 0.3, hyphenate: false },
  { id: "kid-bubble", name: "Speech", hint: "The words inside a speech bubble.", fontId: "patrick-hand", size: 4.4, weight: 400, italic: false, uppercase: false, tracking: 0.01, leading: 1.2, align: "center", paragraphGap: 0.2, hyphenate: false },
];

export const isKidsStyleId = (id: string | undefined): id is KidsStyleId => (KIDS_STYLE_IDS as readonly string[]).includes(id ?? "");
