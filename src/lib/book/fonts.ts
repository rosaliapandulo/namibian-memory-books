/**
 * Registry of the self-hosted fonts (files in public/fonts, rules in src/styles.css).
 * Only Cormorant Garamond and Jost load on every page; the rest download only when a glyph on
 * the page uses them. Adding a family: drop the files and LICENSE.txt in public/fonts/<id>/,
 * add the @font-face rules in styles.css, a README row, and an entry here (the tests check all four).
 */

export const FONT_KINDS = ["display", "text", "children", "hand", "condensed"] as const;
export type FontKind = (typeof FONT_KINDS)[number];

export const PUBLICATION_KINDS = ["magazine", "book", "children"] as const;
export type PublicationKind = (typeof PUBLICATION_KINDS)[number];

export interface FontEntry {
  /** Folder name under public/fonts. */
  id: string;
  /** The CSS family name used in @font-face. */
  family: string;
  /** What the browser uses while the file loads, or if it fails. Ends in a generic family. */
  fallback: string;
  kind: FontKind;
  bestFor: readonly PublicationKind[];
  license: string;
  /** Files inside public/fonts/<id>/. */
  files: readonly string[];
  /** Total size of all files in KB (for the preflight and the docs). */
  approxKb: number;
  /** True only for the two families that load on every page. */
  eager: boolean;
  /** Weights offered, for example "300-700" for a variable file. */
  weights: string;
  italic: boolean;
  /** ê ë ï ô û á é ß ö ü ä are in the latin file of every family, so Afrikaans and German are covered. */
  afrikaansGerman: boolean;
  /** What the latin-ext file adds, and what is still missing (for Oshiwambo and Otjiherero). */
  latinExtNote: string;
}

const OFL = "SIL OFL 1.1";
const EXT_OK = "latin-ext adds ĩ ũ and the rest of Latin Extended-A and B; only ẽ is missing";

const v = (id: string, ...styles: string[]) =>
  styles.flatMap((s) => [`${id}-latin-wght-${s}.woff2`, `${id}-latin-ext-wght-${s}.woff2`]);

export const FONT_LIBRARY: readonly FontEntry[] = [
  { id: "cormorant-garamond", family: "Cormorant Garamond", fallback: '"Times New Roman", serif', kind: "display", bestFor: ["book", "magazine"], license: OFL, files: v("cormorant-garamond", "normal", "italic"), approxKb: 142, eager: true, weights: "300-700", italic: true, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "jost", family: "Jost", fallback: "ui-sans-serif, system-ui, sans-serif", kind: "text", bestFor: ["book", "magazine"], license: OFL, files: v("jost", "normal"), approxKb: 43, eager: true, weights: "100-900", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "dancing-script", family: "Dancing Script", fallback: '"Segoe Script", cursive', kind: "hand", bestFor: ["book", "children"], license: OFL, files: v("dancing-script", "normal"), approxKb: 64, eager: false, weights: "400-700", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "caveat", family: "Caveat", fallback: '"Comic Sans MS", cursive', kind: "hand", bestFor: ["book", "children"], license: OFL, files: v("caveat", "normal"), approxKb: 102, eager: false, weights: "400-700", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "playfair-display", family: "Playfair Display", fallback: "Georgia, serif", kind: "display", bestFor: ["magazine", "book"], license: OFL, files: v("playfair-display", "normal"), approxKb: 58, eager: false, weights: "400-900", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "lora", family: "Lora", fallback: "Georgia, serif", kind: "text", bestFor: ["book", "magazine"], license: OFL, files: v("lora", "normal", "italic"), approxKb: 117, eager: false, weights: "400-700", italic: true, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "source-serif-4", family: "Source Serif 4", fallback: "Georgia, serif", kind: "text", bestFor: ["book", "magazine"], license: OFL, files: v("source-serif-4", "normal"), approxKb: 91, eager: false, weights: "200-900", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "eb-garamond", family: "EB Garamond", fallback: "Garamond, Georgia, serif", kind: "text", bestFor: ["book"], license: OFL, files: v("eb-garamond", "normal", "italic"), approxKb: 288, eager: false, weights: "400-800", italic: true, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "oswald", family: "Oswald", fallback: '"Arial Narrow", Impact, sans-serif', kind: "condensed", bestFor: ["magazine"], license: OFL, files: v("oswald", "normal"), approxKb: 51, eager: false, weights: "200-700", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "lexend", family: "Lexend", fallback: "ui-sans-serif, system-ui, sans-serif", kind: "children", bestFor: ["children", "book"], license: OFL, files: v("lexend", "normal"), approxKb: 72, eager: false, weights: "100-900", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "atkinson-hyperlegible", family: "Atkinson Hyperlegible", fallback: "ui-sans-serif, system-ui, sans-serif", kind: "children", bestFor: ["children", "book"], license: OFL, files: ["atkinson-hyperlegible-latin-400-normal.woff2", "atkinson-hyperlegible-latin-ext-400-normal.woff2", "atkinson-hyperlegible-latin-700-normal.woff2", "atkinson-hyperlegible-latin-ext-700-normal.woff2"], approxKb: 52, eager: false, weights: "400, 700", italic: false, afrikaansGerman: true, latinExtNote: "latin-ext adds Central European letters; ĩ ũ ẽ are missing, so it is weaker for Otjiherero" },
  { id: "nunito", family: "Nunito", fallback: "ui-rounded, ui-sans-serif, system-ui, sans-serif", kind: "children", bestFor: ["children"], license: OFL, files: v("nunito", "normal"), approxKb: 73, eager: false, weights: "200-1000", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
  { id: "patrick-hand", family: "Patrick Hand", fallback: '"Comic Sans MS", cursive', kind: "hand", bestFor: ["children"], license: OFL, files: ["patrick-hand-latin-400-normal.woff2", "patrick-hand-latin-ext-400-normal.woff2"], approxKb: 43, eager: false, weights: "400", italic: false, afrikaansGerman: true, latinExtNote: EXT_OK },
];

export function fontById(id: string): FontEntry | undefined {
  return FONT_LIBRARY.find((f) => f.id === id);
}

/** A ready-to-use CSS font-family value. Unknown ids fall back to the house heading font. */
export function fontStack(id: string): string {
  const f = fontById(id) ?? FONT_LIBRARY[0]!;
  return `"${f.family}", ${f.fallback}`;
}

export interface FontSet {
  headline: string;
  body: string;
  caption: string;
  accent: string;
}

const SETS: Record<PublicationKind, FontSet> = {
  magazine: { headline: "oswald", body: "source-serif-4", caption: "jost", accent: "playfair-display" },
  book: { headline: "cormorant-garamond", body: "lora", caption: "jost", accent: "dancing-script" },
  children: { headline: "nunito", body: "lexend", caption: "atkinson-hyperlegible", accent: "patrick-hand" },
};

/** The suggested fonts for a kind of publication. An unknown kind gets the book set. */
export function fontsForPublication(kind: PublicationKind): FontSet {
  return { ...(SETS[kind] ?? SETS.book) };
}
