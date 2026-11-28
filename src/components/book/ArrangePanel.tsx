import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Hint } from "./Hint";
import { getLayout } from "@/lib/book/layouts";
import { updateStudioSlot, type AutofillStyle, type StudioDesign } from "@/lib/book/studio";
import type { ArrangeMode } from "@/lib/book/auto-arrange";
import type { CreationPhoto } from "@/lib/book/creation-draft";
import type { Crop } from "@/lib/book/types";
import { loadPhotoSizes } from "@/lib/photos/use-photo-sizes";
import { pageMm } from "@/lib/print/geometry";
import { MAX_PAGES } from "@/lib/catalog";

export type ArrangeAsk = { mode: ArrangeMode; photos: number; pages: number; added: number; unplaced: number };
type Phase = { kind: "reading" } | { kind: "ask"; ask: ArrangeAsk } | { kind: "working" } | null;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const bucket = (aspect: number) => Math.round(aspect * 20) / 20;
const CENTRE = (c: Crop) => c.x === 50 && c.y === 50 && c.zoom === 1;

/**
 * The Arrange flow (Autofill and Re-arrange all photos) and the smart-crop helpers, kept out of BookStudio.
 * Heavy code (layout search, smart crop, EXIF) is loaded only when one of these is used.
 */
export function useArrange(p: {
  getDesign: () => StudioDesign; photos: CreationPhoto[]; order: string[]; style: AutofillStyle;
  commit: (d: StudioDesign) => void; say: (text: string) => void;
}) {
  // Async steps below finish after later renders: always use the newest commit (it records Undo from the newest design).
  const latest = useRef(p);
  latest.current = p;
  const [phase, setPhase] = useState<Phase>(null);
  const [fitting, setFitting] = useState(false);
  const sizes = useRef<Record<string, { width: number; height: number }>>({});
  const abort = useRef<AbortController | null>(null);

  /** First step: read photo sizes, plan the arrangement, and show the short summary. Nothing changes yet. */
  const ask = async (mode: ArrangeMode) => {
    setPhase({ kind: "reading" });
    try {
      sizes.current = await loadPhotoSizes(p.photos);
      const { arrangeDesign } = await import("@/lib/book/auto-arrange");
      const r = arrangeDesign(p.getDesign(), p.order, sizes.current, { mode, style: p.style });
      if (!r.placed && !r.unplaced) { setPhase(null); p.say("Every photo is already in your book."); return; }
      setPhase({ kind: "ask", ask: { mode, photos: r.placed, pages: r.pages, added: r.added, unplaced: r.unplaced } });
    } catch {
      setPhase(null); p.say("The photos could not be arranged. Nothing was changed.");
    }
  };

  /** Second step: ask smart crop for the awkward fits, then make the whole change as ONE design (one Undo). */
  const run = async () => {
    if (phase?.kind !== "ask") return;
    const mode = phase.ask.mode;
    setPhase({ kind: "working" });
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    try {
      const [{ arrangeDesign }, smart] = await Promise.all([import("@/lib/book/auto-arrange"), import("@/lib/photos/smart-crop")]);
      const first = arrangeDesign(p.getDesign(), p.order, sizes.current, { mode, style: p.style });
      const found = new Map<string, Crop>();
      for (const req of first.focusRequests) {
        if (controller.signal.aborted) break;
        const key = `${req.photoId}|${bucket(req.aspect)}`;
        const photo = p.photos.find((x) => x.id === req.photoId), size = sizes.current[req.photoId];
        if (found.has(key) || !photo || !size) continue;
        const crop = await smart.suggestCrop({ id: photo.id, file: photo.file, ...size }, req.aspect, { signal: controller.signal });
        if (crop) found.set(key, crop);
      }
      const final = arrangeDesign(p.getDesign(), p.order, sizes.current, { mode, style: p.style, focus: (id, aspect) => found.get(`${id}|${bucket(aspect)}`) });
      latest.current.commit(final.design);
      p.say(`${mode === "rearrange" ? "Re-arranged" : "Arranged"} ${plural(final.placed, "photo")} on ${plural(final.pages, "page")}${final.added ? ` (${final.added} new)` : ""}.${final.unplaced ? ` The book is full at ${MAX_PAGES} pages, so ${plural(final.unplaced, "photo")} could not be placed.` : ""} Press Undo at the top to reverse.`);
    } catch {
      p.say("The photos could not be arranged. Nothing was changed.");
    } finally {
      setPhase(null);
    }
  };

  const cancel = () => { abort.current?.abort(); setPhase(null); };

  /** The best crop for one photo in one page slot, or null. Never changes the frame or the zoom. */
  const bestCrop = async (pageId: string, slotIndex: number, photoId?: string): Promise<Crop | null> => {
    const d = p.getDesign();
    const page = d.pages.find((x) => x.id === pageId);
    const slot = page?.slots[slotIndex];
    const wanted = photoId ?? slot?.imageId;
    const photo = wanted ? p.photos.find((x) => x.id === wanted) : undefined;
    if (!page || !slot || !photo) return null;
    const rect = slot.frame ?? getLayout(page.layoutId).slots[slotIndex];
    if (!rect) return null;
    const mm = pageMm(d);
    const size = (await loadPhotoSizes([photo]))[photo.id];
    if (!size) return null;
    const { suggestCrop } = await import("@/lib/photos/smart-crop");
    return suggestCrop({ id: photo.id, file: photo.file, ...size }, (rect.w * mm.widthMm) / (rect.h * mm.heightMm));
  };

  /** "Fit the best part" button. Returns what happened so the panel can say it in words. */
  const fitBest = async (pageId: string, slotIndex: number): Promise<"done" | "fits"> => {
    setFitting(true);
    try {
      const crop = await bestCrop(pageId, slotIndex);
      if (!crop) return "fits";
      latest.current.commit(updateStudioSlot(p.getDesign(), pageId, slotIndex, { crop }));
      return "done";
    } finally { setFitting(false); }
  };

  /** Runs after a photo is placed: a first-time focal point when the shapes differ a lot. A separate step, so one Undo puts the centre back. */
  const autoFit = async (pageId: string, slotIndex: number, photoId: string) => {
    try {
      const crop = await bestCrop(pageId, slotIndex, photoId);
      if (!crop) return;
      const slot = p.getDesign().pages.find((x) => x.id === pageId)?.slots[slotIndex];
      if (!slot || slot.imageId !== photoId || !CENTRE(slot.crop)) return;
      latest.current.commit(updateStudioSlot(p.getDesign(), pageId, slotIndex, { crop }));
      p.say("Moved the photo so the best part shows. Undo puts it back in the centre.");
    } catch { /* the photo stays centred */ }
  };

  return { phase, ask, run, cancel, fitBest, fitting, autoFit };
}

/** The short plain-language summary that comes first, with Arrange and Cancel. */
export function ArrangeSummary({ phase, onArrange, onCancel }: { phase: NonNullable<ReturnType<typeof useArrange>["phase"]>; onArrange: () => void; onCancel: () => void }) {
  if (phase.kind !== "ask") return <p className="text-sm text-muted-foreground" role="status">{phase.kind === "reading" ? "Looking at your photos..." : "Arranging..."}</p>;
  const a = phase.ask;
  return (
    <div className="space-y-3 rounded-md border border-border p-3" role="group" aria-label="Arrange photos">
      <Hint id="arrange-photos">Arranging picks a layout for each page from how many photos you have and whether they are tall or wide. Your words stay. You can undo it.</Hint>
      <p className="text-sm font-medium">{a.mode === "rearrange" ? "Re-arrange" : "Arrange"} {plural(a.photos, "photo")} onto {plural(a.pages, "page")}? You can undo this.</p>
      {a.added > 0 && <p className="text-xs text-muted-foreground">{plural(a.added, "page")} will be added, two at a time, so spreads stay together.</p>}
      {a.unplaced > 0 && <p className="text-xs text-muted-foreground">The book holds {MAX_PAGES} pages, so {plural(a.unplaced, "photo")} will not fit.</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={onArrange}>Arrange</Button>
        <Button size="sm" variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
