import type { CoverItem } from "@/lib/book/studio";
import type { ParaKind } from "@/lib/import/docx";
import type { AnyStyleId, ColumnCount, TextStyle } from "./styles";

/**
 * Text book paragraph styles (roadmap C2), as data. Same shape as the magazine and children's presets (styles.ts,
 * kids-styles.ts) and the same font registry (src/lib/book/fonts.ts): book serifs only (Lora, Source Serif 4,
 * EB Garamond). Sizes are cqw (percent of the page width) and every one stays at or above the print contract
 * minimum (`PRINT_CONTRACT.minTextPt`) on the narrowest trim a text book can have (A5, 148 mm): a test checks it.
 * Body text is justified and hyphenated. A frame holds one style, so a chapter's words share the body style.
 * See docs/text-book.md.
 */
export const BOOK_STYLE_IDS = [
  "book-title", "book-chapter-title", "book-section", "book-subheading", "book-body", "book-quote", "book-list", "book-footnote", "book-running-head", "book-folio",
] as const;
export type BookStyleId = (typeof BOOK_STYLE_IDS)[number];

export const BOOK_STYLES: readonly TextStyle[] = [
  { id: "book-title", name: "Book title", hint: "The title on the opening page.", fontId: "eb-garamond", size: 9, weight: 500, italic: false, uppercase: false, tracking: 0, leading: 1.1, align: "center", paragraphGap: 0, hyphenate: false },
  { id: "book-chapter-title", name: "Chapter title", hint: "The heading at the start of a chapter.", fontId: "eb-garamond", size: 6, weight: 500, italic: false, uppercase: false, tracking: 0, leading: 1.15, align: "left", paragraphGap: 0, hyphenate: false },
  { id: "book-section", name: "Section heading", hint: "A heading inside a chapter.", fontId: "lora", size: 3.4, weight: 600, italic: false, uppercase: false, tracking: 0, leading: 1.25, align: "left", paragraphGap: 0.4, hyphenate: false },
  { id: "book-subheading", name: "Subheading", hint: "A small heading under a section heading.", fontId: "eb-garamond", size: 2.6, weight: 600, italic: true, uppercase: false, tracking: 0, leading: 1.3, align: "left", paragraphGap: 0.3, hyphenate: false },
  { id: "book-body", name: "Book text", hint: "The story itself, justified and hyphenated.", fontId: "source-serif-4", size: 1.9, weight: 400, italic: false, uppercase: false, tracking: 0, leading: 1.5, align: "justify", paragraphGap: 0.5 },
  { id: "book-quote", name: "Block quote", hint: "A longer quotation, set apart in italics.", fontId: "lora", size: 1.9, weight: 400, italic: true, uppercase: false, tracking: 0, leading: 1.5, align: "left", paragraphGap: 0.5 },
  { id: "book-list", name: "List item", hint: "Lines of a list, and the lines of a contents page.", fontId: "source-serif-4", size: 1.9, weight: 400, italic: false, uppercase: false, tracking: 0, leading: 1.6, align: "left", paragraphGap: 0.15, hyphenate: false },
  { id: "book-footnote", name: "Footnote text", hint: "A note at the foot of a page.", fontId: "source-serif-4", size: 1.75, weight: 400, italic: false, uppercase: false, tracking: 0, leading: 1.35, align: "left", paragraphGap: 0.25, hyphenate: false },
  { id: "book-running-head", name: "Book running head", hint: "A small line along the top of every page.", fontId: "eb-garamond", size: 1.75, weight: 500, italic: true, uppercase: false, tracking: 0.04, leading: 1.2, align: "left", paragraphGap: 0, hyphenate: false },
  { id: "book-folio", name: "Book page number", hint: "The page number at the foot of a page.", fontId: "lora", size: 1.75, weight: 400, italic: false, uppercase: false, tracking: 0.04, leading: 1.2, align: "center", paragraphGap: 0, hyphenate: false },
];

export const isBookStyleId = (id: string | undefined): id is BookStyleId => (BOOK_STYLE_IDS as readonly string[]).includes(id ?? "");
export const getBookStyle = (id: BookStyleId): TextStyle => BOOK_STYLES.find((s) => s.id === id)!;

/** Which style a Word paragraph gets. Smaller headings keep their style in the list but sit in the body words of a chapter (a frame holds one style). */
export const STYLE_FOR_KIND: Record<ParaKind, BookStyleId> = {
  title: "book-title", heading1: "book-chapter-title", heading2: "book-section", heading3: "book-subheading", body: "book-body", list: "book-list", quote: "book-quote",
};

/** Where a new frame of each book style lands (percent of the page) and its starting words. */
const START: Record<BookStyleId, { box: [number, number, number, number]; text: string }> = {
  "book-title": { box: [6, 30, 88, 24], text: "Title of the book" },
  "book-chapter-title": { box: [6, 8, 88, 14], text: "Chapter title" },
  "book-section": { box: [6, 30, 88, 8], text: "Section heading" },
  "book-subheading": { box: [6, 40, 88, 6], text: "Subheading" },
  "book-body": { box: [6, 24, 88, 64], text: "Type or paste your story here." },
  "book-quote": { box: [10, 40, 80, 20], text: "A longer quotation." },
  "book-list": { box: [6, 24, 88, 40], text: "First item\nSecond item" },
  "book-footnote": { box: [6, 80, 88, 8], text: "1 A note." },
  "book-running-head": { box: [6, 5, 88, 5], text: "Book title" },
  "book-folio": { box: [6, 90, 88, 5], text: "1" },
};

/** The fields for `newCoverItem("text", ...)` that make a new frame of a book style. */
export function bookFrameDefaults(preset: BookStyleId, columns: ColumnCount = 1): Partial<CoverItem> {
  const s = getBookStyle(preset);
  const [x, y, w, h] = START[preset].box;
  return { x, y, w, h, text: START[preset].text, size: s.size, align: s.align === "center" ? "center" : "left", frame: { preset: preset as AnyStyleId, columns, gap: 2.4 } };
}
