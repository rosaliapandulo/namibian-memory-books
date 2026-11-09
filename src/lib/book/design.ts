import { getLayout } from "./layouts";
import { getTemplate } from "./templates";
import type { BookDesign, BookPageData, Crop, LayoutId, Slot } from "./types";

export const DEFAULT_CROP: Crop = { zoom: 1, x: 50, y: 50 };

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function emptySlots(layoutId: LayoutId): Slot[] {
  return getLayout(layoutId).slots.map(() => ({ imageId: null, crop: { ...DEFAULT_CROP } }));
}

export function makePage(layoutId: LayoutId, text = ""): BookPageData {
  return { id: uid(), layoutId, slots: emptySlots(layoutId), text };
}

export function createDesign(templateId: string, pageCount: number): BookDesign {
  const template = getTemplate(templateId);
  const pages: BookPageData[] = [];
  for (let i = 0; i < pageCount; i++) {
    if (i === 0 && template.openingText) {
      pages.push(makePage("text", template.openingText));
      continue;
    }
    const seq = template.layoutSequence;
    pages.push(makePage(seq[i % seq.length] ?? "full"));
  }
  return {
    version: 1,
    cover: {
      title: template.coverTitle,
      subtitle: template.coverSubtitle,
      imageId: null,
      crop: { ...DEFAULT_CROP },
    },
    pages,
  };
}

/** Accepts unknown jsonb and returns a valid design (tolerates older/partial data). */
export function normalizeDesign(raw: unknown, templateId: string, pageCount: number): BookDesign {
  const d = raw as Partial<BookDesign> | null;
  if (!d || d.version !== 1 || !Array.isArray(d.pages) || !d.cover) {
    return createDesign(templateId, pageCount);
  }
  return resizeDesign(d as BookDesign, pageCount, templateId);
}

/** Changes the number of pages, keeping existing pages in order. */
export function resizeDesign(design: BookDesign, pageCount: number, templateId: string): BookDesign {
  if (design.pages.length === pageCount) return design;
  if (design.pages.length > pageCount) {
    return { ...design, pages: design.pages.slice(0, pageCount) };
  }
  const seq = getTemplate(templateId).layoutSequence;
  const extra: BookPageData[] = [];
  for (let i = design.pages.length; i < pageCount; i++) extra.push(makePage(seq[i % seq.length] ?? "full"));
  return { ...design, pages: [...design.pages, ...extra] };
}

/** Switch a page's layout, carrying images over in order. */
export function applyLayout(page: BookPageData, layoutId: LayoutId): BookPageData {
  const carried = page.slots.filter((s) => s.imageId);
  const slots = emptySlots(layoutId).map((slot, i) => carried[i] ?? slot);
  return { ...page, layoutId, slots };
}

export function movePage(pages: BookPageData[], from: number, to: number): BookPageData[] {
  if (from < 0 || from >= pages.length || to < 0 || to >= pages.length || from === to) return pages;
  const next = [...pages];
  const [p] = next.splice(from, 1);
  if (!p) return pages;
  next.splice(to, 0, p);
  return next;
}

/** Fill every empty slot (cover first) with unused images, in upload order. */
export function autofill(design: BookDesign, imageIds: string[]): BookDesign {
  const used = new Set(usedImageIds(design));
  const queue = imageIds.filter((id) => !used.has(id));
  const next = structuredClone(design);
  if (!next.cover.imageId && queue.length) next.cover.imageId = queue.shift() ?? null;
  for (const page of next.pages) {
    for (const slot of page.slots) {
      if (!slot.imageId && queue.length) slot.imageId = queue.shift() ?? null;
    }
  }
  return next;
}

export function usedImageIds(design: BookDesign): string[] {
  const ids: string[] = [];
  if (design.cover.imageId) ids.push(design.cover.imageId);
  for (const p of design.pages) for (const s of p.slots) if (s.imageId) ids.push(s.imageId);
  return ids;
}

export function removeImageEverywhere(design: BookDesign, imageId: string): BookDesign {
  const next = structuredClone(design);
  if (next.cover.imageId === imageId) next.cover.imageId = null;
  for (const p of next.pages)
    for (const s of p.slots) if (s.imageId === imageId) s.imageId = null;
  return next;
}

export function designProgress(design: BookDesign) {
  let total = design.cover.imageId !== undefined ? 1 : 0;
  let filled = design.cover.imageId ? 1 : 0;
  for (const p of design.pages) {
    for (const s of p.slots) {
      total++;
      if (s.imageId) filled++;
    }
  }
  return { filled, total, emptySlots: total - filled };
}
