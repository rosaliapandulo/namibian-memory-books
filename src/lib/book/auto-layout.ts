/**
 * Auto layout (roadmap A3): pure and deterministic. Given photos in the owner's order (with their TRUE sizes), it splits them into
 * interior pages and picks a layout for each, keeping the order. Pages of 5, 6, 9 or 12 photos may use justified-layout rows
 * (same margin and gaps as the layout registry) when that crops less than the ready-made layouts.
 *
 * Goals, in the order they weigh: no photo cropped more than 35 percent, no photo below the print contract resolution
 * when avoidable, portrait photos in portrait slots, little wasted page. The crop is a focal point only (zoom stays 1).
 */
import justifiedLayout from "justified-layout";
import { LAYOUTS } from "./layouts";
import type { Crop, LayoutDef, LayoutId, PhotoFrame, Rect } from "./types";
import { PRINT_CONTRACT } from "@/lib/print/contract";
import { effectiveDpi, need, type PageMm } from "@/lib/print/geometry";
import { cropLoss, needsSmartCrop } from "@/lib/photos/smart-crop";

export type AutoPhoto = { id: string; width: number; height: number };
export type AutoStyle = "mixed" | "big" | "collage";
export type AutoSlot = {
  photoId: string;
  /** Present only on a justified page: a frame (percent of the page) that replaces the layout's own slot. */
  frame?: PhotoFrame;
  /** Width over height of the frame the photo sits in. */
  aspect: number;
  crop: Crop;
  /** Share of the photo cut away by the frame, 0 to 1. */
  loss: number;
  /** Print resolution at this size, rounded. */
  dpi: number;
};
export type AutoPage = { layoutId: LayoutId; slots: AutoSlot[]; justified: boolean };
export type AutoOptions = {
  style?: AutoStyle;
  page?: PageMm;
  /** Remembered best crop for a photo in a frame of this shape (see smart-crop.ts); when missing the photo is centred. */
  focus?: (photoId: string, aspect: number) => Crop | undefined;
  /** Only layouts with a caption area (used for a page that already has the customer's words). */
  requireText?: boolean;
};

/** The most a photo may be cropped before the layout is marked down hard. */
export const MAX_CROP_LOSS = 0.35;
/** Photos per page that the layout registry has a layout for. */
const PAGE_SIZES = [1, 2, 3, 4, 5, 6, 9, 12] as const;
const RHYTHM: Record<AutoStyle, { counts: number[]; weight: number }> = {
  mixed: { counts: [1, 2, 3, 2], weight: 0.5 },
  big: { counts: [1], weight: 1.5 },
  collage: { counts: [3, 4], weight: 0.35 },
};
/** Base layouts for a justified page, with the lowest edge (percent) their own slots reach. */
const JUSTIFIED_BASE: Record<number, { id: LayoutId; bottom: number }> = {
  5: { id: "five-collage", bottom: 94 }, 6: { id: "six-grid", bottom: 94 }, 9: { id: "nine-grid", bottom: 94 }, 12: { id: "yearbook", bottom: 78 },
};
const MARGIN = 6, GAP = 3, EDGE_W = 100 - 2 * MARGIN;
const DEFAULT_PAGE: PageMm = { widthMm: 200, heightMm: 200 };

const ROW_HEIGHTS = [44, 38, 33, 29, 25, 22, 19, 16, 13];

type Candidate = { layoutId: LayoutId; justified: boolean; slots: AutoSlot[]; cost: number };

const round1 = (n: number) => Math.round(n * 10) / 10;
const aspectOf = (r: Rect, page: PageMm) => (r.w * page.widthMm) / (r.h * page.heightMm);

function slotFor(photo: AutoPhoto, rect: Rect, page: PageMm, opts: AutoOptions, frame?: PhotoFrame): AutoSlot {
  const aspect = aspectOf(rect, page);
  const photoAspect = photo.width / photo.height;
  const crop = (needsSmartCrop(photoAspect, aspect) ? opts.focus?.(photo.id, aspect) : undefined) ?? { x: 50, y: 50, zoom: 1 };
  const dpi = effectiveDpi(photo, need({ ...rect, rotation: 0 }, page));
  return { photoId: photo.id, ...(frame ? { frame } : {}), aspect, crop, loss: cropLoss(photoAspect, aspect), dpi: Math.round(dpi) };
}

/** Lower is better. */
function costOf(slots: AutoSlot[], rects: Rect[], textPenalty: number): number {
  let cost = textPenalty;
  for (const s of slots) {
    cost += s.loss + (s.loss > MAX_CROP_LOSS ? 6 * (s.loss - MAX_CROP_LOSS) + 1 : 0);
    if (s.dpi < PRINT_CONTRACT.dpi.blockBelow) cost += 3;
    else if (s.dpi < PRINT_CONTRACT.dpi.warnBelow) cost += 1;
  }
  const covered = rects.reduce((sum, r) => sum + (r.w * r.h) / (EDGE_W * EDGE_W), 0);
  return cost + 0.8 * (1 - Math.min(1, covered));
}

/** A caption area nobody has filled leaves the page part empty, so an empty one costs a little, more the bigger it is. */
const textPenalty = (l: LayoutDef) => (l.text ? 0.1 + (0.6 * l.text.w * l.text.h) / (EDGE_W * EDGE_W) : 0);
const registry = (n: number, requireText: boolean): LayoutDef[] =>
  LAYOUTS.filter((l) => l.slots.length === n && l.id !== "full" && (requireText ? !!l.text : true));

/** Justified rows for these photos inside the layout margins; null when nothing fits the page. */
function justifiedFrames(photos: AutoPhoto[], page: PageMm, bottomPct: number): { rects: Rect[] } | null {
  const base = JUSTIFIED_BASE[photos.length];
  if (!base) return null;
  const availW = (EDGE_W / 100) * page.widthMm;
  const availH = ((bottomPct - MARGIN) / 100) * page.heightMm;
  const gap = (GAP / 100) * page.widthMm;
  let best: { boxes: ReturnType<typeof justifiedLayout>["boxes"]; height: number } | null = null;
  for (const h of ROW_HEIGHTS) {
    const r = justifiedLayout(photos.map((p) => p.width / p.height), { containerWidth: availW, containerPadding: 0, boxSpacing: gap, targetRowHeight: (h / 100) * page.heightMm, widowLayoutStyle: "left" });
    const height = Math.max(...r.boxes.map((b) => b.top + b.height));
    if (height <= availH + 0.001 && (!best || height > best.height + 0.001)) best = { boxes: r.boxes, height };
  }
  if (!best) return null;
  const top = MARGIN + (((bottomPct - MARGIN) / 100) * page.heightMm - best.height) / 2 / page.heightMm * 100;
  return {
    rects: best.boxes.map((b) => ({ x: round1(MARGIN + (b.left / page.widthMm) * 100), y: round1(top + (b.top / page.heightMm) * 100), w: round1((b.width / page.widthMm) * 100), h: round1((b.height / page.heightMm) * 100) })),
  };
}

/** Every layout worth trying for this group of photos, best first. Ties keep registry order. */
export function candidatesFor(photos: AutoPhoto[], opts: AutoOptions = {}): Candidate[] {
  const page = opts.page ?? DEFAULT_PAGE;
  const requireText = !!opts.requireText;
  const out: Candidate[] = [];
  for (const layout of registry(photos.length, requireText)) {
    const slots = photos.map((p, i) => slotFor(p, layout.slots[i]!, page, opts));
    out.push({ layoutId: layout.id, justified: false, slots, cost: costOf(slots, layout.slots, requireText ? 0 : textPenalty(layout)) });
  }
  const base = JUSTIFIED_BASE[photos.length];
  const baseLayout = base ? LAYOUTS.find((l) => l.id === base.id) : undefined;
  if (base && baseLayout && (!requireText || baseLayout.text)) {
    const j = justifiedFrames(photos, page, base.bottom);
    if (j) {
      const slots = photos.map((p, i) => slotFor(p, j.rects[i]!, page, opts, { ...j.rects[i]!, rotation: 0, layer: i }));
      out.push({ layoutId: base.id, justified: true, slots, cost: costOf(slots, j.rects, 0.05) });
    }
  }
  return out.map((c, i) => ({ c, i })).sort((a, b) => a.c.cost - b.c.cost || a.i - b.i).map((x) => x.c);
}

/** The best single page for exactly these photos (used when a page has to keep a caption area). */
export function bestPageFor(photos: AutoPhoto[], opts: AutoOptions = {}): AutoPage | null {
  const c = candidatesFor(photos, opts)[0];
  return c ? { layoutId: c.layoutId, slots: c.slots, justified: c.justified } : null;
}

/**
 * Splits photos (kept in the given order) into pages and picks a layout for each.
 * Pages are grouped by a small search over the cost of each group, so a run of portraits lands on pages that suit portraits.
 */
export function autoLayout(photos: AutoPhoto[], opts: AutoOptions = {}): AutoPage[] {
  const n = photos.length;
  if (!n) return [];
  const { counts, weight } = RHYTHM[opts.style ?? "mixed"];
  const memo = new Map<string, Candidate[]>();
  const cands = (i: number, k: number) => {
    const key = `${i}:${k}`;
    let c = memo.get(key);
    if (!c) { c = candidatesFor(photos.slice(i, i + k), { ...opts, requireText: false }); memo.set(key, c); }
    return c;
  };
  // best[i][r]: cheapest way to lay out photos i.. when the next page is number r in the rhythm.
  const R = counts.length;
  const best: { cost: number; k: number }[][] = Array.from({ length: n + 1 }, () => Array.from({ length: R }, () => ({ cost: Infinity, k: 0 })));
  best[n]!.forEach((_, r) => { best[n]![r] = { cost: 0, k: 0 }; });
  for (let i = n - 1; i >= 0; i--) {
    for (let r = 0; r < R; r++) {
      for (const k of PAGE_SIZES) {
        if (i + k > n) break;
        const c = cands(i, k)[0];
        if (!c) continue;
        const total = c.cost + weight * Math.abs(k - counts[r]!) + 0.05 + best[i + k]![(r + 1) % R]!.cost;
        if (total < best[i]![r]!.cost - 1e-9) best[i]![r] = { cost: total, k };
      }
    }
  }
  const pages: AutoPage[] = [];
  let i = 0, r = 0, previous: LayoutId | null = null;
  while (i < n) {
    const k = best[i]![r]!.k;
    // Same cost: a different layout from the page before looks better in a book.
    const list = cands(i, k);
    const pick = list.map((c, idx) => ({ c, idx, cost: c.cost + (c.layoutId === previous ? 0.15 : 0) })).sort((a, b) => a.cost - b.cost || a.idx - b.idx)[0]!.c;
    pages.push({ layoutId: pick.layoutId, slots: pick.slots, justified: pick.justified });
    previous = pick.layoutId;
    i += k; r = (r + 1) % R;
  }
  return pages;
}
