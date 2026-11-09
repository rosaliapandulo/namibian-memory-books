// Versioned photo-book design document stored in projects.design (jsonb).
// Keep this shape backwards compatible: bump `version` and migrate in
// normalizeDesign() when the structure changes.

export type LayoutId =
  | "full"
  | "full-caption"
  | "framed"
  | "two-columns"
  | "two-rows"
  | "feature-left"
  | "grid-4"
  | "text";

export interface Crop {
  /** 1 = cover the slot, up to 3 */
  zoom: number;
  /** focal point, 0–100 (percent) */
  x: number;
  y: number;
}

export interface Slot {
  imageId: string | null;
  crop: Crop;
}

export interface BookPageData {
  id: string;
  layoutId: LayoutId;
  slots: Slot[];
  text: string;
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
