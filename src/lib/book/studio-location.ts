export type StudioReaderMode = "reading" | "tabletop";

export type StudioLocation =
  | { section: "front" | "back"; pageId?: never; pageIndex?: never }
  | { section: "pages"; pageId: string; pageIndex: number };

/** Prefer page identity after a reorder; a removed page falls back to a nearby page. */
export function resolveStudioLocation(
  pages: ReadonlyArray<{ id: string }>,
  saved: unknown,
): StudioLocation {
  if (typeof saved !== "object" || saved === null || !("section" in saved)) return { section: "front" };
  if (saved.section === "back") return { section: "back" };
  if (saved.section !== "pages" || !pages.length) return { section: "front" };

  const savedId = "pageId" in saved ? saved.pageId : null;
  const index = "pageIndex" in saved && typeof saved.pageIndex === "number" && Number.isFinite(saved.pageIndex)
    ? Math.trunc(saved.pageIndex)
    : 0;
  const identityIndex = pages.findIndex((page) => page.id === savedId);
  const pageIndex = identityIndex >= 0 ? identityIndex : Math.max(0, Math.min(index, pages.length - 1));
  return { section: "pages", pageId: pages[pageIndex]!.id, pageIndex };
}
