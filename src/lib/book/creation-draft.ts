export type CreationPhoto = { id: string; name: string; url: string; file: File };
export type CreationDraft = { title: string; photos: CreationPhoto[] };

export function prepareCreationDraft(title: string, photos: CreationPhoto[]):
  | { ok: true; draft: CreationDraft }
  | { ok: false; field: "title" | "photos" } {
  if (!title.trim()) return { ok: false, field: "title" };
  if (photos.length === 0) return { ok: false, field: "photos" };
  return { ok: true, draft: { title: title.trim(), photos: [...photos] } };
}