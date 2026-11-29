import { FONT_LIBRARY, fontStack } from "@/lib/book/fonts";
import { KIDS_STYLES, type KidsStyleId } from "./kids-styles";
import { BOOK_STYLES, type BookStyleId } from "./book-styles";
import type { TextPanel } from "@/lib/book/text-panel";

/**
 * Magazine style presets, as data. A preset is one font from the registry (src/lib/book/fonts.ts), a size in
 * cqw (percent of the page width, so the text scales with the page and with the print sheet), a weight, case,
 * tracking and leading. Every size stays at or above the print contract minimum at the smallest trim (a test
 * checks it). See docs/typography.md.
 */

export const STYLE_IDS = ["masthead", "cover-line", "kicker", "headline", "standfirst", "body", "pull-quote", "caption", "running-head", "folio"] as const;
export type StyleId = (typeof STYLE_IDS)[number];

/** Any style a text frame can use: the magazine presets and the children's presets (kids-styles.ts). */
export type AnyStyleId = StyleId | KidsStyleId | BookStyleId;

export interface TextStyle {
  id: AnyStyleId;
  name: string;
  /** One plain line for the picker. */
  hint: string;
  /** Registry id (a folder in public/fonts). */
  fontId: string;
  /** Size in cqw: percent of the page width. */
  size: number;
  weight: number;
  italic: boolean;
  uppercase: boolean;
  /** Letter spacing in em. */
  tracking: number;
  /** Line height as a multiple of the size. */
  leading: number;
  align: "left" | "center" | "justify";
  /** Space between paragraphs, as a share of one line. */
  paragraphGap: number;
  /** false = never split a word over two lines, whatever the language (children's styles). Missing = justified text and columns hyphenate. */
  hyphenate?: boolean;
  /** Degrees a new item of this style is turned (a sound word leans). */
  tilt?: number;
}

export const TEXT_STYLES: readonly TextStyle[] = [
  { id: "masthead", name: "Masthead", hint: "The big title across the top of a cover.", fontId: "playfair-display", size: 15, weight: 900, italic: false, uppercase: true, tracking: 0.02, leading: 0.95, align: "center", paragraphGap: 0 },
  { id: "cover-line", name: "Cover line", hint: "A short teaser on the cover.", fontId: "oswald", size: 4.4, weight: 600, italic: false, uppercase: true, tracking: 0.06, leading: 1.1, align: "left", paragraphGap: 0.3 },
  { id: "kicker", name: "Kicker", hint: "A small label above a headline.", fontId: "oswald", size: 2.1, weight: 600, italic: false, uppercase: true, tracking: 0.14, leading: 1.2, align: "left", paragraphGap: 0 },
  { id: "headline", name: "Headline", hint: "The title of a story.", fontId: "playfair-display", size: 8, weight: 700, italic: false, uppercase: false, tracking: 0, leading: 1.05, align: "left", paragraphGap: 0 },
  { id: "standfirst", name: "Standfirst", hint: "One or two lines under the headline.", fontId: "lora", size: 3, weight: 400, italic: true, uppercase: false, tracking: 0, leading: 1.35, align: "left", paragraphGap: 0.4 },
  { id: "body", name: "Body text", hint: "The story itself, in columns.", fontId: "source-serif-4", size: 1.9, weight: 400, italic: false, uppercase: false, tracking: 0, leading: 1.45, align: "justify", paragraphGap: 0.5 },
  { id: "pull-quote", name: "Pull quote", hint: "A big line lifted from the story.", fontId: "lora", size: 4.6, weight: 500, italic: true, uppercase: false, tracking: 0, leading: 1.2, align: "center", paragraphGap: 0.3 },
  { id: "caption", name: "Caption", hint: "A small note beside a photo.", fontId: "lora", size: 1.8, weight: 400, italic: true, uppercase: false, tracking: 0, leading: 1.35, align: "left", paragraphGap: 0.3 },
  { id: "running-head", name: "Running head", hint: "A small line along the top of every page.", fontId: "oswald", size: 1.7, weight: 500, italic: false, uppercase: true, tracking: 0.16, leading: 1.2, align: "left", paragraphGap: 0 },
  { id: "folio", name: "Folio", hint: "The page number and magazine name.", fontId: "jost", size: 1.7, weight: 500, italic: false, uppercase: true, tracking: 0.12, leading: 1.2, align: "left", paragraphGap: 0 },
];

export const DEFAULT_STYLE: StyleId = "body";
export const getTextStyle = (id: string | undefined): TextStyle => TEXT_STYLES.find((s) => s.id === id) ?? KIDS_STYLES.find((s) => s.id === id) ?? BOOK_STYLES.find((s) => s.id === id) ?? TEXT_STYLES.find((s) => s.id === DEFAULT_STYLE)!;

/** The registry entry of a style's font. */
export const fontOfStyle = (s: TextStyle) => FONT_LIBRARY.find((f) => f.id === s.fontId);
/** CSS font-family value for a style: the registry family, then its fallback stack. */
export const cssFamilyOfStyle = (s: TextStyle): string => fontStack(s.fontId);

export const COLUMN_CHOICES = [1, 2, 3] as const;
export type ColumnCount = (typeof COLUMN_CHOICES)[number];

/**
 * What makes a text item a magazine text frame. The words stay in the item's own `text`; a frame that is
 * linked from another frame shows the rest of that story instead of its own text.
 */
export interface TextFrame {
  preset: AnyStyleId;
  columns: ColumnCount;
  /** Space between columns, in cqw of the frame's own size at creation (percent of the page width). */
  gap: number;
  /** Id of the frame the story continues in (same page, the other page of the pair, or the spread). */
  next?: string | undefined;
  /** Justified text; missing = the preset's own choice. */
  justify?: boolean | undefined;
  /** A rounded colour panel behind the words (children's books). Missing = no panel. */
  panel?: TextPanel | undefined;
}

export const DEFAULT_GAP = 2.4;
export const newTextFrame = (preset: AnyStyleId = "body", columns: ColumnCount = 1): TextFrame => ({ preset, columns, gap: DEFAULT_GAP });

/** Smallest size, in cqw, that stays readable in print on a trim of this width (mm). */
export const minCqwForTrim = (trimMm: number, minTextPt: number): number => (minTextPt * 0.3528) / (trimMm / 100);
