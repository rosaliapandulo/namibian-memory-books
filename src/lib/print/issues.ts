import { getLayout } from "@/lib/book/layouts";
import { isSampleImageId } from "@/lib/book/sample-images";
import type { CoverItem, StudioCover, StudioDesign } from "@/lib/book/studio";
import type { BookPageData } from "@/lib/book/types";
import { describeCounts, resolveKind } from "@/lib/book/trims";
import { getTextStyle } from "@/lib/typography/styles";
import { PRINT_CONTRACT, pageCountsOf, printedPageCountFor, spineWidthMm } from "./contract";
import { effectiveDpi, estimateTextHeightMm, listPhotoPlacements, MM_PER_PT, overshootMm, pageMm, rotatedBounds, type PageMm, type PhotoPlacement } from "./geometry";

export type PrintSeverity = "info" | "warn" | "block";

export type PrintRule =
  | "photo-low-resolution" | "sample-picture" | "text-outside-trim" | "text-outside-safe" | "item-outside-safe" | "border-near-edge"
  | "empty-page" | "empty-photo-space" | "page-count" | "too-many-pages" | "missing-cover-photo" | "text-too-small" | "caption-clipped"
  | "page-number-near-edge" | "spine-too-thin" | "kids-text-too-small";

export type PrintIssue = {
  /** Stable for the same problem in the same place, so a list can keep its state between checks. */
  id: string;
  rule: PrintRule;
  severity: PrintSeverity;
  /** "front", "back", the page id, or null when the problem belongs to the whole book. */
  pageId: string | null;
  /** 1-based interior page number, or null on a cover or for the whole book. */
  pageNumber: number | null;
  /** Position of the photo space on the page, when the problem is about one. */
  slotId: string | null;
  /** The free item (text, photo or clip art) the problem is about. */
  itemId: string | null;
  /** The photo concerned, when the problem is about a picture. */
  imageId?: string;
  /** Plain words: what is wrong. */
  message: string;
  /** Plain words: what to do about it. */
  fix: string;
};

export type ImageSizes = Record<string, { width: number; height: number }>;

const SEVERITY_RANK: Record<PrintSeverity, number> = { info: 0, warn: 1, block: 2 };
export const worstSeverity = (issues: Pick<PrintIssue, "severity">[]): PrintSeverity | null =>
  issues.reduce<PrintSeverity | null>((w, i) => (w === null || SEVERITY_RANK[i.severity] > SEVERITY_RANK[w] ? i.severity : w), null);

/** Constants of the page renderer that the rules depend on (BookPage.tsx and StudioBook.tsx). Keep in step with them. */
const CAPTION_BASE_CQW = 3.6, TEXT_PAGE_CQW = 6.5, CAPTION_PAD_CQW = 2, CAPTION_LEADING = 1.375;
const CAPTION_SCALE = { small: 0.8, medium: 1, large: 1.35 } as const;
const ITEM_DEFAULT_SIZE_CQW = 6, ITEM_DEFAULT_LEADING = 1.25, ITEM_FILL_PAD_CQW = 2.2;
const PAGE_NUMBER_BOTTOM_CQW = 1.7;

const where = (pageNumber: number | null, pageId: string | null) => pageId === "front" ? "The front cover" : pageId === "back" ? "The back cover" : pageNumber ? `Page ${pageNumber}` : "The book";
const dots = (n: number) => Math.round(n);

type Ctx = { design: StudioDesign; page: PageMm; images: ImageSizes; out: PrintIssue[] };
type NewIssue = Omit<PrintIssue, "id" | "slotId" | "itemId" | "pageNumber" | "pageId"> & Partial<Pick<PrintIssue, "slotId" | "itemId" | "pageNumber" | "pageId">>;
const add = (c: Ctx, i: NewIssue) => {
  const pageId = i.pageId ?? null, slotId = i.slotId ?? null, itemId = i.itemId ?? null;
  c.out.push({ ...i, pageNumber: i.pageNumber ?? null, pageId, slotId, itemId, id: `${i.rule}:${pageId ?? "book"}:${slotId ?? itemId ?? ""}` });
};

/* ---------- pictures ---------- */
function checkPlacement(c: Ctx, p: PhotoPlacement) {
  const slotId = p.slotIndex === null ? null : `slot-${p.slotIndex}`;
  const base = { pageId: p.pageId, pageNumber: p.pageNumber, slotId, itemId: p.itemId, imageId: p.imageId };
  if (isSampleImageId(p.imageId)) {
    add(c, { ...base, rule: "sample-picture", severity: "block",
      message: `${where(p.pageNumber, p.pageId)} still shows a sample picture. Sample pictures are never printed, so this space would print empty.`,
      fix: "Choose one of your own photos for this space, or remove the picture." });
    return;
  }
  const size = c.images[p.imageId];
  if (!size) return;
  const dpi = effectiveDpi(size, p.needMm, p.crop.zoom);
  if (dpi >= PRINT_CONTRACT.dpi.warnBelow) return;
  const block = p.fullPage && dpi < PRINT_CONTRACT.dpi.blockBelow;
  add(c, { ...base, rule: "photo-low-resolution", severity: block ? "block" : "warn",
    message: `${where(p.pageNumber, p.pageId)}: this photo prints at about ${dots(dpi)} dots per inch. ${block ? "That is very blurry on a full page." : "It may look soft."} ${PRINT_CONTRACT.dpi.warnBelow} or more prints sharp.`,
    fix: "Use a larger photo, make this picture smaller on the page, or zoom out." });
}

/* ---------- text ---------- */
const ptOf = (fontMm: number) => fontMm / MM_PER_PT;
/** Words in a children's book are held to the larger children's minimum; every other book keeps the general one. */
const isChildrens = (c: Ctx) => resolveKind(c.design.sizeId, c.design.kind) === "children";
/** The "words too small" warning for one text, or nothing. In a children's book it is its own rule with its own size. */
function smallTextIssue(c: Ctx, fontMm: number, what: string, where_: string): Pick<PrintIssue, "rule" | "severity" | "message" | "fix"> | null {
  const pt = ptOf(fontMm);
  if (isChildrens(c) && pt < PRINT_CONTRACT.childrenMinTextPt - 0.05) {
    return { rule: "kids-text-too-small", severity: "warn", message: `${where_}: ${what} is about ${pt.toFixed(1)} pt. Words in a children's book should be at least ${PRINT_CONTRACT.childrenMinTextPt} pt so small readers can read them.`, fix: `Make the text bigger (${PRINT_CONTRACT.childrenMinTextPt} pt or more).` };
  }
  if (pt < PRINT_CONTRACT.minTextPt) return { rule: "text-too-small", severity: "warn", message: `${where_}: ${what} is about ${pt.toFixed(1)} pt, which is hard to read in print.`, fix: `Make the text bigger (${PRINT_CONTRACT.minTextPt} pt or more).` };
  return null;
}

function checkCaption(c: Ctx, pg: BookPageData, number: number) {
  if (!pg.text.trim()) return;
  const layout = getLayout(pg.layoutId);
  const box = pg.textRect ?? layout.text;
  if (!box) return;
  const textPage = layout.slots.length === 0;
  const fontMm = ((textPage ? TEXT_PAGE_CQW : CAPTION_BASE_CQW) * CAPTION_SCALE[pg.textStyle?.size ?? "medium"] / 100) * c.page.widthMm;
  const base = { pageId: pg.id, pageNumber: number };
  const bounds = { left: box.x, top: box.y, right: box.x + box.w, bottom: box.y + box.h };
  if (overshootMm(bounds, c.page, PRINT_CONTRACT.safeMarginMm) > 0) {
    const cut = overshootMm(bounds, c.page, 0) > 0;
    add(c, { ...base, rule: cut ? "text-outside-trim" : "text-outside-safe", severity: cut ? "block" : "warn",
      message: cut ? `${where(number, pg.id)}: the caption runs past the edge of the page and would be cut off.` : `${where(number, pg.id)}: the caption sits closer than ${PRINT_CONTRACT.safeMarginMm} mm to the edge and may be trimmed.`,
      fix: "Move the caption box in from the edge." });
  }
  const small = smallTextIssue(c, fontMm, "the caption", where(number, pg.id));
  if (small) add(c, { ...base, ...small });
  const widthMm = (box.w / 100) * c.page.widthMm - (2 * CAPTION_PAD_CQW / 100) * c.page.widthMm;
  const needMm = estimateTextHeightMm(pg.text, fontMm, widthMm, CAPTION_LEADING);
  if (needMm > (box.h / 100) * c.page.heightMm * 1.05) add(c, { ...base, rule: "caption-clipped", severity: "warn", message: `${where(number, pg.id)}: the caption looks too long for its box, so the end may be cut off.`, fix: "Shorten the words, make the text smaller, or make the caption box taller." });
}

function checkItem(c: Ctx, item: CoverItem, pageId: string, number: number | null) {
  const base = { pageId, pageNumber: number, itemId: item.id };
  const bounds = rotatedBounds(item);
  if (item.kind === "text") {
    if (!(item.text ?? "").trim()) return;
    const fontMm = ((item.size ?? (item.frame ? getTextStyle(item.frame.preset).size : ITEM_DEFAULT_SIZE_CQW)) / 100) * c.page.widthMm;
    if (!item.bleed && overshootMm(bounds, c.page, PRINT_CONTRACT.safeMarginMm) > 0) {
      const cut = overshootMm(bounds, c.page, 0) > 0;
      add(c, { ...base, rule: cut ? "text-outside-trim" : "text-outside-safe", severity: cut ? "block" : "warn",
        message: cut ? `${where(number, pageId)}: a text box runs past the edge of the page and would be cut off.` : `${where(number, pageId)}: a text box sits closer than ${PRINT_CONTRACT.safeMarginMm} mm to the edge and may be trimmed.`,
        fix: "Move the text box in from the edge." });
    }
    const small = smallTextIssue(c, fontMm, "a text box", where(number, pageId));
    if (small) add(c, { ...base, ...small });
    // A magazine frame carries a story that flows on into other frames; its overflow badge in the editor tells the customer, so one box is not measured against the whole story.
    if (item.frame) return;
    const pad = item.fill ? (2 * ITEM_FILL_PAD_CQW / 100) * c.page.widthMm : 0;
    const widthMm = (item.w / 100) * c.page.widthMm - pad;
    const needMm = estimateTextHeightMm(item.text ?? "", fontMm, widthMm, item.lineHeight ?? ITEM_DEFAULT_LEADING, 0.52 + (item.letterSpacing ?? 0)) + pad;
    if (needMm > (item.h / 100) * c.page.heightMm * 1.05) add(c, { ...base, rule: "caption-clipped", severity: "warn", message: `${where(number, pageId)}: a text box looks too full, so some words may be cut off.`, fix: "Shorten the words, make the text smaller, or make the box taller." });
  } else if (item.kind === "decoration" && !item.bleed && overshootMm(bounds, c.page, PRINT_CONTRACT.safeMarginMm) > 0) {
    add(c, { ...base, rule: "item-outside-safe", severity: "info",
      message: `${where(number, pageId)}: a clip art picture is close to the edge and part of it may be trimmed.`,
      fix: "Move it in from the edge, unless you want it to run off the page." });
  }
}

/* ---------- pages ---------- */
const pageHasContent = (pg: BookPageData) =>
  pg.slots.some((s) => s.imageId) || pg.text.trim() !== "" ||
  (pg.items ?? []).some((i) => i.kind === "text" ? (i.text ?? "").trim() !== "" : i.kind === "photo" ? !!i.imageId : true);

function checkPage(c: Ctx, pg: BookPageData, index: number) {
  const number = index + 1;
  if (!pageHasContent(pg)) {
    add(c, { rule: "empty-page", severity: "warn", pageId: pg.id, pageNumber: number, message: `${where(number, pg.id)} is empty and will print as a blank page.`, fix: "Add a photo or words to it, or delete the page." });
  } else {
    const drawn = getLayout(pg.layoutId).slots.length;
    pg.slots.forEach((s, i) => {
      if (s.hidden || s.imageId || (i >= drawn && !s.frame)) return;
      add(c, { rule: "empty-photo-space", severity: "info", pageId: pg.id, pageNumber: number, slotId: `slot-${i}`, message: `${where(number, pg.id)} has an empty photo space that will print as plain paper.`, fix: "Add a photo, or choose a layout with fewer photo spaces." });
    });
  }
  checkCaption(c, pg, number);
  for (const item of pg.items ?? []) checkItem(c, item, pg.id, number);
  if (pg.border) {
    const insetMm = Math.min((pg.border.inset / 100) * c.page.widthMm, (pg.border.inset / 100) * c.page.heightMm);
    if (insetMm < PRINT_CONTRACT.safeMarginMm) add(c, { rule: "border-near-edge", severity: "warn", pageId: pg.id, pageNumber: number, message: `${where(number, pg.id)}: the page border is ${insetMm.toFixed(1)} mm from the edge. A small trimming shift would make it look uneven.`, fix: `Move the border in to at least ${PRINT_CONTRACT.safeMarginMm} mm from the edge.` });
  }
}

function checkCover(c: Ctx, cover: StudioCover, id: "front" | "back") {
  for (const item of cover.items ?? []) checkItem(c, item, id, null);
}

/* ---------- the book ---------- */
/**
 * Walks the real design and reports everything that would break the print contract (`PRINT_CONTRACT`).
 * Pure: no storage, no network. `images` gives the real pixel size of each photo id; a photo with no entry is not checked for resolution.
 * Written against the current single-page model (each interior page is one page); a spread-aware rule would change the geometry in geometry.ts only.
 */
export function checkPrintContract(design: StudioDesign, images: ImageSizes = {}): PrintIssue[] {
  const c: Ctx = { design, page: pageMm(design), images, out: [] };
  const sizeId = design.sizeId;

  for (const p of listPhotoPlacements(design)) checkPlacement(c, p);
  checkCover(c, design.front, "front");
  checkCover(c, design.back, "back");
  design.pages.forEach((pg, i) => checkPage(c, pg, i));

  if (design.front.style !== "minimal" && !design.front.imageId && !(design.front.items ?? []).some((i) => i.kind === "photo" && i.imageId)) {
    add(c, { rule: "missing-cover-photo", severity: "warn", pageId: "front", message: "The front cover has no photo.", fix: "Choose a cover photo, or pick the Minimal cover style for a words-only cover." });
  }

  const interior = design.pages.length;
  const kind = resolveKind(sizeId, design.kind);
  const printed = printedPageCountFor(sizeId, interior, kind);
  const counts = pageCountsOf(sizeId, kind);
  const most = counts[counts.length - 1]!;
  if (printed === null) {
    add(c, { rule: "too-many-pages", severity: "block", message: `The book has ${interior} pages and the longest we can print is ${most}.`, fix: `Remove ${interior - most} page${interior - most === 1 ? "" : "s"}.` });
  } else if (printed !== interior) {
    const blank = printed - interior;
    add(c, { rule: "page-count", severity: "info", message: `The book has ${interior} page${interior === 1 ? "" : "s"}. Page counts for this book: ${describeCounts(counts)}. So ${blank} blank page${blank === 1 ? "" : "s"} will be added at the end (${printed} printed).`, fix: `Add ${blank} page${blank === 1 ? "" : "s"} of your own to fill the book.` });
  }

  const spineText = (design.spine?.text ?? "").trim() || design.front.title.trim();
  if (printed !== null && spineText) {
    const spine = spineWidthMm(printed, design.binding);
    if (spine < PRINT_CONTRACT.minSpineTextMm) add(c, { rule: "spine-too-thin", severity: "info", message: `With ${printed} printed pages the spine is about ${spine} mm wide, too thin for readable wording.`, fix: "Leave the spine wording off, or make the book thicker." });
  }

  if (design.pageNumbers) {
    const mm = (PAGE_NUMBER_BOTTOM_CQW / 100) * c.page.widthMm;
    if (mm < PRINT_CONTRACT.safeMarginMm) add(c, { rule: "page-number-near-edge", severity: "info", message: `Page numbers sit ${mm.toFixed(1)} mm from the bottom edge, closer than the ${PRINT_CONTRACT.safeMarginMm} mm safe margin.`, fix: "Nothing to do now. The page number position will move in when the print file is built." });
  }
  return c.out;
}
