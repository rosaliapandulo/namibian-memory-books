import { getLayout } from "./layouts";
import { studioCrop, type StudioDesign } from "./studio";
import type { BookPageData, LayoutId } from "./types";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/bmp", "image/gif"];
export const FIRST_SPREAD_ACCEPT = TYPES.join(",");
export const isFirstSpreadImage = (file: File): boolean => file.size > 0 && TYPES.includes(file.type.toLowerCase());

type Opening = Pick<StudioDesign, "pages">;
export interface FirstSpreadProposal {
  id: "balanced" | "hero";
  title: string;
  description: string;
  pages: [BookPageData, BookPageData];
}

/** Only replace unoccupied template frames. Never lay proposals over words or placed items. */
export function canSuggestFirstSpread(design: Opening): boolean {
  return design.pages.length >= 2 && design.pages.slice(0, 2).every((page) => (
    page.slots.length > 0 && !page.text.trim() && !page.textRect && !page.textStyle
      && !page.items?.length && !page.spread?.items.length
      && page.slots.every((slot) => !slot.imageId && !slot.free && !slot.frame)
  ));
}

/** Studio edits are immutable; even a blank layout edited or reordered after import is stale. */
export function sameFirstSpread(design: Opening, source: readonly BookPageData[]): boolean {
  return source.length === 2 && design.pages[0] === source[0] && design.pages[1] === source[1]
    && canSuggestFirstSpread(design);
}

const photographPage = (page: BookPageData, layoutId: LayoutId, ids: readonly string[]): BookPageData => ({
  ...page,
  layoutId,
  slots: getLayout(layoutId).slots.map((_, index) => ({ imageId: ids[index] ?? null, crop: studioCrop() })),
});

/** Same inputs always give the same two compositions and keep the existing page IDs and paper. */
export function firstSpreadProposals(source: readonly BookPageData[], photoIds: readonly string[]): FirstSpreadProposal[] {
  const [left, right] = source;
  if (!left || !right || photoIds.length < 2 || photoIds.length > 4) return [];
  const make = (layouts: [LayoutId, LayoutId], split: number): FirstSpreadProposal["pages"] => [
    photographPage(left, layouts[0], photoIds.slice(0, split)),
    photographPage(right, layouts[1], photoIds.slice(split)),
  ];
  const balanced = photoIds.length === 2 ? make(["one-centered", "one-centered"], 1)
    : photoIds.length === 3 ? make(["one-centered", "two-rows"], 1)
      : make(["two-columns", "two-columns"], 2);
  const hero = make(["full", photoIds.length === 2 ? "one-whitespace" : photoIds.length === 3 ? "two-feature" : "three-main"], 1);
  return [
    { id: "balanced", title: "Balanced", description: "Even margins give each memory room.", pages: balanced },
    { id: "hero", title: "Hero & details", description: "The first photo fills a page, with the rest opposite.", pages: hero },
  ];
}
