import type { StudioDesign } from "./studio";

// What the flip book shows and says, kept apart from the component so it can be tested.

export type FlipSheet = { kind: "front" } | { kind: "page"; index: number } | { kind: "blank" } | { kind: "back" };

/**
 * Front cover, every interior page, back cover. The page-turn engine pairs pages into spreads with the cover
 * alone on the right, so the total must be even: a book with an odd number of pages gets one blank page
 * before the back cover (the same blank page the printer adds).
 */
export function flipSheets(design: Pick<StudioDesign, "pages">): FlipSheet[] {
  const pages: FlipSheet[] = design.pages.map((_, index) => ({ kind: "page", index }));
  const total = pages.length + 2;
  return [{ kind: "front" }, ...pages, ...(total % 2 === 1 ? [{ kind: "blank" } as const] : []), { kind: "back" }];
}

/** Which pages are in view for the current engine position: a lone cover, a spread, or one page on a narrow screen. */
export function visibleSheetIndexes(position: number, total: number, orientation: "landscape" | "portrait"): number[] {
  if (position <= 0) return [0];
  if (position >= total - 1) return [total - 1];
  return orientation === "landscape" && position % 2 === 1 ? [position, position + 1] : [position];
}

/** Spoken and written position, e.g. "Pages 3–4 of 20". The covers do not count as numbered pages. */
export function flipLabel(position: number, total: number, orientation: "landscape" | "portrait"): string {
  const numbered = total - 2;
  if (position <= 0) return "Front cover";
  if (position >= total - 1) return "Back cover";
  const shown = visibleSheetIndexes(position, total, orientation);
  const first = shown[0]!, last = shown[shown.length - 1]!;
  const lastNumber = Math.min(last, numbered);
  return first === lastNumber ? `Page ${first} of ${numbered}` : `Pages ${first}–${lastNumber} of ${numbered}`;
}

/** One line of plain text for each sheet, used by the list view (screen readers and slow connections). */
export function describeSheet(design: StudioDesign, sheet: FlipSheet): string {
  if (sheet.kind === "front") return `Front cover: ${design.front.title || "Untitled book"}${design.front.subtitle ? `, ${design.front.subtitle}` : ""}`;
  if (sheet.kind === "back") return "Back cover";
  if (sheet.kind === "blank") return "Blank page";
  const page = design.pages[sheet.index]!;
  const photos = page.slots.filter((s) => s.imageId).length + (page.items ?? []).filter((i) => i.kind === "photo" && i.imageId).length + (page.spread?.items ?? []).filter((i) => i.kind === "photo" && i.imageId).length;
  const parts = [photos === 0 ? "no photos" : photos === 1 ? "1 photo" : `${photos} photos`];
  if (page.text?.trim()) parts.push(`caption “${page.text.trim().replace(/\s+/g, " ").slice(0, 80)}”`);
  return `Page ${sheet.index + 1}: ${parts.join(", ")}`;
}

