import { localUuid } from "@/lib/local-uuid";
import { COVER_DECORATIONS, isNamibiaClipart, studioCrop, type CoverItem, type StudioDesign } from "./studio";
import type { BookPageData, PhotoFrame } from "./types";
import { trimAspect } from "./trims";

/**
 * Spreads: a picture (or clip art, or a text box) that runs across the fold between two facing pages.
 * The data shape is documented in docs/spread-model.md. In short:
 *   - pages pair as (1,2), (3,4), ... after the lone front cover, so pair k is pages[2k] and pages[2k+1];
 *   - the items sit on the LEFT page of the pair, in `page.spread.items`;
 *   - x and w are percent of ONE page's width measured from the left edge of the left page, so they run
 *     0 to 200 and the fold is at x = 100; y and h are percent of the page height (0 to 100).
 * Every view (editor, flip book, print) draws each page's half of an item by shifting it 100 points
 * for the right page and clipping it to the page, so both halves are the same picture at the same size.
 */

export type SpreadSide = "left" | "right";
export type SpreadData = { items: CoverItem[] };
/** What one page draws of its spread: items already moved into this page's own percent space. */
export type SpreadHalf = { side: SpreadSide; items: CoverItem[]; /** Print only: percent of the sheet to hide on the fold side, so the half ends exactly at the fold. */ clipFoldPct?: number };

/** Width of the pair in page widths. The fold is half of this. */
export const SPREAD_WIDTH = 200;
export const SPREAD_FOLD = 100;
const MIN_ITEM = 6;
const EPS = 0.01;
/** Shown with the tool, so nobody puts a face or a sentence on the fold. */
export const SPREAD_FOLD_HINT = "Keep faces and words away from the fold.";

export const pairIndexOf = (pageIndex: number): number => Math.floor(pageIndex / 2);
export const sideOf = (pageIndex: number): SpreadSide => (pageIndex % 2 === 0 ? "left" : "right");
export const leftIndexOfPair = (pair: number): number => pair * 2;
/** Pairs that have both pages. An odd last page has no partner (the flip book and the printer add a blank), so it cannot carry a spread. */
export const completePairs = (design: Pick<StudioDesign, "pages">): number => Math.floor(design.pages.length / 2);

/** The page the spread of this page's pair is stored on, or null when the pair is not complete. */
export function spreadPageOf(design: Pick<StudioDesign, "pages">, pageIndex: number): BookPageData | null {
  const left = leftIndexOfPair(pairIndexOf(pageIndex));
  return design.pages[left] && design.pages[left + 1] ? design.pages[left]! : null;
}

/** The spread items of the pair a page belongs to (empty when it has none, or the pair is not complete). */
export const spreadItemsOf = (design: Pick<StudioDesign, "pages">, pageIndex: number): CoverItem[] => spreadPageOf(design, pageIndex)?.spread?.items ?? [];

/** Image ids held by a page's spread (used by used-photo, sample and template walkers). */
export const spreadImageIds = (page: Pick<BookPageData, "spread">): string[] => (page.spread?.items ?? []).flatMap((i) => (i.imageId ? [i.imageId] : []));

/** Width and height, in page-percent units, of the box that holds a frame turned by `rotation`. `aspect` is page width / height. */
function boundingBox(w: number, h: number, rotation: number, aspect: number): { bw: number; bh: number } {
  const a = rotation * Math.PI / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return { bw: (w * aspect * c + h * s) / aspect, bh: w * aspect * s + h * c };
}

/** The part of the pair, left to right (0 to 200), that an item covers. Rotation is taken into account. */
export function spreadSpan(item: Pick<CoverItem, "x" | "w" | "h" | "rotation">, aspect = 1): { left: number; right: number } {
  const { bw } = boundingBox(item.w, item.h, item.rotation, aspect);
  const centre = item.x + item.w / 2;
  return { left: centre - bw / 2, right: centre + bw / 2 };
}

/** An item moved into one page's own space: the right page shifts it 100 points to the left. Nothing else changes, so both halves are the same picture. */
export const halfItem = (item: CoverItem, side: SpreadSide): CoverItem => (side === "left" ? item : { ...item, x: item.x - SPREAD_FOLD });

const isPlainFrame = (i: CoverItem) => i.rotation === 0 && (i.kind === "photo" || (i.kind === "decoration" && i.decoration === "rect"));

/** Print: a picture that reaches an outer edge of the pair grows by the bleed there (the same growth for both halves, so the fold still lines up). */
function growForBleed(item: CoverItem, bleedX: number, bleedY: number): CoverItem {
  if (!isPlainFrame(item) || bleedX <= 0) return item;
  let { x, y, w, h } = item;
  if (x <= EPS) { x -= bleedX; w += bleedX; }
  if (x + w >= SPREAD_WIDTH - EPS) w += bleedX;
  if (y <= EPS) { y -= bleedY; h += bleedY; }
  if (y + h >= 100 - EPS) h += bleedY;
  return { ...item, x, y, w, h };
}

/**
 * The items one page draws of its pair's spread. Items that do not reach this page are left out, so a
 * picture that sits on the left page only is not drawn (or downloaded) a second time on the right page.
 * With `print`, geometry is expressed in percent of the whole sheet (trim plus bleed on every side), so
 * the same page renderer can draw it, and pictures that reach the outer edges grow into the bleed.
 */
export function spreadHalf(design: Pick<StudioDesign, "pages"> & { sizeId?: StudioDesign["sizeId"] }, pageIndex: number, print?: { trimMm: number; bleedMm: number; /** Page height; missing = a square page. */ trimHeightMm?: number | undefined }): SpreadHalf | undefined {
  const all = spreadItemsOf(design, pageIndex);
  if (!all.length) return undefined;
  const side = sideOf(pageIndex);
  const pageAspect = trimAspect(design.sizeId);
  const trimH = print?.trimHeightMm ?? print?.trimMm ?? 0;
  const bleedPct = print ? print.bleedMm / print.trimMm * 100 : 0;
  const bleedPctY = print ? print.bleedMm / trimH * 100 : 0;
  const items: CoverItem[] = [];
  for (const raw of all) {
    const grown = growForBleed(raw, bleedPct, bleedPctY);
    const half = halfItem(grown, side);
    const span = spreadSpan(half, pageAspect);
    if (span.right <= 0 || span.left >= 100) continue;
    if (!print) { items.push(half); continue; }
    // Page percent -> sheet percent: the trim box sits `bleed` in from every sheet edge.
    const kx = print.trimMm / (print.trimMm + 2 * print.bleedMm);
    const ky = trimH / (trimH + 2 * print.bleedMm);
    items.push({ ...half, x: (bleedPct + half.x) * kx, y: (bleedPctY + half.y) * ky, w: half.w * kx, h: half.h * ky, ...(half.size !== undefined ? { size: half.size * kx } : {}) });
  }
  if (!items.length) return undefined;
  return { side, items, ...(print ? { clipFoldPct: print.bleedMm / (print.trimMm + 2 * print.bleedMm) * 100 } : {}) };
}

/* ---------- Moving and sizing ---------- */

/** Keeps a rotated picture inside the pair (0 to 200 across, 0 to 100 down). Pictures may touch the trim: the pair is the page. */
export function clampSpreadFrame<T extends PhotoFrame>(frame: T, aspect = 1): T {
  const rotation = ((frame.rotation + 180) % 360 + 360) % 360 - 180;
  let w = Math.max(MIN_ITEM, Math.min(SPREAD_WIDTH, frame.w)), h = Math.max(MIN_ITEM, Math.min(100, frame.h));
  const first = boundingBox(w, h, rotation, aspect);
  const scale = Math.min(1, SPREAD_WIDTH / first.bw, 100 / first.bh);
  w *= scale; h *= scale;
  const { bw, bh } = boundingBox(w, h, rotation, aspect);
  const cx = Math.min(SPREAD_WIDTH - bw / 2, Math.max(bw / 2, frame.x + frame.w / 2));
  const cy = Math.min(100 - bh / 2, Math.max(bh / 2, frame.y + frame.h / 2));
  return { ...frame, x: cx - w / 2, y: cy - h / 2, w, h, rotation };
}

/** Same rules as the cover items, over the width of the pair. Photos may reach the trim; text and clip art stay in the safe area unless they ask for bleed. */
export function clampSpreadItem(item: CoverItem, aspect = 1): CoverItem {
  if (item.kind === "photo") return clampSpreadFrame(item, aspect);
  const loX = item.bleed ? 0 : 5, hiX = item.bleed ? SPREAD_WIDTH : SPREAD_WIDTH - 5;
  const loY = item.bleed ? 0 : 5, hiY = item.bleed ? 100 : 95;
  const w = Math.min(hiX - loX, Math.max(MIN_ITEM, item.w)), h = Math.min(hiY - loY, Math.max(MIN_ITEM, item.h));
  return { ...item, w, h, x: Math.min(hiX - w, Math.max(loX, item.x)), y: Math.min(hiY - h, Math.max(loY, item.y)) };
}

/** Handle drag for text and clip art: text resizes freely, clip art keeps its shape. */
export function resizeSpreadItem(item: CoverItem, dx: number, dy: number): CoverItem {
  if (item.kind === "text") return clampSpreadItem({ ...item, w: item.w + dx, h: item.h + dy });
  const limit = Math.min((SPREAD_WIDTH - 5 - item.x) / item.w, (95 - item.y) / item.h);
  const scale = Math.max(MIN_ITEM / Math.min(item.w, item.h), Math.min((item.w + dx) / item.w, limit));
  return clampSpreadItem({ ...item, w: item.w * scale, h: item.h * scale });
}

/** Geometry rules the shared item layer uses; the page and cover use its defaults. */
export const spreadGeometry = (aspect = 1) => ({
  clamp: (i: CoverItem) => clampSpreadItem(i, aspect),
  resize: resizeSpreadItem,
  clampFrame: <T extends PhotoFrame>(f: T) => clampSpreadFrame(f, aspect),
  /** Snap to the middle of each page and to the fold. */
  centres: [50, SPREAD_FOLD, 150],
}) as const;
/** The rules for a square page. For another trim use spreadGeometry(trimAspect(sizeId)). */
export const SPREAD_GEOMETRY = spreadGeometry(1);

/* ---------- Changing a spread ---------- */

/** A new picture across the pair, inset a little so its handles are easy to reach. imageId may be null (an empty frame the customer fills next). */
export function newSpreadPhoto(imageId: string | null, extra: Partial<CoverItem> = {}): CoverItem {
  return clampSpreadItem({ id: localUuid(), kind: "photo", x: 8, y: 8, w: 184, h: 84, rotation: 0, imageId, crop: studioCrop(), border: "none", ...extra });
}

/** Changes the spread of the pair that holds `pageId`. Does nothing when the pair is not complete. */
function withSpread(design: StudioDesign, pageId: string, change: (items: CoverItem[]) => CoverItem[]): StudioDesign {
  const index = design.pages.findIndex((p) => p.id === pageId);
  if (index < 0) return design;
  const leftIndex = leftIndexOfPair(pairIndexOf(index));
  const left = design.pages[leftIndex];
  if (!left || !design.pages[leftIndex + 1]) return design;
  const items = change(left.spread?.items ?? []);
  const { spread: _old, ...rest } = left;
  const next: BookPageData = items.length ? { ...rest, spread: { items } } : rest;
  return { ...design, pages: design.pages.map((p, i) => (i === leftIndex ? next : p)) };
}

export function addSpreadItem(design: StudioDesign, pageId: string, item: CoverItem): StudioDesign {
  return withSpread(design, pageId, (items) => [...items, clampSpreadItem(item, trimAspect(design.sizeId))]);
}
export function updateSpreadItem(design: StudioDesign, pageId: string, itemId: string, patch: Partial<CoverItem>): StudioDesign {
  return withSpread(design, pageId, (items) => items.map((i) => (i.id === itemId ? clampSpreadItem({ ...i, ...patch }, trimAspect(design.sizeId)) : i)));
}
export function removeSpreadItem(design: StudioDesign, pageId: string, itemId: string): StudioDesign {
  return withSpread(design, pageId, (items) => items.filter((i) => i.id !== itemId));
}
export function clearSpread(design: StudioDesign, pageId: string): StudioDesign {
  return withSpread(design, pageId, () => []);
}

/** Puts a photo in a spread frame, keeping its place and size and centring the crop. */
export function setSpreadItemPhoto(design: StudioDesign, pageId: string, itemId: string, imageId: string | null): StudioDesign {
  return updateSpreadItem(design, pageId, itemId, { imageId, crop: studioCrop() });
}

/* ---------- Ready layouts ---------- */

export type SpreadLayoutId = "spread-full" | "spread-captions" | "spread-panorama";
export const SPREAD_LAYOUTS: { id: SpreadLayoutId; name: string; hint: string }[] = [
  { id: "spread-full", name: "Full spread photo", hint: "One picture over both pages, edge to edge." },
  { id: "spread-captions", name: "Photo with a caption on each page", hint: "A full spread photo with a words box on each page, on a soft dark band." },
  { id: "spread-panorama", name: "Panorama strip", hint: "A wide strip across the fold with a caption under each half." },
];

const caption = (x: number, patch: Partial<CoverItem>): CoverItem => ({ id: localUuid(), kind: "text", x, y: 82, w: 84, h: 10, rotation: 0, text: "", font: "serif", size: 3.4, colour: "ink", align: "center", ...patch });

/**
 * Puts a ready layout on the pair that holds `pageId`: the spread picture, plus a caption box on each page for the
 * layouts that have them. Pages that have no photo in them take the empty text layout, so nothing hides under the picture;
 * pages that do keep their photos. Old spread pictures are replaced; page text boxes already there stay.
 */
export function applySpreadLayout(design: StudioDesign, pageId: string, layout: SpreadLayoutId, imageId: string | null = null): StudioDesign {
  const index = design.pages.findIndex((p) => p.id === pageId);
  const leftIndex = leftIndexOfPair(pairIndexOf(index));
  const left = design.pages[leftIndex], right = design.pages[leftIndex + 1];
  if (index < 0 || !left || !right) return design;
  const photo = layout === "spread-panorama" ? newSpreadPhoto(imageId, { x: 0, y: 28, w: SPREAD_WIDTH, h: 44 }) : newSpreadPhoto(imageId, { x: 0, y: 0, w: SPREAD_WIDTH, h: 100 });
  const bands = layout === "spread-captions";
  const make = (p: BookPageData, x: number): BookPageData => {
    const empty = !p.slots.some((s) => s.imageId) && !p.slots.some((s) => s.free);
    const items = [...(p.items ?? [])];
    if (bands) items.push(caption(x, { y: 78, h: 14, colour: "ivory", fill: { colour: "ink", opacity: 0.5 } }));
    if (layout === "spread-panorama") items.push(caption(x, { y: 77, h: 12 }));
    return { ...p, ...(empty ? { layoutId: "text" as const, slots: [] } : {}), ...(items.length ? { items } : {}) };
  };
  const { spread: _old, ...leftRest } = left;
  const nextLeft: BookPageData = { ...make(leftRest as BookPageData, 8), spread: { items: [photo] } };
  const nextRight = make(right, 8);
  return { ...design, pages: design.pages.map((p, i) => (i === leftIndex ? nextLeft : i === leftIndex + 1 ? nextRight : p)) };
}

/* ---------- Checking data that came from outside ---------- */

const KINDS = ["text", "photo", "decoration"];
const finite = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

/**
 * Repairs the spreads of a design that came from outside (a template, an import). A spread is dropped when it sits on a right-hand
 * page, when its pair has no right page, or when nothing in it can be drawn; single items that are broken are dropped one by one and
 * the rest are fitted inside the pair. `issues` lists each repair in plain words.
 */
export function normaliseSpreads(pages: BookPageData[]): { pages: BookPageData[]; issues: string[] } {
  const issues: string[] = [];
  const out = pages.map((page, n): BookPageData => {
    if (page.spread === undefined) return page;
    const { spread, ...rest } = page;
    const where = `Page ${n + 1}`;
    if (n % 2 === 1) { issues.push(`${where}: a spread belongs on the left page of a pair, so it was removed.`); return rest as BookPageData; }
    if (!pages[n + 1]) { issues.push(`${where}: a spread needs the page after it, so it was removed.`); return rest as BookPageData; }
    const list = Array.isArray(spread?.items) ? spread.items : [];
    if (!Array.isArray(spread?.items)) issues.push(`${where}: the spread had no items and was removed.`);
    const items: CoverItem[] = [];
    for (const i of list) {
      const ok = !!i && typeof i.id === "string" && KINDS.includes(i.kind) && finite(i.x) && finite(i.y) && finite(i.w) && finite(i.h) && finite(i.rotation) && i.w > 0 && i.h > 0;
      if (!ok) { issues.push(`${where}: a spread item was broken and was removed.`); continue; }
      if (i.kind === "decoration" && i.decoration && !(COVER_DECORATIONS as readonly string[]).includes(i.decoration) && !isNamibiaClipart(i.decoration)) { issues.push(`${where}: spread clip art "${i.decoration}" does not exist and was removed.`); continue; }
      const fitted = clampSpreadItem(i);
      if (Math.abs(fitted.x - i.x) > 0.5 || Math.abs(fitted.w - i.w) > 0.5 || Math.abs(fitted.y - i.y) > 0.5 || Math.abs(fitted.h - i.h) > 0.5) issues.push(`${where}: a spread item reached outside the pair and was fitted inside it.`);
      items.push(fitted);
    }
    return items.length ? { ...rest, spread: { items } } as BookPageData : (rest as BookPageData);
  });
  return { pages: out, issues };
}

/** A spread can be shown only on a left page that has a right page after it. Used by the editor to explain a spread it keeps but does not draw. */
export function hiddenSpreadPages(design: Pick<StudioDesign, "pages">): number[] {
  return design.pages.flatMap((p, i) => (p.spread?.items.length && (i % 2 === 1 || !design.pages[i + 1]) ? [i] : []));
}

/** A copy of a page without its spread (used when a page is duplicated: a copy cannot share the original's pair). */
export function withoutSpread(page: BookPageData): BookPageData {
  const { spread: _s, ...rest } = page;
  return rest as BookPageData;
}

