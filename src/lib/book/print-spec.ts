import type { StudioDesign } from "./studio";

// Print file layout. These numbers are an assumed starting point until the print partner confirms
// its real specification (trim sizes, bleed, whether covers are separate files or one spread with a spine).
// Everything that depends on that lives in this file, so correcting it is a one-place change.

/** Set to true once the print partner has confirmed the numbers in this file. */
export const PRINT_SPEC_CONFIRMED = false;

/** Finished (trim) size in millimetres of each square book size we can print. */
export const TRIM_MM = { "square-20": 200, "square-30": 300 } as const;
export type PrintSizeId = keyof typeof TRIM_MM;

/** Bleed choices offered on the print page (mm added on every side). */
export const BLEED_OPTIONS_MM = [0, 3, 5] as const;
export const DEFAULT_BLEED_MM = 3;

export const isPrintSize = (v: unknown): v is PrintSizeId => typeof v === "string" && v in TRIM_MM;

export function clampBleed(mm: unknown): number {
  const n = Number(mm);
  if (!Number.isFinite(n)) return DEFAULT_BLEED_MM;
  return Math.min(10, Math.max(0, Math.round(n * 2) / 2));
}

/** Sheet size (trim plus bleed on both sides) in mm, and how much the artwork is enlarged to fill it. */
export function sheetSize(sizeId: string | undefined, bleedMm: number) {
  const trim = TRIM_MM[isPrintSize(sizeId) ? sizeId : "square-20"];
  const bleed = clampBleed(bleedMm);
  const sheet = trim + 2 * bleed;
  return { trimMm: trim, bleedMm: bleed, sheetMm: sheet, scale: sheet / trim };
}

export type PrintSheet = { kind: "front" } | { kind: "page"; index: number } | { kind: "back" };

/** The order the sheets are printed in: front cover, every interior page, back cover. */
export function printSequence(design: Pick<StudioDesign, "pages">): PrintSheet[] {
  return [{ kind: "front" }, ...design.pages.map((_, index) => ({ kind: "page" as const, index })), { kind: "back" }];
}

/**
 * What the spine should say and which colour it takes, resolved exactly as the on-screen spine preview does
 * (own wording, else the cover title; "cover" colour = the front cover's colour). A later PDF export can read
 * this instead of re-deriving it. The spine WIDTH is not here: it depends on the print partner's page-count table.
 */
export function resolveSpine(design: Pick<StudioDesign, "spine" | "front">): { text: string; colour: string; usesCoverColour: boolean } {
  const text = (design.spine?.text ?? "").trim() || design.front.title.trim();
  const colour = design.spine?.colour ?? "cover";
  return colour === "cover"
    ? { text, colour: design.front.colour, usesCoverColour: true }
    : { text, colour, usesCoverColour: false };
}

export function sheetLabel(sheet: PrintSheet): string {
  return sheet.kind === "front" ? "Front cover" : sheet.kind === "back" ? "Back cover" : `Page ${sheet.index + 1}`;
}
