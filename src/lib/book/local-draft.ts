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

const DB = "memory-books", STORE = "drafts", KEY = "current";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const req = fn(transaction.objectStore(STORE));
    transaction.oncomplete = () => { db.close(); resolve(req.result as T); };
    transaction.onerror = () => { db.close(); reject(transaction.error); };
    transaction.onabort = () => { db.close(); reject(transaction.error); };
  });
}

export const saveLocalDraft = (d: StoredDraft) => run<void>("readwrite", (s) => s.put(d, KEY));
export const loadLocalDraft = () => run<StoredDraft | undefined>("readonly", (s) => s.get(KEY));
