import type { StudioDesign } from "./studio";

// Browser-only draft storage (IndexedDB). Nothing here is uploaded to the cloud.
export type PageLayout = 1 | 2 | 3;
export type StoredPhoto = { id: string; name: string; file: Blob };
export type StoredDraft = {
  title: string;
  photos: StoredPhoto[];
  order: string[];
  layouts: PageLayout[];
  step: "photos" | "designs" | "editor";
  savedAt: string;
  studio?: StudioDesign;
  /** Account copy created by "Order"; reused while it is still a draft. */
  cloudProjectId?: string;
};

/** Splits the ordered photos into pages; page i holds layouts[i] photos (default 1). */
export function buildPages(order: string[], layouts: PageLayout[]): { layout: PageLayout; photoIds: string[] }[] {
  const pages: { layout: PageLayout; photoIds: string[] }[] = [];
  let i = 0;
  while (i < order.length) {
    const layout = layouts[pages.length] ?? 1;
    pages.push({ layout, photoIds: order.slice(i, i + layout) });
    i += layout;
  }
  return pages;
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item as T);
  return next;
}

const DB = "memory-books", STORE = "drafts", PHOTOS = "photos", KEY = "current";

// Draft store v2: the draft record holds only small JSON (design, title, photo ids and names).
// Each original photo Blob is written once into the `photos` store and deleted when removed,
// so autosaving after a keystroke no longer rewrites hundreds of MB of images.
export type StoredDraftRecord = Omit<StoredDraft, "photos"> & { photos: { id: string; name: string; file?: Blob }[] };

/** Splits a draft into the small record and the photo blobs to store separately. */
export function splitDraft(d: StoredDraft): { record: StoredDraftRecord; blobs: Map<string, Blob> } {
  return {
    record: { ...d, photos: d.photos.map((p) => ({ id: p.id, name: p.name })) },
    blobs: new Map(d.photos.map((p) => [p.id, p.file])),
  };
}

/** Joins a stored record with its blobs; photos whose blob is missing are dropped. */
export function joinDraft(record: StoredDraftRecord, blobs: Map<string, Blob>): StoredDraft {
  const photos: StoredPhoto[] = [];
  for (const p of record.photos) {
    const file = p.file ?? blobs.get(p.id);
    if (file) photos.push({ id: p.id, name: p.name, file });
  }
  return { ...record, photos, order: record.order.filter((id) => photos.some((p) => p.id === id)) };
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      if (!db.objectStoreNames.contains(PHOTOS)) db.createObjectStore(PHOTOS);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function done(tx: IDBTransaction, db: IDBDatabase): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

const req = <T>(r: IDBRequest<T>) => new Promise<T>((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });

/** Photo ids already in the photos store this session, so unchanged blobs are never rewritten. */
let storedPhotoIds: Set<string> | null = null;

export async function saveLocalDraft(d: StoredDraft): Promise<void> {
  const db = await open();
  const tx = db.transaction([STORE, PHOTOS], "readwrite");
  const photoStore = tx.objectStore(PHOTOS);
  const finished = done(tx, db);
  const known = storedPhotoIds ?? new Set((await req(photoStore.getAllKeys())).map(String));
  const { record, blobs } = splitDraft(d);
  for (const [id, blob] of blobs) if (!known.has(id)) { photoStore.put(blob, id); known.add(id); }
  for (const id of [...known]) if (!blobs.has(id)) { photoStore.delete(id); known.delete(id); }
  tx.objectStore(STORE).put(record, KEY);
  storedPhotoIds = known;
  await finished;
}

export async function loadLocalDraft(): Promise<StoredDraft | undefined> {
  const db = await open();
  const tx = db.transaction([STORE, PHOTOS], "readonly");
  const finished = done(tx, db);
  const record = (await req(tx.objectStore(STORE).get(KEY))) as StoredDraftRecord | undefined;
  const photoStore = tx.objectStore(PHOTOS);
  const keys = (await req(photoStore.getAllKeys())).map(String);
  const values = (await req(photoStore.getAll())) as Blob[];
  await finished;
  if (!record) return undefined;
  const blobs = new Map(keys.map((k, i) => [k, values[i]!]));
  const draft = joinDraft(record, blobs);
  storedPhotoIds = new Set(keys);
  // Migration from v1: blobs were inside the record. Re-save once in the split format.
  if (record.photos.some((p) => p.file)) await saveLocalDraft(draft);
  return draft;
}
