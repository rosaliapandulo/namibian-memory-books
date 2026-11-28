/**
 * Trims: the finished page shapes a book can have, and the page counts each kind of book can have.
 * This file is data plus small pure helpers and imports nothing, so the catalogue, the print contract,
 * the renderer and the editor all read the same rows. A new shape is a new row in TRIMS.
 *
 * Every page keeps its percent geometry (x, y, w, h as a share of the page). The page's
 * width / height ratio comes from the trim, and nothing else in the data changes.
 * All printer values for a trim live in `src/lib/print/contract.ts` and stay marked unconfirmed.
 */

/** What the book is: a photo book (20 to 100 pages) or a children's picture book (12, 16, 24 or 32 pages). */
export type BookKind = "photo" | "children";
export const BOOK_KINDS: readonly BookKind[] = ["photo", "children"];
export const BOOK_KIND_NAME: Record<BookKind, string> = { photo: "Photo book", children: "Children's book" };

/** Interior page counts per kind. Data, so a printer's real list is a one-place change. */
export const PAGE_COUNTS: Record<BookKind, readonly number[]> = {
  photo: [20, 30, 40, 50, 60, 70, 80, 90, 100],
  children: [12, 16, 24, 32],
};

export type Orientation = "square" | "portrait" | "landscape";

/** The ids of TRIMS. A test keeps this list and the rows in step. */
export type TrimId = "square-20" | "square-30" | "square-15" | "a5-portrait" | "a5-landscape";

export interface Trim {
  /** Same id as the catalogue size, the studio `sizeId` and the print contract row. Never reuse or change an id. */
  id: TrimId;
  name: string;
  widthMm: number;
  heightMm: number;
  orientation: Orientation;
  /** Kinds of book that can use this shape. */
  kinds: readonly BookKind[];
  description: string;
}

export const TRIMS: readonly Trim[] = [
  { id: "square-20", name: "Classic Square", widthMm: 200, heightMm: 200, orientation: "square", kinds: ["photo", "children"], description: "A gift size that fits on a coffee table or shelf." },
  { id: "square-30", name: "Grand Square", widthMm: 300, heightMm: 300, orientation: "square", kinds: ["photo", "children"], description: "Our biggest square book. Big pages for big photos." },
  { id: "square-15", name: "Small Square", widthMm: 150, heightMm: 150, orientation: "square", kinds: ["children"], description: "A small book for small hands." },
  { id: "a5-portrait", name: "A5 Portrait", widthMm: 148, heightMm: 210, orientation: "portrait", kinds: ["children"], description: "Tall pages, like a classic picture book." },
  { id: "a5-landscape", name: "A5 Landscape", widthMm: 210, heightMm: 148, orientation: "landscape", kinds: ["children"], description: "Wide pages for pictures that run across the page." },
];

/** The trim every older draft has: Classic Square, 20 cm. */
export const DEFAULT_TRIM_ID: TrimId = "square-20";

export const isTrimId = (v: unknown): v is TrimId => typeof v === "string" && TRIMS.some((t) => t.id === v);
export const isBookKind = (v: unknown): v is BookKind => v === "photo" || v === "children";

/** The trim for an id. An unknown or missing id gives the default, so an old draft always has a shape. */
export function trimById(id: unknown): Trim {
  return TRIMS.find((t) => t.id === id) ?? TRIMS.find((t) => t.id === DEFAULT_TRIM_ID)!;
}

/** Page width divided by page height. */
export const trimAspect = (id: unknown): number => {
  const t = trimById(id);
  return t.widthMm / t.heightMm;
};

const cm = (mm: number) => String(Math.round(mm) / 10);
/** "14.8 × 21 cm" */
export const trimDimensions = (t: Pick<Trim, "widthMm" | "heightMm">): string => `${cm(t.widthMm)} × ${cm(t.heightMm)} cm`;

export const trimsForKind = (kind: BookKind): Trim[] => TRIMS.filter((t) => t.kinds.includes(kind));

/** The kind a design has: its own when this trim can carry it, else the first kind the trim allows. */
export function resolveKind(trimId: unknown, kind?: unknown): BookKind {
  const t = trimById(trimId);
  return isBookKind(kind) && t.kinds.includes(kind) ? kind : t.kinds[0]!;
}

/** Page counts a book of this kind may have. */
export const pageCountsFor = (kind: BookKind): readonly number[] => PAGE_COUNTS[kind];

/** Page counts for one trim and kind (empty when the trim cannot carry that kind). */
export const pageCountsForTrim = (trimId: unknown, kind: BookKind): readonly number[] => (trimById(trimId).kinds.includes(kind) ? PAGE_COUNTS[kind] : []);

export const isAllowedCount = (counts: readonly number[], pages: number): boolean => Number.isInteger(pages) && counts.includes(pages);

/** The smallest allowed count that holds `interiorPages` (unused pages print blank). Null when the book is longer than the largest count. */
export function printedCountFor(counts: readonly number[], interiorPages: number): number | null {
  if (!Number.isFinite(interiorPages)) return null;
  return counts.find((n) => n >= Math.ceil(interiorPages)) ?? null;
}

/** "20 to 100 in steps of 10" or "12, 16, 24 or 32": how to say a list of counts. */
export function describeCounts(counts: readonly number[]): string {
  if (counts.length < 2) return counts.map(String).join("");
  const step = counts[1]! - counts[0]!;
  const even = counts.every((n, i) => i === 0 || n - counts[i - 1]! === step);
  if (even && counts.length > 4) return `${counts[0]} to ${counts[counts.length - 1]} in steps of ${step}`;
  return `${counts.slice(0, -1).join(", ")} or ${counts[counts.length - 1]}`;
}

/** Fewest and most interior pages a design can have, from its trim and kind. Older drafts (no kind) are photo books of 20 to 100 pages. */
export function bookLimits(design: { sizeId?: unknown; kind?: unknown }): { min: number; max: number; counts: readonly number[]; kind: BookKind } {
  const kind = resolveKind(design.sizeId, design.kind);
  const counts = PAGE_COUNTS[kind];
  return { min: counts[0]!, max: counts[counts.length - 1]!, counts, kind };
}

/**
 * The kind a saved line is, read from its page count when only the size and pages are stored (a cart line).
 * The photo and children's counts never overlap, so the count tells them apart; anything else is the trim's own kind.
 */
export function kindForPages(trimId: unknown, pages: number): BookKind {
  const t = trimById(trimId);
  return BOOK_KINDS.find((k) => t.kinds.includes(k) && PAGE_COUNTS[k].includes(pages)) ?? t.kinds[0]!;
}
