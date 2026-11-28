/** Rules for the full-screen editor shell. */

export type StudioShell = "studio" | "classic";

/** The new full-screen shell is the default; ?shell=classic keeps the old page-in-the-site layout. */
export function shellFromSearch(value: unknown): StudioShell {
  return value === "classic" ? "classic" : "studio";
}

/**
 * While the full-screen editor is open the site header, promo bar, skip link and footer (every sibling of <main>) are hidden AND inert,
 * so Tab and screen readers never reach them, and the page behind does not scroll. Returns a function that gives back exactly what was there.
 */
export function hideSiteChrome(main: HTMLElement | null, root: HTMLElement): () => void {
  const previousOverflow = root.style.overflow;
  root.style.overflow = "hidden";
  const saved: { el: HTMLElement; hidden: boolean; inert: boolean; ariaHidden: string | null }[] = [];
  for (const el of Array.from(main?.parentElement?.children ?? [])) {
    if (!(el instanceof HTMLElement) || el === main) continue;
    saved.push({ el, hidden: el.hidden, inert: el.hasAttribute("inert"), ariaHidden: el.getAttribute("aria-hidden") });
    el.hidden = true;
    el.setAttribute("inert", "");
    el.setAttribute("aria-hidden", "true");
  }
  return () => {
    root.style.overflow = previousOverflow;
    for (const s of saved) {
      s.el.hidden = s.hidden;
      if (!s.inert) s.el.removeAttribute("inert");
      if (s.ariaHidden === null) s.el.removeAttribute("aria-hidden"); else s.el.setAttribute("aria-hidden", s.ariaHidden);
    }
  };
}
