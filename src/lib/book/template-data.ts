import { localUuid } from "@/lib/local-uuid";
import type { DesignCategory } from "./design-templates";
import { LAYOUTS, getLayout } from "./layouts";
import { replaceSamplesInOrder } from "./sample-images";
import { normaliseSpreads } from "./spread";
import { isBookKind, isTrimId, trimById } from "./trims";
import { sanitiseBubble } from "./bubble-geometry";
import { sanitisePanel } from "./text-panel";
import { cleanNarration } from "../narration/data";
import { COVER_DECORATIONS, isNamibiaClipart, studioCrop, type CoverItem, type PageNumberSettings, type StudioCover, type StudioDesign, type StudioPalette } from "./studio";
import type { BookPageData, Crop, PageBorder, PhotoFrame, RenderImage, Slot } from "./types";

/** An item with its id removed (ids are made again when a template is loaded). */
type PlainItem = Omit<CoverItem, "id">;
type PlainCover = Omit<StudioCover, "items"> & { items?: PlainItem[] | undefined };
export type TemplateSlot = { imageSlot: string | null; crop: Crop; frame?: PhotoFrame; free?: boolean; hidden?: boolean };
export type TemplatePage = {
  layoutId: BookPageData["layoutId"]; slots: TemplateSlot[]; text: string; textStyle?: BookPageData["textStyle"];
  background?: string; photoBorder?: BookPageData["photoBorder"]; textRect?: BookPageData["textRect"]; border?: PageBorder; items?: PlainItem[];
  /** Items across the fold, stored on the left page of a pair (docs/spread-model.md). */
  spread?: { items: PlainItem[] };
};
export type TemplateImage = { id: string; src: string; w: number; h: number; credit: string };

/**
 * A finished design as plain data: no ids, photos named s1..sN with the URL and credit of each in `images`.
 * Stored beside the design templates and loaded with templateToDesign. Plain JSON-friendly values only.
 */
export type StudioTemplateData = {
  v: 1; id: string; name: string; category: DesignCategory;
  palette: StudioPalette;
  front: PlainCover; back: PlainCover;
  spine?: StudioDesign["spine"];
  binding: StudioDesign["binding"];
  sizeId?: StudioDesign["sizeId"];
  kind?: StudioDesign["kind"];
  pageNumbers?: PageNumberSettings | undefined;
  pages: TemplatePage[];
  images: TemplateImage[];
};

const dropUndefined = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
const plainItems = (items: CoverItem[] | undefined, map: (id: string | null) => string | null): PlainItem[] | undefined =>
  items?.map(({ id: _id, ...rest }) => dropUndefined({ ...rest, ...(rest.imageId !== undefined ? { imageId: map(rest.imageId) } : {}) }));
const plainCover = (c: StudioCover, map: (id: string | null) => string | null): PlainCover => {
  const { items, ...rest } = c;
  return dropUndefined({ ...rest, imageId: map(c.imageId), ...(items?.length ? { items: plainItems(items, map) } : {}) });
};

/** Every image id in reading order, so photos can be named s1, s2, ... by where they first appear. */
function photosInOrder(design: StudioDesign): string[] {
  const seen: string[] = [];
  const see = (id: string | null | undefined) => { if (id && !seen.includes(id)) seen.push(id); };
  for (const c of [design.front, design.back]) { see(c.imageId); for (const i of c.items ?? []) see(i.imageId); }
  for (const p of design.pages) { for (const s of p.slots) see(s.imageId); for (const i of p.items ?? []) see(i.imageId); for (const i of p.spread?.items ?? []) see(i.imageId); }
  return seen;
}

export type TemplateMeta = { id: string; name: string; category: DesignCategory; images: Record<string, RenderImage>; credit: string };

/** Serialise a design (with its photos) into template data. Photo ids become s1..sN; page and item ids are dropped. */
export function designToTemplate(design: StudioDesign, meta: TemplateMeta): StudioTemplateData {
  if (!design.palette) throw new Error("A template needs the design's palette.");
  const ids = photosInOrder(design);
  const names = new Map(ids.map((id, n) => [id, `s${n + 1}`] as const));
  const map = (id: string | null) => (id ? names.get(id) ?? null : null);
  const images = ids.map((id, n) => {
    const image = meta.images[id];
    if (!image) throw new Error(`No picture is given for photo ${id}.`);
    return { id: `s${n + 1}`, src: image.url, w: image.width, h: image.height, credit: meta.credit };
  });
  const pages: TemplatePage[] = design.pages.map((p) => dropUndefined({
    layoutId: p.layoutId,
    slots: p.slots.map((s) => dropUndefined({ imageSlot: map(s.imageId), crop: s.crop, frame: s.frame, free: s.free, hidden: s.hidden })),
    text: p.text, textStyle: p.textStyle, background: p.background, photoBorder: p.photoBorder, textRect: p.textRect, border: p.border,
    items: p.items?.length ? plainItems(p.items, map) : undefined,
    spread: p.spread?.items.length ? { items: plainItems(p.spread.items, map)! } : undefined,
  }) as TemplatePage);
  return dropUndefined({
    v: 1 as const, id: meta.id, name: meta.name, category: meta.category, palette: design.palette,
    front: plainCover(design.front, map), back: plainCover(design.back, map), spine: design.spine,
    binding: design.binding, sizeId: design.sizeId, kind: design.kind, pageNumbers: design.pageNumbers, pages, images,
  });
}

const withIds = (items: PlainItem[] | undefined): CoverItem[] | undefined => items?.map((i) => ({ id: localUuid(), ...i }) as CoverItem);
const coverFrom = (c: PlainCover): StudioCover => {
  const { items, ...rest } = c;
  return { ...rest, ...(items ? { items: withIds(items)! } : {}) } as StudioCover;
};

/** Build a design from template data. New page and item ids every time. With `photos`, the customer's photos take the sample pictures' places in order. */
export function templateToDesign(t: StudioTemplateData, opts: { photos?: string[] } = {}): StudioDesign {
  const pages: BookPageData[] = t.pages.map((p) => {
    const { slots, items, spread, ...rest } = p;
    return { id: localUuid(), ...rest, slots: slots.map((s): Slot => ({ imageId: s.imageSlot, crop: s.crop ?? studioCrop(), ...(s.frame ? { frame: s.frame } : {}), ...(s.free ? { free: true } : {}), ...(s.hidden ? { hidden: true, imageId: null } : {}) })), ...(items ? { items: withIds(items)! } : {}), ...(spread ? { spread: { items: withIds(spread.items)! } } : {}) };
  });
  const design: StudioDesign = dropUndefined({
    version: 1 as const, binding: t.binding, sizeId: t.sizeId, kind: t.kind, front: coverFrom(t.front), back: coverFrom(t.back), spine: t.spine,
    pages, pageNumbers: t.pageNumbers, templateId: t.id, palette: t.palette,
  });
  return opts.photos?.length ? replaceSamplesInOrder(design, opts.photos) : design;
}

/** The sample pictures of a template as the renderer wants them. */
export const templateImages = (t: StudioTemplateData): Record<string, RenderImage> =>
  Object.fromEntries(t.images.map((i) => [i.id, { id: i.id, url: i.src, width: i.w, height: i.h } as RenderImage]));

/**
 * Check a design that came from outside (a template file, an import) and repair what the renderer cannot draw:
 * unknown layouts become "Photo + caption", the photo slots are made to match the layout, unknown clip art is removed.
 * `issues` lists every repair in plain words.
 */
export function normalizeStudio(design: StudioDesign): { design: StudioDesign; issues: string[] } {
  const issues: string[] = [];
  // A children's bubble or colour panel that cannot be drawn is repaired or dropped; the words stay.
  const repairKids = (i: CoverItem, where: string): CoverItem => {
    let item = i;
    if (item.bubble !== undefined) {
      const bubble = sanitiseBubble(item.bubble);
      if (!bubble) { const { bubble: _gone, ...rest } = item; item = rest; issues.push(`${where}: a speech bubble could not be read and was removed (its words were kept).`); }
      else if (JSON.stringify(bubble) !== JSON.stringify(item.bubble)) item = { ...item, bubble };
    }
    if (item.frame?.panel !== undefined) {
      const panel = sanitisePanel(item.frame.panel);
      if (!panel) { const { panel: _gone, ...frame } = item.frame; item = { ...item, frame }; issues.push(`${where}: a text panel colour could not be read and the panel was removed.`); }
      else if (JSON.stringify(panel) !== JSON.stringify(item.frame.panel)) item = { ...item, frame: { ...item.frame, panel } };
    }
    return item;
  };
  const cleanItems = (items: CoverItem[] | undefined, where: string): CoverItem[] | undefined => items?.filter((i) => {
    const ok = i.kind !== "decoration" || !i.decoration || (COVER_DECORATIONS as readonly string[]).includes(i.decoration) || isNamibiaClipart(i.decoration);
    if (!ok) issues.push(`${where}: clip art "${i.decoration}" does not exist and was removed.`);
    return ok;
  }).map((i) => (i.kind === "text" ? repairKids(i, where) : i));
  const spreadsChecked = normaliseSpreads(design.pages);
  issues.push(...spreadsChecked.issues);
  const pages = spreadsChecked.pages.map((p, n): BookPageData => {
    let layoutId = p.layoutId;
    if (!LAYOUTS.some((l) => l.id === layoutId)) { issues.push(`Page ${n + 1}: layout "${layoutId}" does not exist, "Photo + caption" is used.`); layoutId = "full-caption"; }
    const want = getLayout(layoutId).slots.length;
    const fixed = p.slots.filter((s) => !s.free), free = p.slots.filter((s) => s.free);
    let slots = fixed;
    if (fixed.length !== want) {
      issues.push(`Page ${n + 1}: ${fixed.length} photo places for a layout with ${want}.`);
      slots = Array.from({ length: want }, (_, i) => fixed[i] ?? { imageId: null, crop: studioCrop() });
    }
    const items = cleanItems(p.items, `Page ${n + 1}`);
    const { items: _drop, ...rest } = p;
    return { ...rest, layoutId, slots: [...slots, ...free], ...(items ? { items } : {}) };
  });
  const cover = <T extends StudioCover>(c: T, where: string): T => { const items = cleanItems(c.items, where); return items ? { ...c, items } : c; };
  // The page shape and kind: an unknown shape falls back to the 20 cm square every older draft has; a kind the shape cannot carry is dropped.
  const { sizeId, kind, ...rest } = design as StudioDesign & { sizeId?: unknown; kind?: unknown };
  let shape: Pick<StudioDesign, "sizeId" | "kind"> = {};
  if (sizeId !== undefined) {
    if (isTrimId(sizeId)) shape = { sizeId };
    else issues.push(`Book size "${String(sizeId)}" does not exist, so the 20 cm square is used.`);
  }
  if (kind !== undefined) {
    if (isBookKind(kind) && trimById(shape.sizeId).kinds.includes(kind)) shape = { ...shape, kind };
    else issues.push(`Book type "${String(kind)}" does not fit this size, so the default is used.`);
  }
  // Page recordings that point at a page that is gone, or that cannot be read, are dropped (src/lib/narration/data.ts).
  const { narration: _narration, ...withoutNarration } = rest as typeof rest & { narration?: unknown };
  const narrated = cleanNarration(design.narration, pages.map((p) => p.id));
  issues.push(...narrated.issues);
  return { design: { ...withoutNarration, ...shape, ...(narrated.narration ? { narration: narrated.narration } : {}), front: cover(design.front, "Front cover"), back: cover(design.back, "Back cover"), pages }, issues };
}
