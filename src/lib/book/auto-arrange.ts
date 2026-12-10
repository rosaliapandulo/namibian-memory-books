/**
 * Arrange (roadmap A3): the Autofill that picks layouts. Pure and deterministic; one new design out, so the editor can make it one Undo step.
 *
 * - "fill": unused photos only. Pages that already hold a photo get their empty spots filled. Pages with no photo at all are
 *   given a layout that suits the next photos (the page's words, clip art and colours stay). Photos that still do not fit go on
 *   new pages, added two at a time so spreads stay aligned, never past MAX_PAGES.
 * - "rearrange": lifts every photo off the interior pages and lays them all out again in photo order. The cover photo stays.
 *
 * Photos keep the order the owner gave. Layout choice and page grouping come from auto-layout.ts.
 */
import { getLayout } from "./layouts";
import { isSampleImageId } from "./sample-images";
import { newStudioPage, studioUsedImageIds, type AutofillStyle, type StudioDesign } from "./studio";
import { autoLayout, bestPageFor, type AutoOptions, type AutoPage, type AutoPhoto } from "./auto-layout";
import { needsSmartCrop } from "@/lib/photos/smart-crop";
import { pageMm } from "@/lib/print/geometry";
import { bookLimits } from "./trims";
import type { BookPageData, Crop, Rect, Slot } from "./types";

export type ArrangeMode = "fill" | "rearrange";
/** A photo that sits in a frame whose shape differs a lot from its own: worth asking smart crop about. */
export type FocusRequest = { photoId: string; aspect: number };
export type ArrangeResult = {
  design: StudioDesign;
  /** Photos put on interior pages or the cover. */
  placed: number;
  /** Pages that now hold photos laid out by this run (changed or added). */
  pages: number;
  added: number;
  /** Photos left over because the book is full. */
  unplaced: number;
  /** Photos that went on the cover. */
  onCover: number;
  focusRequests: FocusRequest[];
};

/** Used when a photo's size is not known yet: a typical camera shot, large enough never to trigger a resolution warning. */
const UNKNOWN: { width: number; height: number } = { width: 3000, height: 2000 };
const open = (id: string | null) => !id || isSampleImageId(id);
const centred = (): Crop => ({ x: 50, y: 50, zoom: 1 });

export function arrangeDesign(
  design: StudioDesign,
  order: string[],
  sizes: Record<string, { width: number; height: number }>,
  opts: { mode?: ArrangeMode; style?: AutofillStyle; focus?: AutoOptions["focus"] } = {},
): ArrangeResult {
  const base = structuredClone(design);
  const page = pageMm(base);
  const photoOf = (id: string): AutoPhoto => ({ id, ...(sizes[id] ?? UNKNOWN) });
  const auto: AutoOptions = { style: opts.style ?? "mixed", page, ...(opts.focus ? { focus: opts.focus } : {}) };
  const focusRequests: FocusRequest[] = [];
  const ask = (photoId: string, aspect: number) => {
    const p = photoOf(photoId);
    if (needsSmartCrop(p.width / p.height, aspect)) focusRequests.push({ photoId, aspect });
  };

  if (opts.mode === "rearrange") {
    for (const p of base.pages) p.slots = p.slots.filter((s) => !s.free).map((s) => ({ ...s, imageId: null, crop: centred() }));
  }
  const used = studioUsedImageIds(base);
  const queue = order.filter((id) => !used.has(id));
  const start = queue.length;
  let onCover = 0;
  if (open(base.front.imageId) && queue.length) { base.front.imageId = queue.shift() ?? null; onCover = 1; }

  let plan: AutoPage[] = autoLayout(queue.map(photoOf), auto);
  const replan = () => { plan = autoLayout(queue.map(photoOf), auto); };
  const touched = new Set<string>();
  const toSlot = (s: AutoPage["slots"][number]): Slot => ({ imageId: s.photoId, crop: s.crop, ...(s.frame ? { frame: s.frame } : {}) });

  for (const pg of base.pages) {
    if (!queue.length) break;
    const hasFree = pg.slots.some((s) => s.free);
    const hasPhoto = pg.slots.some((s) => !open(s.imageId));
    if (hasPhoto || hasFree || pg.slots.some((s) => s.hidden)) {
      // A page the customer already worked on: only its empty spots are filled, in order.
      const layout = getLayout(pg.layoutId);
      let took = 0;
      pg.slots.forEach((slot, i) => {
        if (!slot.hidden && !slot.free && open(slot.imageId) && queue.length) {
          slot.imageId = queue.shift() ?? null; slot.crop = centred(); took++;
          const rect: Rect | undefined = slot.frame ?? layout.slots[i];
          if (rect && slot.imageId) ask(slot.imageId, (rect.w * page.widthMm) / (rect.h * page.heightMm));
        }
      });
      if (took) { touched.add(pg.id); replan(); }
      continue;
    }
    const planned = plan[0];
    if (!planned) break;
    let chosen: AutoPage = planned;
    if (pg.text.trim()) {
      // Keep the customer's words visible: choose a layout that has a caption area for the same photos.
      const group = queue.slice(0, planned.slots.length).map(photoOf);
      chosen = bestPageFor(group, { ...auto, requireText: true }) ?? planned;
    }
    plan.shift();
    queue.splice(0, chosen.slots.length);
    pg.layoutId = chosen.layoutId;
    pg.slots = chosen.slots.map(toSlot);
    touched.add(pg.id);
    for (const s of chosen.slots) ask(s.photoId, s.aspect);
  }

  // Photos that did not fit on existing pages: new pages, added two at a time.
  let added = 0;
  const MAX_PAGES = bookLimits(base).max;
  const room = Math.max(0, MAX_PAGES - base.pages.length);
  const addable = plan.slice(0, room);
  for (const p of addable) {
    const np: BookPageData = { ...newStudioPage(p.layoutId, []), slots: p.slots.map(toSlot) };
    base.pages.push(np);
    touched.add(np.id);
    added++;
    queue.splice(0, p.slots.length);
    for (const s of p.slots) ask(s.photoId, s.aspect);
  }
  if (added && base.pages.length % 2 === 1 && base.pages.length < MAX_PAGES) {
    base.pages.push(newStudioPage("full-caption", []));
    added++;
  }
  // Anything still in the queue was dropped (the book is full). Photos that went on pages are gone from the queue.
  const unplaced = queue.length;
  return { design: base, placed: start - unplaced, pages: touched.size, added, unplaced, onCover, focusRequests };
}
