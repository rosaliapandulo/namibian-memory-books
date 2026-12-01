import { clampPhotoFrame, type StudioDesign } from "./studio";
import { trimAspect } from "./trims";

/** Quick edits for a photo the customer placed freely on a page (a free slot). Layout photos are never touched here. */

const onPage = (design: StudioDesign, pageId: string, change: (slots: StudioDesign["pages"][number]["slots"]) => StudioDesign["pages"][number]["slots"]): StudioDesign =>
  ({ ...design, pages: design.pages.map((p) => (p.id === pageId ? { ...p, slots: change(p.slots) } : p)) });

const isFree = (design: StudioDesign, pageId: string, slot: number) => !!design.pages.find((p) => p.id === pageId)?.slots[slot]?.free;

/** Takes a free photo off the page. The photo stays in the photo library. */
export function removeFreeSlot(design: StudioDesign, pageId: string, slot: number): StudioDesign {
  if (!isFree(design, pageId, slot)) return design;
  return onPage(design, pageId, (slots) => slots.filter((_, i) => i !== slot));
}

/** A copy of a free photo, a little down and to the right and in front. Returns the new slot number. */
export function duplicateFreeSlot(design: StudioDesign, pageId: string, slot: number): { design: StudioDesign; slot: number | null } {
  const source = design.pages.find((p) => p.id === pageId)?.slots[slot];
  if (!source?.free || !source.frame) return { design, slot: null };
  const aspect = trimAspect(design.sizeId);
  const top = Math.max(...(design.pages.find((p) => p.id === pageId)?.slots ?? []).map((s, i) => s.frame?.layer ?? i));
  const frame = clampPhotoFrame({ ...source.frame, x: source.frame.x + 4, y: source.frame.y + 4, layer: top + 1 }, aspect);
  let created = -1;
  const next = onPage(design, pageId, (slots) => { created = slots.length; return [...slots, { ...structuredClone(source), frame }]; });
  return { design: next, slot: created };
}

/** One step in front of (+1) or behind (-1) the other photos on the page. */
export function shiftFreeSlotLayer(design: StudioDesign, pageId: string, slot: number, direction: 1 | -1): StudioDesign {
  const source = design.pages.find((p) => p.id === pageId)?.slots[slot];
  if (!source?.free || !source.frame) return design;
  const layer = Math.max(0, (source.frame.layer ?? slot) + direction);
  return onPage(design, pageId, (slots) => slots.map((s, i) => (i === slot && s.frame ? { ...s, frame: { ...s.frame, layer } } : s)));
}
