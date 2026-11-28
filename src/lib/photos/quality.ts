import type { StudioDesign } from "@/lib/book/studio";
import type { BookPageData } from "@/lib/book/types";
import { PRINT_CONTRACT, trimFor } from "@/lib/print/contract";
import { effectiveDpi, listPhotoPlacements, type PhotoPlacement } from "@/lib/print/geometry";

/** How well a photo will print where it sits. The numbers come from the print contract (150 dpi and 100 dpi), never from here. */
export type QualityLevel = "good" | "soft" | "poor";

export type PhotoQuality = {
  level: QualityLevel;
  /** Pixels per inch of the printed picture, rounded. */
  dpi: number;
  /** Short word for the badge. */
  label: string;
  /** One plain line for hover and focus. */
  explain: string;
};

const TEXT: Record<QualityLevel, { label: string; explain: string }> = {
  good: { label: "Sharp", explain: "This photo is sharp enough for this size." },
  soft: { label: "May be soft", explain: "This photo is small for this size and may print soft." },
  poor: { label: "Too small", explain: "This photo is too small for this size and will print blurry." },
};
const RANK: Record<QualityLevel, number> = { good: 0, soft: 1, poor: 2 };
export const worseQuality = (a: PhotoQuality, b: PhotoQuality): PhotoQuality => (RANK[b.level] > RANK[a.level] ? b : a);

export function qualityFromDpi(dpi: number): PhotoQuality {
  const level: QualityLevel = dpi < PRINT_CONTRACT.dpi.blockBelow ? "poor" : dpi < PRINT_CONTRACT.dpi.warnBelow ? "soft" : "good";
  return { level, dpi: Math.round(dpi), ...TEXT[level] };
}

export type PhotoSizes = Record<string, { width: number; height: number }>;

/** Quality of one placed photo: its real placed size in mm (bleed included on the edges that touch the trim) and the crop zoom. Null when the photo's pixel size is not known yet. */
export function qualityOf(placement: Pick<PhotoPlacement, "imageId" | "needMm" | "crop">, sizes: PhotoSizes): PhotoQuality | null {
  const size = sizes[placement.imageId];
  if (!size) return null;
  return qualityFromDpi(effectiveDpi(size, placement.needMm, placement.crop.zoom));
}

/** Quality of a photo that is not placed yet, as if it filled a whole page of this book (the hardest case). */
export function qualityAsFullPage(image: { width: number; height: number } | undefined, sizeId: string | undefined): PhotoQuality | null {
  if (!image) return null;
  const t = trimFor(sizeId);
  const b = PRINT_CONTRACT.bleedMm;
  return qualityFromDpi(effectiveDpi(image, { w: t.widthMm + 2 * b, h: t.heightMm + 2 * b }));
}

/** The worst quality of a photo across every place it is used in the book; falls back to the full-page figure when it is not used. */
export function qualityOfPhoto(design: StudioDesign, imageId: string, sizes: PhotoSizes): PhotoQuality | null {
  const size = sizes[imageId];
  if (!size) return null;
  const used = listPhotoPlacements(design).filter((p) => p.imageId === imageId).map((p) => qualityOf(p, sizes)).filter((q): q is PhotoQuality => q !== null);
  if (!used.length) return qualityAsFullPage(size, design.sizeId);
  return used.reduce(worseQuality);
}

export type PlacedQuality = { slotIndex: number | null; itemId: string | null; frame: PhotoPlacement["frame"]; quality: PhotoQuality };

/** Quality of every photo on one interior page, with its frame (percent of the page) so a badge can sit on it. */
export function pageQualities(design: StudioDesign, page: BookPageData, sizes: PhotoSizes): PlacedQuality[] {
  return listPhotoPlacements(design)
    .filter((p) => p.where === "page" && p.pageId === page.id)
    .flatMap((p) => { const quality = qualityOf(p, sizes); return quality ? [{ slotIndex: p.slotIndex, itemId: p.itemId, frame: p.frame, quality }] : []; });
}

/** `qualityOfPhoto` for every photo with a known size, in one pass (use this for a whole photo strip). */
export function qualityByPhoto(design: StudioDesign, sizes: PhotoSizes): Record<string, PhotoQuality> {
  const worst: Record<string, PhotoQuality> = {};
  for (const p of listPhotoPlacements(design)) {
    const q = qualityOf(p, sizes);
    if (q) worst[p.imageId] = worst[p.imageId] ? worseQuality(worst[p.imageId]!, q) : q;
  }
  for (const [id, size] of Object.entries(sizes)) {
    if (!worst[id]) { const q = qualityAsFullPage(size, design.sizeId); if (q) worst[id] = q; }
  }
  return worst;
}
