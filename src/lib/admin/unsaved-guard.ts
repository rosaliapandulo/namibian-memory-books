import { useEffect, useSyncExternalStore } from "react";

/** Tracks which admin forms have changes that are not saved yet, so the console can warn before they are lost. */
const dirty = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
const emit = () => { version += 1; listeners.forEach((l) => l()); };

export const unsavedGuard = {
  set(key: string, isDirty: boolean) {
    if (isDirty === dirty.has(key)) return;
    if (isDirty) dirty.add(key); else dirty.delete(key);
    emit();
  },
  has: (key: string) => dirty.has(key),
  any: () => dirty.size > 0,
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
  version: () => version,
  reset() { dirty.clear(); emit(); },
};

export function useUnsaved(key: string): boolean {
  useSyncExternalStore(unsavedGuard.subscribe, unsavedGuard.version, unsavedGuard.version);
  return unsavedGuard.has(key);
}

/** Registers `isDirty` under `key`, and asks the browser to confirm closing or reloading the tab while it is true. */
export function useUnsavedGuard(key: string, isDirty: boolean) {
  useEffect(() => { unsavedGuard.set(key, isDirty); }, [key, isDirty]);
  useEffect(() => () => unsavedGuard.set(key, false), [key]);
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);
}
