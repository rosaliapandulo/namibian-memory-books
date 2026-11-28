/**
 * A small local outbox for suggestions that could not be sent (offline, or the server failed).
 * Up to 5 are kept in this browser and sent the next time the app loads online. Every storage call is wrapped:
 * a browser that blocks storage simply keeps nothing.
 */
import type { SuggestInput } from "./suggest-model";

export const OUTBOX_KEY = "nmb.suggestions.outbox";
export const OUTBOX_MAX = 5;

type Queued = Omit<SuggestInput, "kind"> & { kind: string };

const isQueued = (v: unknown): v is Queued => !!v && typeof v === "object" && typeof (v as Queued).text === "string" && typeof (v as Queued).kind === "string";

function safeStorage(): Storage | null {
  try { return typeof window === "undefined" ? null : window.localStorage; } catch { return null; }
}

export function readOutbox(storage: Pick<Storage, "getItem"> | null = safeStorage()): Queued[] {
  try {
    const raw = storage?.getItem(OUTBOX_KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter(isQueued).slice(0, OUTBOX_MAX) : [];
  } catch { return []; }
}

function write(list: Queued[], storage: Pick<Storage, "setItem" | "removeItem"> | null): boolean {
  try {
    if (!storage) return false;
    if (list.length === 0) storage.removeItem(OUTBOX_KEY); else storage.setItem(OUTBOX_KEY, JSON.stringify(list));
    return true;
  } catch { return false; }
}

/** Keeps one more suggestion. False when the outbox is full or this browser will not store it. */
export function addToOutbox(item: Queued, storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null = safeStorage()): boolean {
  const list = readOutbox(storage);
  if (list.length >= OUTBOX_MAX) return false;
  return write([...list, item], storage);
}

export function replaceOutbox(list: Queued[], storage: Pick<Storage, "setItem" | "removeItem"> | null = safeStorage()): boolean {
  return write(list.slice(0, OUTBOX_MAX), storage);
}
