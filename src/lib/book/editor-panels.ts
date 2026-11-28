/** Loading state and navigation rules for the editor's heavy panels. Pure: no React, no browser. */

export type PanelStatus = "idle" | "loading" | "ready" | "error";
type Importer<T> = () => Promise<T>;

/**
 * Wraps a dynamic import so a panel loads on first use, loads once, can be warmed up while the browser is idle,
 * and can be tried again after a failed load (for example a dropped connection).
 */
export function createPanelLoader<T>(importer: Importer<T>) {
  let status: PanelStatus = "idle";
  let pending: Promise<T> | null = null;
  const listeners = new Set<() => void>();
  const set = (next: PanelStatus) => { status = next; listeners.forEach((l) => l()); };
  const load = (): Promise<T> => {
    if (pending) return pending;
    set("loading");
    pending = importer().then(
      (m) => { set("ready"); return m; },
      (e: unknown) => { pending = null; set("error"); throw e; },
    );
    return pending;
  };
  return {
    status: () => status,
    load,
    /** Warm-up that never throws: a failed warm-up just means the panel loads when it is opened. */
    preload: async (): Promise<void> => { try { await load(); } catch { /* retried on first open */ } },
    subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
  };
}

export type CreateStep = "photos" | "designs" | "editor";
export type GalleryState = { step: CreateStep; themesOpen: boolean };

/** The theme gallery covers the editor (a panel) once the editor exists; before that it is the full page. */
export const themesGalleryMode = (step: CreateStep, _hasCover: boolean): "overlay" | "page" => (step === "editor" ? "overlay" : "page");

export function openThemesGallery(state: GalleryState): GalleryState {
  return state.step === "editor" ? { step: "editor", themesOpen: true } : { step: "designs", themesOpen: false };
}

export function closeThemesGallery(state: GalleryState, hasCover = true): GalleryState {
  if (state.step === "editor") return { step: "editor", themesOpen: false };
  return { step: hasCover ? "editor" : "photos", themesOpen: false };
}
