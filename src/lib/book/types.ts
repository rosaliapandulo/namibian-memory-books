// Versioned photo-book design document stored in projects.design (jsonb).
// Keep this shape backwards compatible: bump `version` and migrate in
// normalizeDesign() when the structure changes.

import type { PhotoBorderId } from "./photo-borders";

export type LayoutId =
  | "full"
  | "full-caption"
  | "framed"
  | "two-columns"
  | "two-rows"
  | "feature-left"
  | "grid-4"
  | "text"
  | "one-centered" | "one-whitespace" | "one-story" | "one-title" | "quote-photo"
  | "two-small" | "two-feature" | "two-mixed" | "two-frames" | "two-caption" | "two-creative"
  | "three-row" | "three-stack" | "three-asymmetric" | "three-main" | "three-caption"
  | "four-row" | "four-stack" | "four-feature" | "four-mixed" | "four-caption"
  | "five-collage" | "six-grid" | "nine-grid" | "mixed-collage" | "magazine"
  | "timeline" | "travel-collage" | "family-collage" | "yearbook"
  | "multi-story" | "memory-details" | "title-page" | "full-text";

export interface Crop {
  /** 1 = cover the slot, up to 3 */
  zoom: number;
  /** focal point, 0–100 (percent) */
  x: number;
  y: number;
}

export interface Slot {
  /** Added independently of the reusable layout. */
  free?: boolean;
  /** Suppresses the template frame without shifting spatial slot indexes. */
  hidden?: boolean;
  imageId: string | null;
  crop: Crop;
  frame?: PhotoFrame | undefined;
}

/** Optional per-photo override; absent means use the original template geometry. */
export interface PhotoFrame extends Rect {
  rotation: number;
  layer?: number | undefined;
  border?: PhotoBorderId | undefined;
}

export type CaptionFont = "serif" | "sans" | "script" | "playful";
export type CaptionSize = "small" | "medium" | "large";
export type CaptionColour = "ink" | "terracotta" | "sage" | "rose" | "gold" | "ivory";
export type CaptionAlign = "left" | "center" | "right";

/** Optional styling for a page caption; absent means the template default. */
export interface CaptionStyle {
  font: CaptionFont;
  size: CaptionSize;
  colour: CaptionColour;
  align: CaptionAlign;
}

export interface BookPageData {
  id: string;
  layoutId: LayoutId;
  slots: Slot[];
  text: string;
  textStyle?: CaptionStyle | undefined;
  /** A named swatch (ivory, terracotta, sage, ink, rose), a palette role (paper, accent, cover) or a hex / oklch / rgb colour. */
  background?: string | undefined;
  /** Moves the caption box (percent of the page) so any layout can carry a caption. Missing = the layout's own caption box, if it has one. */
  textRect?: (Rect & { align?: "left" | "center" }) | undefined;
  /** A thin line drawn round the page, inside the trim. */
  border?: PageBorder | undefined;
  /** Border for every photo on the page; a photo's own frame border wins when set. */
  photoBorder?: PhotoFrame["border"];
  /** Free-form clip art placed on the page (percent geometry; array order = stacking). */
  items?: import("./studio").CoverItem[] | undefined;
  /** A picture or element across the fold. Stored on the LEFT page of a pair (pages 1-2, 3-4, ...). See docs/spread-model.md. */
  spread?: { items: import("./studio").CoverItem[] } | undefined;
  /** Where the book's look kit puts corner art: "start" on the first page, "accent" on a few later pages. Set by look-kit.ts. */
  kit?: "start" | "accent" | undefined;
  kitArtEdited?: string[] | undefined;
}

/** Page border: colour is a studio swatch name or any CSS colour; width and inset are percent of the page width. */
export interface PageBorder {
  colour: string;
  width: number;
  inset: number;
}

export interface CoverData {
  title: string;
  subtitle: string;
  imageId: string | null;
  crop: Crop;
}

export interface BookDesign {
  version: 1;
  cover: CoverData;
  pages: BookPageData[];
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayoutDef {
  id: LayoutId;
  name: string;
  slots: Rect[];
  /** text box, in percent of the page */
  text?: Rect & { align: "left" | "center" };
  categories?: string[];
  compatibility?: "page";
  margin?: number;
  spacing?: number;
}

export interface TemplateTheme {
  paper: string;
  ink: string;
  accent: string;
  coverBg: string;
  coverInk: string;
  /** "serif" uses the display face, "sans" the body face */
  headingFont: "serif" | "sans";
  italicTitles: boolean;
}

export interface BookTemplate {
  id: string;
  name: string;
  occasions: string[];
  description: string;
  theme: TemplateTheme;
  coverTitle: string;
  coverSubtitle: string;
  /** layouts cycled through when creating the pages */
  layoutSequence: LayoutId[];
  /** opening page text */
  openingText: string;
}

/** Image info the renderer needs; URLs are short-lived signed URLs. */
export interface RenderImage {
  id: string;
  url: string;
  width: number;
  height: number;
}
