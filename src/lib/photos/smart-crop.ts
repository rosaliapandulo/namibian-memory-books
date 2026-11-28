/**
 * Smart crop (roadmap A2b): suggests the best part of a photo for a frame, in the editor's own crop format
 * ({ x, y, zoom } where x and y are the object-position percent). It never changes a frame's size and never
 * changes the zoom (it stays at 1 so print sharpness is not reduced).
 *
 * smartcrop is loaded only when needed and runs on a copy no bigger than 256 px on the long side.
 */
import type { Crop } from "@/lib/book/types";

export const SMART_CROP_MAX_SIDE = 256;
/** The frame is "very different" from the photo when one aspect ratio is this much wider than the other. */
export const SMART_CROP_MIN_RATIO = 1.25;

export type Box = { x: number; y: number; width: number; height: number };

/** How much of the photo a cover-fit frame cuts away (0 = none, 0.5 = half), at zoom 1. */
export function cropLoss(photoAspect: number, frameAspect: number): number {
  if (!(photoAspect > 0 && frameAspect > 0)) return 0;
  return 1 - Math.min(photoAspect, frameAspect) / Math.max(photoAspect, frameAspect);
}

/** True when the frame's shape differs enough from the photo's that the choice of crop matters. */
export function needsSmartCrop(photoAspect: number, frameAspect: number): boolean {
  if (!(photoAspect > 0 && frameAspect > 0)) return false;
  return Math.max(photoAspect, frameAspect) / Math.min(photoAspect, frameAspect) >= SMART_CROP_MIN_RATIO;
}

/**
 * Turns the best box found in a photo into the crop position that puts the middle of that box in the middle of the frame.
 * `box` is in the photo's own pixels; the frame covers the photo (object-fit: cover), so only one axis can slide.
 */
export function boxToCrop(box: Box, image: { width: number; height: number }, frameAspect: number): Crop {
  const photoAspect = image.width / image.height;
  const centre = { x: (box.x + box.width / 2) / image.width, y: (box.y + box.height / 2) / image.height };
  const slide = (c: number, visible: number) => (visible >= 1 ? 50 : Math.round(Math.max(0, Math.min(1, (c - visible / 2) / (1 - visible))) * 1000) / 10);
  if (photoAspect > frameAspect) return { x: slide(centre.x, frameAspect / photoAspect), y: 50, zoom: 1 };
  return { x: 50, y: slide(centre.y, photoAspect / frameAspect), zoom: 1 };
}

export type SmartCropDeps = {
  /** A copy of the photo no larger than `maxSide` on the long side (upright), or null when it cannot be read. */
  smallCopy: (source: Blob, size: { width: number; height: number }, maxSide: number) => Promise<{ image: CanvasImageSource; width: number; height: number } | null>;
  /** Runs smartcrop on the small copy and returns the best box (in the copy's pixels). */
  bestBox: (image: CanvasImageSource, aspect: number, copy: { width: number; height: number }) => Promise<Box | null>;
};

export const downscaledSize = (size: { width: number; height: number }, maxSide = SMART_CROP_MAX_SIDE) => {
  const k = Math.min(1, maxSide / Math.max(size.width, size.height));
  return { width: Math.max(1, Math.round(size.width * k)), height: Math.max(1, Math.round(size.height * k)) };
};

const browserDeps: SmartCropDeps = {
  smallCopy: async (source, size, maxSide) => {
    const to = downscaledSize(size, maxSide);
    let bitmap: ImageBitmap;
    try {
      bitmap = await createImageBitmap(source, { imageOrientation: "from-image", resizeWidth: to.width, resizeHeight: to.height, resizeQuality: "low" });
    } catch {
      try { bitmap = await createImageBitmap(source, { imageOrientation: "from-image" }); } catch { return null; }
    }
    const canvas = document.createElement("canvas");
    canvas.width = to.width; canvas.height = to.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) { bitmap.close(); return null; }
    ctx.drawImage(bitmap, 0, 0, to.width, to.height);
    bitmap.close();
    return { image: canvas, width: to.width, height: to.height };
  },
  bestBox: async (image, aspect, copy) => {
    const { default: smartcrop } = await import("smartcrop");
    // smartcrop wants a crop size in the copy's pixels; any size with the right shape works.
    const h = 100;
    const result = await smartcrop.crop(image, { width: Math.max(1, Math.round(h * aspect)), height: h, minScale: 1 });
    const b = result.topCrop;
    return b.width > 0 && b.height > 0 && b.x + b.width <= copy.width + 1 ? b : null;
  },
};

const cache = new Map<string, Promise<Crop | null>>();
const bucket = (aspect: number) => Math.round(aspect * 20) / 20;
export const clearSmartCropCache = () => cache.clear();

/**
 * Best crop position for one photo in a frame of this aspect ratio. Remembered per photo id and frame shape.
 * Resolves null when aborted, unreadable or when the photo already fits.
 */
export function suggestCrop(
  photo: { id: string; file: Blob; width: number; height: number },
  frameAspect: number,
  opts: { signal?: AbortSignal; deps?: SmartCropDeps } = {},
): Promise<Crop | null> {
  const { signal } = opts;
  if (signal?.aborted || !needsSmartCrop(photo.width / photo.height, frameAspect)) return Promise.resolve(null);
  const key = `${photo.id}|${bucket(frameAspect)}`;
  let hit = cache.get(key);
  if (!hit) {
    const deps = opts.deps ?? browserDeps;
    hit = (async () => {
      const copy = await deps.smallCopy(photo.file, photo, SMART_CROP_MAX_SIDE);
      if (!copy) return null;
      const box = await deps.bestBox(copy.image, frameAspect, copy);
      if (!box) return null;
      return boxToCrop(box, copy, frameAspect);
    })().catch(() => null);
    cache.set(key, hit);
    // A failure is not remembered, so a later try can work.
    void hit.then((v) => { if (v === null) cache.delete(key); });
  }
  if (!signal) return hit;
  return Promise.race([hit, new Promise<null>((resolve) => signal.addEventListener("abort", () => resolve(null), { once: true }))]);
}
