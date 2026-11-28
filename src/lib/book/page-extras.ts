import type { StudioDesign } from "./studio";

export { resolvePageBackground } from "./readable-colour";

/** The page number to print on interior page `index` (0 is page 1, the left page of the first spread), or null when it has none. */
export function pageNumberFor(design: Pick<StudioDesign, "pages" | "pageNumbers">, index: number): { label: string; side: "left" | "right" | "centre" } | null {
  const settings = design.pageNumbers;
  const page = design.pages[index];
  if (!settings || !page) return null;
  if (settings.skipFirst && index === 0) return null;
  if (settings.skipFullBleed && page.layoutId === "full") return null;
  const n = index + 1;
  const label = settings.style === "dash" ? `- ${n} -` : settings.style === "padded" ? String(n).padStart(2, "0") : String(n);
  return { label, side: settings.position === "centre" ? "centre" : n % 2 === 1 ? "left" : "right" };
}
