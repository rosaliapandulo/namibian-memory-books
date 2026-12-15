import { localUuid } from "@/lib/local-uuid";
import type { StudioDesign } from "./studio";
import type { StudioLocation, StudioReaderMode } from "./studio-location";
import { StorageFullError, isQuotaError } from "./storage-quota";
import { narrationAudioIds } from "@/lib/narration/data";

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
  /** Browser-only resume position; deliberately not part of the book design or cloud payload. */
  studioLocation?: StudioLocation;
  studioReaderMode?: StudioReaderMode;
  /** Stable id of this book in the browser's list of drafts; assigned by the store on first save. */
  draftId?: string;
  /** Account copy created by "Order"; reused while it is still a draft. */
  cloudProjectId?: string;
};

/** Splits the ordered photos into pages; page i holds layouts[i] photos (default 1). */
export function buildPages(
  order: string[],
  layouts: PageLayout[],
): { layout: PageLayout; photoIds: string[] }[] {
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

const DB = "memory-books",
  STORE = "drafts",
  PHOTOS = "photos",
  AUDIO = "narration",
  KEY = "current",
  SAVED = "saved:",
  PENDING_PHOTO_KEY = "pending-product-photo";

// Draft store v2: the draft record holds only small JSON (design, title, photo ids and names).
// Each original photo Blob is written once into the `photos` store and deleted when removed,
// so autosaving after a keystroke no longer rewrites hundreds of MB of images.
export type StoredDraftRecord = Omit<StoredDraft, "photos"> & {
  photos: { id: string; name: string; file?: Blob }[];
};

/** Splits a draft into the small record and the photo blobs to store separately. */
export function splitDraft(d: StoredDraft): {
  record: StoredDraftRecord;
  blobs: Map<string, Blob>;
} {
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

/** An incomplete restore must never be autosaved back over the original references. */
export function restoreCompleteDraft(
  record: StoredDraftRecord,
  blobs: Map<string, Blob>,
): StoredDraft {
  const draft = joinDraft(record, blobs);
  if (draft.photos.length !== record.photos.length) {
    throw new Error("Could not restore all of this draft's original photos.");
  }
  return draft;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 3);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      if (!db.objectStoreNames.contains(PHOTOS)) db.createObjectStore(PHOTOS);
      // v3: recorded read-aloud narration, one Blob per recording. Older drafts open unchanged.
      if (!db.objectStoreNames.contains(AUDIO)) db.createObjectStore(AUDIO);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function done(tx: IDBTransaction, db: IDBDatabase): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    // Every writer in this file ends here, so a full device is reported the same friendly way everywhere.
    const fail = () => {
      db.close();
      reject(isQuotaError(tx.error) ? new StorageFullError() : tx.error);
    };
    tx.onerror = fail;
    tx.onabort = fail;
  });
}

const req = <T>(r: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

/** Photo ids already in the photos store this session, so unchanged blobs are never rewritten. */
let storedPhotoIds: Set<string> | null = null;

export async function saveLocalDraft(d: StoredDraft): Promise<void> {
  const db = await open();
  const tx = db.transaction([STORE, PHOTOS], "readwrite");
  const photoStore = tx.objectStore(PHOTOS);
  const finished = done(tx, db);
  // Work on a copy: the cache only changes once the transaction has really committed.
  const known = new Set(storedPhotoIds ?? (await req(photoStore.getAllKeys())).map(String));
  const { record, blobs } = splitDraft(d);
  // Photos that other saved drafts still use are kept; the book id stays the same across saves.
  const keep = referencedPhotoIds(await savedRecords(tx.objectStore(STORE)));
  const existing = (await req(tx.objectStore(STORE).get(KEY))) as StoredDraftRecord | undefined;
  const draftId = d.draftId ?? existing?.draftId ?? localUuid();
  for (const [id, blob] of blobs)
    if (!known.has(id)) {
      photoStore.put(blob, id);
      known.add(id);
    }
  for (const id of [...known])
    if (!blobs.has(id) && !keep.has(id)) {
      photoStore.delete(id);
      known.delete(id);
    }
  tx.objectStore(STORE).put({ ...record, draftId }, KEY);
  await finished;
  storedPhotoIds = known;
}

/** Read only the originals for the book being opened, not every book in the browser. */
async function readDraftOriginals(photoStore: IDBObjectStore, record: StoredDraftRecord) {
  const ids = [...new Set(record.photos.filter((p) => !p.file).map((p) => p.id))];
  const originalEntries = await Promise.all(
    ids.map(async (id) => {
      const value = (await req(photoStore.get(id))) as Blob | undefined;
      return [id, value] as const;
    }),
  );
  return new Map(
    originalEntries.filter((pair): pair is readonly [string, Blob] => pair[1] instanceof Blob),
  );
}

export async function loadLocalDraft(): Promise<StoredDraft | undefined> {
  const db = await open();
  const tx = db.transaction([STORE, PHOTOS], "readonly");
  const finished = done(tx, db);
  const record = (await req(tx.objectStore(STORE).get(KEY))) as StoredDraftRecord | undefined;
  const photoStore = tx.objectStore(PHOTOS);
  if (!record) {
    await finished;
    return undefined;
  }
  const [keys, blobs] = await Promise.all([
    req(photoStore.getAllKeys()).then((values) => values.map(String)),
    readDraftOriginals(photoStore, record),
  ]);
  await finished;
  const draft = restoreCompleteDraft(record, blobs);
  storedPhotoIds = new Set(keys);
  // Migration from v1: blobs were inside the record. Re-save once in the split format.
  // Best effort: a full device must not stop an already-readable draft from opening.
  if (record.photos.some((p) => p.file)) await saveLocalDraft(draft).catch(() => {});
  // Recordings no book uses any more (a deleted or replaced page recording) are cleared when the app opens.
  void pruneUnusedAudio().catch(() => {});
  return draft;
}

// ---- Several books in one browser ----
// The book being edited stays at KEY. Other books wait at SAVED + id with the same small record shape;
// every original photo stays in the shared photos store, so switching books never copies images.

export type DraftSummary = {
  id: string;
  title: string;
  savedAt: string;
  pages: number;
  photos: number;
  fromAccount: boolean;
  active: boolean;
};

/** A draft worth keeping: it has a design or at least one photo. */
export const hasDraftContent = (r: StoredDraftRecord | undefined): r is StoredDraftRecord =>
  !!r && (!!r.studio || r.photos.length > 0);

export function summarizeDraft(r: StoredDraftRecord, active: boolean): DraftSummary {
  return {
    id: r.draftId ?? "",
    title: r.studio?.front.title?.trim() || r.title?.trim() || "Untitled book",
    savedAt: r.savedAt,
    pages: r.studio?.pages.length ?? 0,
    photos: r.photos.length,
    fromAccount: !!r.cloudProjectId,
    active,
  };
}

/** Every narration audio id used by these draft records. */
export function referencedAudioIds(records: StoredDraftRecord[]): Set<string> {
  return new Set(records.flatMap((r) => narrationAudioIds(r.studio?.narration)));
}

/** Every photo id used by these draft records. */
export function referencedPhotoIds(records: StoredDraftRecord[]): Set<string> {
  return new Set(records.flatMap((r) => r.photos.map((p) => p.id)));
}

/** A copy of a record under a new name (the cover title and the draft title stay in step). */
export function renamedRecord(r: StoredDraftRecord, title: string): StoredDraftRecord {
  const clean = title.trim().slice(0, 120);
  return {
    ...r,
    title: clean,
    ...(r.studio ? { studio: { ...r.studio, front: { ...r.studio.front, title: clean } } } : {}),
  };
}

async function savedRecords(store: IDBObjectStore): Promise<StoredDraftRecord[]> {
  return (await req(store.getAll(IDBKeyRange.bound(SAVED, SAVED + "￿")))) as StoredDraftRecord[];
}

/** The book being edited first, then the saved ones, newest first. */
export async function listDrafts(): Promise<DraftSummary[]> {
  const db = await open();
  const tx = db.transaction([STORE], "readonly");
  const finished = done(tx, db);
  const store = tx.objectStore(STORE);
  const current = (await req(store.get(KEY))) as StoredDraftRecord | undefined;
  const saved = await savedRecords(store);
  await finished;
  const list = saved
    .map((r) => summarizeDraft(r, false))
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  return hasDraftContent(current) ? [summarizeDraft(current, true), ...list] : list;
}

/**
 * Puts the book being edited away in the list (if it has content) and clears the editing slot.
 * A book that is the account copy being reopened is not kept twice.
 */
export async function startNewDraft(replacingCloudProjectId?: string): Promise<void> {
  const db = await open();
  const tx = db.transaction([STORE], "readwrite");
  const finished = done(tx, db);
  const store = tx.objectStore(STORE);
  const current = (await req(store.get(KEY))) as StoredDraftRecord | undefined;
  if (
    hasDraftContent(current) &&
    !(replacingCloudProjectId && current.cloudProjectId === replacingCloudProjectId)
  ) {
    const currentId = current.draftId ?? localUuid();
    store.put({ ...current, draftId: currentId }, SAVED + currentId);
  }
  store.delete(KEY);
  await finished;
}

/** Swaps a saved book into the editing slot; the book that was being edited takes its place in the list. */
export async function openSavedDraft(id: string): Promise<StoredDraft | undefined> {
  const db = await open();
  const tx = db.transaction([STORE, PHOTOS], "readwrite");
  const finished = done(tx, db);
  const store = tx.objectStore(STORE);
  const target = (await req(store.get(SAVED + id))) as StoredDraftRecord | undefined;
  if (!target) {
    await finished;
    return undefined;
  }
  const photoStore = tx.objectStore(PHOTOS);
  const [keys, blobs] = await Promise.all([
    req(photoStore.getAllKeys()).then((values) => values.map(String)),
    readDraftOriginals(photoStore, target),
  ]);
  // Check every required original before changing either record.
  let draft: StoredDraft;
  try {
    draft = restoreCompleteDraft(target, blobs);
  } catch (error) {
    await finished;
    throw error;
  }
  const current = (await req(store.get(KEY))) as StoredDraftRecord | undefined;
  if (hasDraftContent(current)) {
    const currentId = current.draftId ?? localUuid();
    store.put({ ...current, draftId: currentId }, SAVED + currentId);
  }
  store.delete(SAVED + id);
  store.put({ ...target, draftId: id }, KEY);
  await finished;
  storedPhotoIds = new Set(keys);
  return { ...draft, draftId: id };
}

/** Removes a saved book, and the photos nothing else uses. */
export async function deleteSavedDraft(id: string): Promise<void> {
  const db = await open();
  const tx = db.transaction([STORE, PHOTOS, AUDIO], "readwrite");
  const finished = done(tx, db);
  const store = tx.objectStore(STORE);
  store.delete(SAVED + id);
  const current = (await req(store.get(KEY))) as StoredDraftRecord | undefined;
  const keep = referencedPhotoIds([
    ...(current ? [current] : []),
    ...(await savedRecords(store)).filter((r) => r.draftId !== id),
  ]);
  const photoStore = tx.objectStore(PHOTOS);
  const keys = (await req(photoStore.getAllKeys())).map(String);
  for (const k of keys) if (!keep.has(k)) photoStore.delete(k);
  // The narration of the removed book goes with it, unless another book still uses the same recording.
  const keepAudio = referencedAudioIds([
    ...(current ? [current] : []),
    ...(await savedRecords(store)).filter((r) => r.draftId !== id),
  ]);
  const audioStore = tx.objectStore(AUDIO);
  for (const k of (await req(audioStore.getAllKeys())).map(String))
    if (!keepAudio.has(k)) audioStore.delete(k);
  await finished;
  storedPhotoIds = new Set(keys.filter((k) => keep.has(k)));
}

// ---- Read-aloud narration audio (B3) ----
// One Blob per page recording, written once when it is recorded and never rewritten by autosave.
// The design only holds the id (StudioDesign.narration). The audio never leaves this browser.

/** Stores a recording. A full device gives the usual StorageFullError. */
export async function saveNarrationAudio(audioId: string, blob: Blob): Promise<void> {
  const db = await open();
  const tx = db.transaction([AUDIO], "readwrite");
  const finished = done(tx, db);
  tx.objectStore(AUDIO).put(blob, audioId);
  await finished;
}

export async function loadNarrationAudio(audioId: string): Promise<Blob | undefined> {
  const db = await open();
  const tx = db.transaction([AUDIO], "readonly");
  const finished = done(tx, db);
  const blob = (await req(tx.objectStore(AUDIO).get(audioId))) as Blob | undefined;
  await finished;
  return blob;
}

/** Ids of every stored recording (used by tests and clean-up). */
export async function listNarrationAudioIds(): Promise<string[]> {
  const db = await open();
  const tx = db.transaction([AUDIO], "readonly");
  const finished = done(tx, db);
  const keys = (await req(tx.objectStore(AUDIO).getAllKeys())).map(String);
  await finished;
  return keys;
}

/** Removes recordings that no saved book refers to. */
export async function pruneUnusedAudio(): Promise<number> {
  const db = await open();
  const tx = db.transaction([STORE, AUDIO], "readwrite");
  const finished = done(tx, db);
  const store = tx.objectStore(STORE);
  const current = (await req(store.get(KEY))) as StoredDraftRecord | undefined;
  const keep = referencedAudioIds([...(current ? [current] : []), ...(await savedRecords(store))]);
  const audioStore = tx.objectStore(AUDIO);
  let removed = 0;
  for (const k of (await req(audioStore.getAllKeys())).map(String))
    if (!keep.has(k)) {
      audioStore.delete(k);
      removed++;
    }
  await finished;
  return removed;
}

export async function renameSavedDraft(id: string, title: string): Promise<void> {
  const db = await open();
  const tx = db.transaction([STORE], "readwrite");
  const finished = done(tx, db);
  const store = tx.objectStore(STORE);
  const record = (await req(store.get(SAVED + id))) as StoredDraftRecord | undefined;
  if (record && title.trim()) store.put(renamedRecord(record, title), SAVED + id);
  await finished;
}

/**
 * Temporarily stores a cover photograph uploaded on the product page before /create opens.
 * Lives in the "drafts" store under a dedicated key so photo-store pruning never deletes it.
 */
export async function savePendingProductPhoto(file: File): Promise<void> {
  if (file.type && !file.type.startsWith("image/")) {
    throw new Error("Please choose an image file.");
  }
  if (typeof indexedDB === "undefined") return;
  const db = await open();
  const tx = db.transaction([STORE], "readwrite");
  const finished = done(tx, db);
  tx.objectStore(STORE).put(file, PENDING_PHOTO_KEY);
  await finished;
}

export async function loadPendingProductPhoto(): Promise<Blob | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const db = await open();
    const tx = db.transaction([STORE], "readonly");
    const finished = done(tx, db);
    const value = (await req(tx.objectStore(STORE).get(PENDING_PHOTO_KEY))) as unknown;
    await finished;
    return value instanceof Blob ? value : null;
  } catch {
    return null;
  }
}

export async function clearPendingProductPhoto(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    const db = await open();
    const tx = db.transaction([STORE], "readwrite");
    const finished = done(tx, db);
    tx.objectStore(STORE).delete(PENDING_PHOTO_KEY);
    await finished;
  } catch {
    /* ignore missing IndexedDB or cleanup errors */
  }
}

export async function consumePendingProductPhoto(): Promise<Blob | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const db = await open();
    const tx = db.transaction([STORE], "readwrite");
    const finished = done(tx, db);
    const store = tx.objectStore(STORE);
    const value = (await req(store.get(PENDING_PHOTO_KEY))) as unknown;
    if (value !== undefined) store.delete(PENDING_PHOTO_KEY);
    await finished;
    return value instanceof Blob ? value : null;
  } catch {
    return null;
  }
}
