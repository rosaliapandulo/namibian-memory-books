import type { CoverItem, StudioDesign } from "./studio";
import type { RenderImage } from "./types";

/**
 * Sample pictures are ids s1, s2, ... that a template points at by URL. They are never customer photos:
 * autofill treats them as empty spots, and saving, cloud upload and print ignore them (see stripSampleImages).
 */
export const isSampleImageId = (id: string | null | undefined): id is string => typeof id === "string" && /^s\d{1,3}$/.test(id);

/** Every sample id in the order a reader meets it: front cover, cover items, back cover, then each page's slots and items. */
function sampleIdsInOrder(design: StudioDesign): string[] {
  const seen: string[] = [];
  const see = (id: string | null | undefined) => { if (isSampleImageId(id) && !seen.includes(id)) seen.push(id); };
  for (const c of [design.front, design.back]) { see(c.imageId); for (const i of c.items ?? []) see(i.imageId); }
  for (const p of design.pages) { for (const s of p.slots) see(s.imageId); for (const i of p.items ?? []) see(i.imageId); for (const i of p.spread?.items ?? []) see(i.imageId); }
  return seen;
}

/** Applies `map(id)` to every image id in the design and returns a new design (nothing is mutated). */
function mapImageIds(design: StudioDesign, map: (id: string | null) => string | null): StudioDesign {
  const item = (i: CoverItem): CoverItem => i.imageId === undefined ? i : { ...i, imageId: map(i.imageId) };
  const cover = <T extends { imageId: string | null; items?: CoverItem[] | undefined }>(c: T): T => ({ ...c, imageId: map(c.imageId), ...(c.items ? { items: c.items.map(item) } : {}) });
  return {
    ...design, front: cover(design.front), back: cover(design.back),
    pages: design.pages.map((p) => ({ ...p, slots: p.slots.map((s) => ({ ...s, imageId: map(s.imageId) })), ...(p.items ? { items: p.items.map(item) } : {}), ...(p.spread ? { spread: { items: p.spread.items.map(item) } } : {}) })),
  };
}

/** Swaps one sample picture for one of the customer's photos everywhere it appears. Anything that is not a sample id is left alone. */
export function replaceStudioPhoto(design: StudioDesign, sampleId: string, realId: string): StudioDesign {
  if (!isSampleImageId(sampleId) || isSampleImageId(realId)) return design;
  return mapImageIds(design, (id) => id === sampleId ? realId : id);
}

/** Customer photos take the sample pictures' places one by one, in the order the sample pictures appear. Extra samples stay as they are. */
export function replaceSamplesInOrder(design: StudioDesign, photoIds: string[]): StudioDesign {
  const real = photoIds.filter((id) => !isSampleImageId(id));
  const map = new Map(sampleIdsInOrder(design).slice(0, real.length).map((id, n) => [id, real[n]!] as const));
  return mapImageIds(design, (id) => (id && map.get(id)) || id);
}

/** The design with every sample picture taken out, for saving to the cloud, ordering and print. */
export function stripSampleImages(design: StudioDesign): StudioDesign {
  return mapImageIds(design, (id) => isSampleImageId(id) ? null : id);
}

/** Sample pictures a design needs to be drawn: found through its template, or empty when it has none. */
export type SampleImageCatalogue = (templateId: string | undefined) => Record<string, RenderImage>;
export function resolveSampleImages(design: StudioDesign, catalogue: SampleImageCatalogue): Record<string, RenderImage> {
  const all = catalogue(design.templateId);
  return Object.fromEntries(sampleIdsInOrder(design).flatMap((id) => all[id] ? [[id, all[id]] as const] : []));
}
