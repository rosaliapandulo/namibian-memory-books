import { buildPages, type StoredDraft } from "./local-draft";
import { getLayout } from "./layouts";
import type { BookPageData, CaptionStyle, Crop, LayoutId } from "./types";

/** Fallback when a page has no caption styling yet (older drafts). */
export const defaultCaptionStyle = (): CaptionStyle => ({ font: "serif", size: "medium", colour: "ink", align: "center" });

export const STUDIO_COLOURS = ["ivory", "terracotta", "sage", "ink", "rose"] as const;
export type StudioColour = (typeof STUDIO_COLOURS)[number];
/** Colours from a chosen design template; covers use them when colour/textColour is "template". */
export type StudioPalette = { paper: string; ink: string; accent: string; cover: string; coverText: string; italic: boolean };
export const STUDIO_COVER_STYLES = [
  { id: "editorial", name: "Editorial" }, { id: "photo", name: "Photographic" },
  { id: "minimal", name: "Minimal" }, { id: "linen", name: "Linen look" },
  { id: "travel", name: "Travel & Adventure" }, { id: "family", name: "Family Memories" },
  { id: "wedding", name: "Wedding & Anniversary" }, { id: "namibia", name: "Namibia & Africa" },
  { id: "graduation", name: "Graduation & Milestones" },
] as const;
export type StudioCoverStyle = (typeof STUDIO_COVER_STYLES)[number]["id"];
export type StudioCover = {
  style: StudioCoverStyle;
  colour: StudioColour | "template";
  textColour: "light" | "dark" | "template";
  font: "serif" | "sans";
  placement: "top" | "center" | "bottom";
  title: string;
  subtitle: string;
  date: string;
  dedication: string;
  imageId: string | null;
  crop?: Crop;
};
/** Cover-only selection: never changes customer content, colour, or interior typography. */
export function selectStudioCoverStyle(cover: StudioCover, style: StudioCoverStyle): StudioCover {
  return { ...cover, style, placement: style === "minimal" ? "center" : "bottom" };
}
export type StudioDesign = {
  version: 1;
  binding: "hardcover" | "softcover";
  front: StudioCover;
  back: StudioCover;
  pages: BookPageData[];
  templateId?: string;
  occasionId?: string;
  palette?: StudioPalette;
};
export const studioCrop = (): Crop => ({ x: 50, y: 50, zoom: 1 });
export const newStudioPage = (layoutId: LayoutId = "full-caption", imageIds: string[] = []): BookPageData => ({
  id: crypto.randomUUID(), layoutId, text: "",
  slots: Array.from({ length: getLayout(layoutId).slots.length }, (_, i) => ({ imageId: imageIds[i] ?? null, crop: studioCrop() })),
});
const defaultCover = (title: string, imageId: string | null): StudioCover => ({
  style: "editorial", colour: "ivory", textColour: "dark", font: "serif", placement: "bottom",
  title, subtitle: "", date: "", dedication: "", imageId,
});

/** Old 1/2/3-photo drafts keep their exact photo grouping and title. */
export function migrateStudio(draft: Pick<StoredDraft, "title" | "order" | "layouts" | "studio">): StudioDesign {
  if (draft.studio) return draft.studio;
  const legacy: Record<number, LayoutId> = { 1: "full-caption", 2: "two-columns", 3: "feature-left" };
  return {
    version: 1, binding: "hardcover",
    front: defaultCover(draft.title, draft.order[0] ?? null),
    back: { ...defaultCover("", null), style: "minimal" },
    pages: buildPages(draft.order, draft.layouts).map((p) => newStudioPage(legacy[p.layout] ?? "full-caption", p.photoIds)),
  };
}

/** Reducing capacity creates overflow pages instead of discarding photographs. */
export function changeStudioLayout(design: StudioDesign, pageId: string, layoutId: LayoutId): StudioDesign {
  const index = design.pages.findIndex((p) => p.id === pageId);
  const page = design.pages[index];
  if (!page) return design;
  const capacity = getLayout(layoutId).slots.length;
  const used = page.slots.filter((s) => s.imageId);
  const nextPage = { ...page, layoutId, slots: Array.from({ length: capacity }, (_, i) => used[i] ?? { imageId: null, crop: studioCrop() }) };
  const overflow = used.slice(capacity).map((s) => ({ ...newStudioPage("full-caption"), slots: [s] }));
  const pages = [...design.pages];
  pages.splice(index, 1, nextPage, ...overflow);
  return { ...design, pages };
}

/** Move a photo to a slot; swap with its previous slot when occupied. Covers may reuse photos. */
export function placeStudioPhoto(design: StudioDesign, photoId: string, pageId: string, slotIndex: number): StudioDesign {
  const destination = design.pages.find((p) => p.id === pageId)?.slots[slotIndex];
  if (!destination || destination.imageId === photoId) return design;
  let swapped = false;
  return { ...design, pages: design.pages.map((p) => ({ ...p, slots: p.slots.map((s, i) => {
    if (p.id === pageId && i === slotIndex) return { imageId: photoId, crop: studioCrop() };
    if (s.imageId === photoId) {
      const replacement = swapped ? null : destination.imageId;
      swapped = true;
      return { imageId: replacement, crop: studioCrop() };
    }
    return s;
  }) })) };
}

export function removeStudioPhoto(design: StudioDesign, photoId: string): StudioDesign {
  return { ...design,
    front: { ...design.front, imageId: design.front.imageId === photoId ? null : design.front.imageId },
    back: { ...design.back, imageId: design.back.imageId === photoId ? null : design.back.imageId },
    pages: design.pages.map((p) => ({ ...p, slots: p.slots.map((s) => s.imageId === photoId ? { ...s, imageId: null } : s) })),
  };
}