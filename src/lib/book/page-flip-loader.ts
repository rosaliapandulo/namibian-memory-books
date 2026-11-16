// Loads the page-turn engine (StPageFlip 2.0.7, MIT, see public/vendor/page-flip.LICENSE.txt) the first time
// a flip book is shown. It is served from this site, not from a third party, and is not part of the main
// bundle, so pages without a flip book never download it.

export interface PageFlipApi {
  loadFromHTML(items: HTMLElement[]): void;
  flipNext(corner?: "top" | "bottom"): void;
  flipPrev(corner?: "top" | "bottom"): void;
  flip(page: number, corner?: "top" | "bottom"): void;
  turnToPage(page: number): void;
  getCurrentPageIndex(): number;
  getOrientation(): "landscape" | "portrait";
  getPageCount(): number;
  update(): void;
  destroy(): void;
  on(event: "flip" | "changeState" | "changeOrientation" | "init" | "update", callback: (e: { data: unknown }) => void): PageFlipApi;
}
export type PageFlipConstructor = new (element: HTMLElement, settings: Record<string, unknown>) => PageFlipApi;

export const PAGE_FLIP_SRC = "/vendor/page-flip.browser.js";

let pending: Promise<PageFlipConstructor> | null = null;

export function loadPageFlip(): Promise<PageFlipConstructor> {
  const w = window as unknown as { St?: { PageFlip?: PageFlipConstructor } };
  if (w.St?.PageFlip) return Promise.resolve(w.St.PageFlip);
  if (pending) return pending;
  pending = new Promise<PageFlipConstructor>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PAGE_FLIP_SRC;
    script.async = true;
    script.onload = () => (w.St?.PageFlip ? resolve(w.St.PageFlip) : reject(new Error("The page-turn engine did not start.")));
    script.onerror = () => reject(new Error("The page-turn engine could not be loaded."));
    document.head.appendChild(script);
  }).catch((err) => {
    pending = null; // allow a retry on the next view
    throw err;
  });
  return pending;
}
