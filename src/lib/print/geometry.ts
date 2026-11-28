import { getLayout } from "@/lib/book/layouts";
import type { CoverItem, StudioCover, StudioDesign } from "@/lib/book/studio";
import { coverPhotoFrame } from "@/lib/book/studio";
import type { Crop, Rect } from "@/lib/book/types";
import { PRINT_CONTRACT, trimFor } from "./contract";

/** Physical geometry of the design, in millimetres, read from the real StudioDesign (single-page model). */

export const MM_PER_INCH = 25.4;
export const MM_PER_PT = 25.4 / 72;
const EDGE = 0.05; // percent: a frame this close to the trim edge counts as touching it

export type PageMm = { widthMm: number; heightMm: number };
export const pageMm = (design: Pick<StudioDesign, "sizeId">): PageMm => {
  const t = trimFor(design.sizeId);
  return { widthMm: t.widthMm, heightMm: t.heightMm };
};

/** Where a picture sits: the front cover, the back cover or an interior page. */
export type PlacementWhere = "front" | "back" | "page";

export type PhotoPlacement = {
  where: PlacementWhere;
  /** "front", "back" or the page id. */
  pageId: string;
  /** 1-based interior page number; null on a cover. */
  pageNumber: number | null;
  /** Set for a page slot (index in page.slots). */
  slotIndex: number | null;
  /** Set for a free photo item. */
  itemId: string | null;
  imageId: string;
  crop: Crop;
  /** Percent of the page, with rotation in degrees. */
  frame: Rect & { rotation: number };
  /** Size drawn on the page in mm (the frame itself). */
  placedMm: { w: number; h: number };
  /** Size the print file must fill: the frame, plus the bleed on each side that touches the trim. */
  needMm: { w: number; h: number };
  fullPage: boolean;
};

/**
 * Pixels per inch of the picture as printed: how many pixels of the photo land on one inch of paper.
 * The photo is scaled to cover its frame (object-cover) and then enlarged by the crop zoom, so zooming in uses fewer pixels per inch.
 */
export function effectiveDpi(image: { width: number; height: number }, placedMm: { w: number; h: number }, zoom = 1): number {
  if (!(image.width > 0 && image.height > 0 && placedMm.w > 0 && placedMm.h > 0)) return 0;
  const z = Math.max(1, Number.isFinite(zoom) ? zoom : 1);
  return (MM_PER_INCH * Math.min(image.width / placedMm.w, image.height / placedMm.h)) / z;
}

/** Size in mm of a percent rectangle on a page. */
export const rectMm = (r: Rect, page: PageMm) => ({ w: (r.w / 100) * page.widthMm, h: (r.h / 100) * page.heightMm });

export function need(frame: Rect & { rotation: number }, page: PageMm): { w: number; h: number } {
  const own = rectMm(frame, page);
  if (frame.rotation % 180 !== 0) return own;
  const b = PRINT_CONTRACT.bleedMm;
  const left = frame.x <= EDGE, right = frame.x + frame.w >= 100 - EDGE, top = frame.y <= EDGE, bottom = frame.y + frame.h >= 100 - EDGE;
  return { w: own.w + (left ? b : 0) + (right ? b : 0), h: own.h + (top ? b : 0) + (bottom ? b : 0) };
}

const coversPage = (frame: Rect) => (frame.w * frame.h) / 10000 >= PRINT_CONTRACT.fullPageAreaShare;

function placement(p: Omit<PhotoPlacement, "placedMm" | "needMm" | "fullPage">, page: PageMm): PhotoPlacement {
  return { ...p, placedMm: rectMm(p.frame, page), needMm: need(p.frame, page), fullPage: coversPage(p.frame) };
}

const photoItems = (items: CoverItem[] | undefined) => (items ?? []).filter((i) => i.kind === "photo" && i.imageId);
const frameOf = (i: CoverItem) => ({ x: i.x, y: i.y, w: i.w, h: i.h, rotation: i.rotation || 0 });
const crop = (c: Crop | undefined): Crop => c ?? { x: 50, y: 50, zoom: 1 };

function coverPlacements(cover: StudioCover, where: "front" | "back", page: PageMm): PhotoPlacement[] {
  const out: PhotoPlacement[] = [];
  // A minimal cover never draws its main photograph (see StudioCoverView).
  if (cover.imageId && cover.style !== "minimal") {
    const f = cover.photoFrame ?? coverPhotoFrame(cover.style);
    out.push(placement({ where, pageId: where, pageNumber: null, slotIndex: null, itemId: null, imageId: cover.imageId, crop: crop(cover.crop), frame: { x: f.x, y: f.y, w: f.w, h: f.h, rotation: f.rotation || 0 } }, page));
  }
  for (const i of photoItems(cover.items)) out.push(placement({ where, pageId: where, pageNumber: null, slotIndex: null, itemId: i.id, imageId: i.imageId!, crop: crop(i.crop), frame: frameOf(i) }, page));
  return out;
}

/** Every picture that will be drawn in the book, with its real placed size. Empty slots and slots the layout does not draw are skipped. */
export function listPhotoPlacements(design: StudioDesign): PhotoPlacement[] {
  const page = pageMm(design);
  const out = [...coverPlacements(design.front, "front", page), ...coverPlacements(design.back, "back", page)];
  design.pages.forEach((pg, index) => {
    const layout = getLayout(pg.layoutId);
    pg.slots.forEach((slot, i) => {
      if (!slot.imageId) return;
      const rect = layout.slots[i];
      const base = slot.frame ?? (rect ? { ...rect, rotation: 0 } : undefined);
      if (!base) return;
      out.push(placement({ where: "page", pageId: pg.id, pageNumber: index + 1, slotIndex: i, itemId: null, imageId: slot.imageId, crop: crop(slot.crop), frame: { x: base.x, y: base.y, w: base.w, h: base.h, rotation: base.rotation || 0 } }, page));
    });
    for (const i of photoItems(pg.items)) out.push(placement({ where: "page", pageId: pg.id, pageNumber: index + 1, slotIndex: null, itemId: i.id, imageId: i.imageId!, crop: crop(i.crop), frame: frameOf(i) }, page));
  });
  return out;
}

/** Axis-aligned box (percent of the page) that contains a rectangle after it is rotated about its centre. */
export function rotatedBounds(r: Rect & { rotation?: number | undefined }): { left: number; top: number; right: number; bottom: number } {
  const a = ((r.rotation ?? 0) * Math.PI) / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const w = r.w * c + r.h * s, h = r.w * s + r.h * c;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  return { left: cx - w / 2, top: cy - h / 2, right: cx + w / 2, bottom: cy + h / 2 };
}

/** How far (mm) a percent box reaches past the trim (positive) or sits inside it (negative), as the worst of the four edges. */
export function overshootMm(b: { left: number; top: number; right: number; bottom: number }, page: PageMm, insetMm = 0) {
  const x = (pct: number) => (pct / 100) * page.widthMm, y = (pct: number) => (pct / 100) * page.heightMm;
  return Math.max(insetMm - x(b.left), insetMm - y(b.top), x(b.right) - (page.widthMm - insetMm), y(b.bottom) - (page.heightMm - insetMm));
}

/** Rough height (mm) that `text` needs in a box `widthMm` wide. An estimate: the average letter is about half the font size wide. */
export function estimateTextHeightMm(text: string, fontMm: number, widthMm: number, lineHeight: number, charWidthEm = 0.52): number {
  const perLine = Math.max(1, Math.floor(widthMm / (fontMm * charWidthEm)));
  let lines = 0;
  for (const raw of text.split("\n")) {
    const words = raw.split(/\s+/).filter(Boolean);
    if (!words.length) { lines += 1; continue; }
    let len = 0, n = 1;
    for (const w of words) {
      const add = len === 0 ? w.length : len + 1 + w.length;
      if (add > perLine && len > 0) { n += 1; len = w.length; } else len = add;
      if (len > perLine) { n += Math.floor((len - 1) / perLine); len = len % perLine || perLine; }
    }
    lines += n;
  }
  return lines * fontMm * lineHeight;
}
