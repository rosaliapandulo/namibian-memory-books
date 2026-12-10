/**
 * The contents page of a text book (roadmap C2). Pure: the measurer comes in from outside (a canvas in the
 * browser, fixed letter widths in tests).
 *
 * - The entries are the frames set in a chapter or section heading style (and the older "headline" style of a
 *   Word import), in book order, with the page each sits on. The title page's own style is not an entry.
 * - "Add" puts one new page after the title page (a page is taken from an empty page at the end, or two pages
 *   are added when the book has room), with a heading and one line of text per entry: the title, dots to the
 *   right edge, the page number. The numbers are NOT kept up to date by themselves: "Update contents" works
 *   them out again and changes only the frames this page made (their ids start with "contents-").
 * See docs/text-book.md.
 */
import { localUuid } from "@/lib/local-uuid";
import { newCoverItem, type CoverItem, type StudioDesign } from "@/lib/book/studio";
import { bookLimits, trimAspect } from "@/lib/book/trims";
import type { BookPageData } from "@/lib/book/types";
import { frameFont, frameStyle, listFrames } from "@/lib/typography/book-flow";
import { bookFrameDefaults } from "@/lib/typography/book-styles";
import { flowStory, type FlowFrameIn, type Measure } from "@/lib/typography/flow";
import { isEmptyPage } from "./to-book";

export const CONTENTS_PREFIX = "contents-";
const HEADING_ID = `${CONTENTS_PREFIX}heading-`, LIST_ID = `${CONTENTS_PREFIX}list-`;
/** Styles whose frames are listed. */
export const ENTRY_PRESETS: readonly string[] = ["book-chapter-title", "book-section", "headline"];
export const TITLE_PRESET = "book-title";

const MARGIN_X = 6, WIDTH = 88, TOP = 8, BOTTOM = 88, AFTER_HEADING = 3;

export interface ContentsEntry { title: string; /** One-based page number. */ page: number }

export interface ContentsEnv { measure: Measure; makeId?: () => string }

export type ContentsResult =
  | { ok: true; design: StudioDesign; entries: ContentsEntry[]; /** Zero-based index of the contents page. */ pageIndex: number; warning: string; changed: boolean }
  | { ok: false; message: string };

export const isContentsItem = (item: Pick<CoverItem, "id">): boolean => item.id.startsWith(CONTENTS_PREFIX);

/** Index of the page that holds a contents list made here, or -1. */
export const contentsPageIndex = (design: Pick<StudioDesign, "pages">): number =>
  design.pages.findIndex((p) => (p.items ?? []).some((i) => i.id.startsWith(LIST_ID)));

/** Index of the page with the title frame, or -1. */
export function titlePageIndex(design: Pick<StudioDesign, "pages">): number {
  return design.pages.findIndex((p) => (p.items ?? []).some((i) => i.kind === "text" && i.frame?.preset === TITLE_PRESET));
}

/** The headings of the book with their pages (the contents page's own frames are left out). */
export function contentsEntries(design: Pick<StudioDesign, "pages">): ContentsEntry[] {
  const found = listFrames({ pages: design.pages })
    .filter((f) => f.pageIndex >= 0 && !isContentsItem(f.item) && ENTRY_PRESETS.includes(f.item.frame?.preset ?? "") && (f.item.text ?? "").trim())
    .sort((a, b) => a.pageIndex - b.pageIndex || a.item.y - b.item.y);
  return found.map((f) => ({ title: (f.item.text ?? "").replace(/\s+/g, " ").trim(), page: f.pageIndex + 1 }));
}

/** One line: the title, dots that run to the right edge, the page number. The line is never wider than `width`. */
export function contentsLine(entry: ContentsEntry, width: number, measure: Measure, font: FlowFrameIn["font"]): string {
  const num = String(entry.page);
  const w = (s: string) => measure(s, font);
  const dot = w(".");
  const minDots = "...";
  let title = entry.title;
  const words = title.split(" ");
  // A title too long for the line is shortened at a word, with "…".
  while (w(`${title} ${minDots} ${num}`) > width && words.length > 1) { words.pop(); title = `${words.join(" ")}…`; }
  while (w(`${title} ${minDots} ${num}`) > width && title.length > 2) title = `${title.slice(0, -2)}…`;
  let dots = minDots.length;
  if (dot > 0) while (w(`${title} ${".".repeat(dots + 1)} ${num}`) <= width) dots++;
  return `${title} ${".".repeat(dots)} ${num}`;
}

function listItem(makeId: () => string, y: number, text: string): CoverItem {
  return { ...newCoverItem("text", { ...bookFrameDefaults("book-list"), id: `${LIST_ID}${makeId()}`, x: MARGIN_X, y, w: WIDTH, text, valign: "top" }), h: BOTTOM - y };
}
function headingItem(makeId: () => string, measure: Measure, aspect: number): CoverItem {
  const item = newCoverItem("text", { ...bookFrameDefaults("book-chapter-title"), id: `${HEADING_ID}${makeId()}`, x: MARGIN_X, y: TOP, w: WIDTH, text: "Contents", h: 14 });
  const style = frameStyle(item);
  const lines = flowStory(item.text ?? "", [{ id: item.id, w: item.w, h: 200, columns: 1, gap: 2.4, font: frameFont(item), leading: style.leading, paragraphGap: style.paragraphGap }], measure).frames[0]!.lineCount;
  return { ...item, h: Math.ceil((lines * style.size * style.leading + 1) * aspect) };
}

/** The text of the list for these entries, and how many of them fit on the page. */
function listText(entries: readonly ContentsEntry[], item: CoverItem, measure: Measure, aspect: number): { text: string; shown: number } {
  const style = frameStyle(item);
  const font = frameFont(item);
  const lines = entries.map((e) => contentsLine(e, item.w, measure, font));
  const flow = flowStory(lines.join("\n"), [{ id: item.id, w: item.w, h: item.h / aspect, columns: 1, gap: 2.4, font, leading: style.leading, paragraphGap: style.paragraphGap }], measure);
  const shown = Math.min(lines.length, flow.frames[0]!.lineCount);
  return { text: lines.slice(0, shown).join("\n"), shown };
}

const tooLong = (shown: number, all: number): string => (shown < all ? `Only the first ${shown} of ${all} headings fit on one page.` : "");

/** Adds a contents page after the title page. Never changes another page, except that the pages after it move one place on. */
export function addContents(design: StudioDesign, env: ContentsEnv): ContentsResult {
  const makeId = env.makeId ?? (() => localUuid());
  if (contentsPageIndex(design) >= 0) return { ok: false, message: "This book already has a contents page. Use Update contents to refresh the numbers." };
  if (!contentsEntries(design).length) return { ok: false, message: "There are no chapter headings yet. Import a Word document, or set a heading in the Chapter title style, then add the contents page." };

  const first = contentsEntries(design)[0]!.page - 1;
  const title = titlePageIndex(design);
  const at = title >= 0 ? title + 1 : first;
  const blank = (): BookPageData => ({ id: makeId(), layoutId: "text", slots: [], text: "" });
  const pages = design.pages.slice();
  pages.splice(at, 0, blank());
  // Keep the page count the book is allowed to have: an empty page at the end makes room, else two pages are added.
  const limit = bookLimits(design).max;
  const last = pages[pages.length - 1]!;
  if (pages.length > design.pages.length && last !== pages[at] && isEmptyPage(last)) pages.pop();
  else if (pages.length + 1 <= limit) pages.push(blank());
  else return { ok: false, message: "The book is full, so there is no room for a contents page. Remove an empty page or choose a bigger book." };

  const aspect = trimAspect(design.sizeId);
  const heading = headingItem(makeId, env.measure, aspect);
  const list = listItem(makeId, TOP + heading.h + AFTER_HEADING, "");
  const entries = contentsEntries({ pages });
  const { text, shown } = listText(entries, list, env.measure, aspect);
  list.text = text;
  pages[at] = { ...pages[at]!, layoutId: "text", slots: [], text: "", items: [heading, list], textRect: { x: 94, y: 94, w: 0.01, h: 0.01, align: "left" } };
  return { ok: true, design: { ...design, pages }, entries, pageIndex: at, warning: tooLong(shown, entries.length), changed: true };
}

/** Works the page numbers out again from the pages as they are now, and changes only the list this page made. */
export function updateContents(design: StudioDesign, env: ContentsEnv): ContentsResult {
  const at = contentsPageIndex(design);
  if (at < 0) return { ok: false, message: "There is no contents page yet. Use Add a contents page." };
  const page = design.pages[at]!;
  const list = (page.items ?? []).find((i) => i.id.startsWith(LIST_ID))!;
  const entries = contentsEntries(design);
  const { text, shown } = listText(entries, list, env.measure, trimAspect(design.sizeId));
  const changed = text !== list.text;
  const pages = design.pages.slice();
  if (changed) pages[at] = { ...page, items: (page.items ?? []).map((i) => (i === list ? { ...i, text } : i)) };
  return { ok: true, design: changed ? { ...design, pages } : design, entries, pageIndex: at, warning: tooLong(shown, entries.length), changed };
}
