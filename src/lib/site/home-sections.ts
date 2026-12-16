/**
 * Home page sections the admin can show or hide. Hidden by default: a section appears only when the saved
 * setting says exactly `true` for it, so a failed or slow read never flashes a hidden section.
 * Kept on the shared server (settings key "home-sections"); the page reads it from /api/site/home-sections.
 */
import { useEffect, useSyncExternalStore } from "react";

export const HOME_SECTIONS = [
  { id: "occasions", label: "Browse by occasion", help: "The occasion tiles (weddings, babies, birthdays and so on) under the book formats." },
  { id: "library", label: "Template library", help: "\u201cGive your photos a place to start\u201d, the design browser at the bottom of the home page." },
] as const;

export type HomeSectionId = (typeof HOME_SECTIONS)[number]["id"];
export type HomeSectionFlags = Record<HomeSectionId, boolean>;

export const HOME_SECTIONS_KEY = "home-sections";
export const DEFAULT_HOME_SECTIONS: HomeSectionFlags = { occasions: false, library: false };

export function migrateHomeSections(stored: unknown): HomeSectionFlags {
  const out = { ...DEFAULT_HOME_SECTIONS };
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) return out;
  for (const { id } of HOME_SECTIONS) if ((stored as Record<string, unknown>)[id] === true) out[id] = true;
  return out;
}

/* ---- client store ---- */

let current: HomeSectionFlags = DEFAULT_HOME_SECTIONS;
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

async function token(): Promise<string | null> {
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    return (await supabase.auth.getSession()).data.session?.access_token ?? null;
  } catch { return null; }
}

export const homeSectionsStore = {
  getSnapshot: () => current,
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
  /** Reads the saved setting once per page load (or again with `force`). A failed read keeps sections hidden. */
  load(force = false): Promise<void> {
    if (loaded && !force) return Promise.resolve();
    loading ??= (async () => {
      try {
        const res = await fetch("/api/site/home-sections", { headers: { accept: "application/json" } });
        if (res.ok) { current = migrateHomeSections(((await res.json()) as { sections?: unknown }).sections); loaded = true; emit(); }
      } catch { /* offline or no server: stay hidden */ }
      loading = null;
    })();
    return loading;
  },
  /** Admin only. Throws when the server refused or could not be reached, so the switch can say so. */
  async save(next: HomeSectionFlags): Promise<void> {
    const t = await token();
    const res = await fetch("/api/site/home-sections", {
      method: "PUT",
      headers: { "content-type": "application/json", ...(t ? { authorization: `Bearer ${t}` } : {}) },
      body: JSON.stringify({ sections: next }),
    });
    if (!res.ok) throw new Error(`save ${res.status}`);
    current = migrateHomeSections(((await res.json()) as { sections?: unknown }).sections);
    loaded = true;
    emit();
  },
  /** For tests. */
  set(next: HomeSectionFlags) { current = next; loaded = true; emit(); },
  reset() { current = DEFAULT_HOME_SECTIONS; loaded = false; loading = null; emit(); },
};

export function useHomeSections(): HomeSectionFlags {
  useEffect(() => { void homeSectionsStore.load(); }, []);
  return useSyncExternalStore(homeSectionsStore.subscribe, homeSectionsStore.getSnapshot, () => DEFAULT_HOME_SECTIONS);
}
