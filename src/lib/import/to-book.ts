/**
 * Word import, step two: pours the paragraphs of a document into the book with the text flow engine.
 * Pure and deterministic: the measurer and the hyphenator come in from outside (the browser uses a canvas, the
 * tests use fixed letter widths). One new design comes out, so the editor can make the whole import one Undo step.
 *
 * - The story starts on the first empty page after the last page that holds anything of the customer's
 *   (photos, words or items). Pages with content are never touched. Empty pages are reused; more are added two at
 *   a time, never above the book's most pages.
 * - A title, and each chapter heading, starts a new page with a headline frame; the words under it run in a body
 *   frame on that page and on following pages, every frame linked "continues in" to the next.
 * - The count of pages comes from the real flow, so the plan and the pages always agree.
 * See docs/word-import.md.
 */
import { localUuid } from "@/lib/local-uuid";
import { newCoverItem, type CoverItem, type StudioDesign } from "@/lib/book/studio";
import { bookLimits, trimAspect } from "@/lib/book/trims";
import type { BookPageData } from "@/lib/book/types";
import { flowStory, type FlowFrameIn, type Measure } from "@/lib/typography/flow";
import { frameFont, frameStyle } from "@/lib/typography/book-flow";
import { bookFrameDefaults } from "@/lib/typography/book-styles";
import type { Hyphenator } from "@/lib/typography/hyphenate";
import type { DocImport } from "./docx";
import { formatCount } from "./docx";
import { extractNotes, markRefs, noteLine, refsIn, settleNotes, type Settled } from "./footnotes";

export interface ImportOptions {
  columns: 1 | 2;
  /** "large" is bigger text on one or two columns, for a children's story. */
  size: "body" | "large";
  /** Where footnotes go: at the foot of the page of their number (default), or together in a final "Notes" chapter. */
  notes?: "page" | "end";
}

export interface ImportEnv {
  measure: Measure;
  hyphenate?: Hyphenator | undefined;
  makeId?: () => string;
}

export interface ImportPlan {
  /** The whole book as it will be after the import (the same object as the input when nothing could be placed). */
  design: StudioDesign;
  words: number;
  wordsPlaced: number;
  /** Pages the whole story needs. */
  pagesNeeded: number;
  /** Pages the import fills. */
  pagesUsed: number;
  /** Pages added to the end of the book (two at a time). */
  pagesAdded: number;
  /** Where the story starts: the zero-based index of the first page it uses. */
  firstPageIndex: number;
  /** Pages the book can still hold from the start page on. */
  room: number;
  fits: boolean;
  /** Plain words when the story did not all fit; empty when it did. */
  warning: string;
  /** Footnotes placed at page feet or in the Notes chapter, and plain lines about any that were moved or left out. */
  notes: { count: number; mode: "page" | "end"; messages: string[] };
}

const MARGIN_X = 6, WIDTH = 88, TOP = 8, BOTTOM = 88, AFTER_HEADLINE = 3;
/** Space a footnote block keeps above its text for the thin rule and the air around it, and the rule's length. */
const RULE_ZONE = 3, RULE_LENGTH = 24;
const LARGE = { size: 3.4, leading: 1.5 };
/** More frames than any book can hold: the story is flowed once to see how many pages it really needs. */
const FRAME_CAP = 400;
const SHY = "­";

/** True when a page holds nothing the customer made: no photo, no words, no clip art or frames. A background colour does not count. */
export function isEmptyPage(page: BookPageData): boolean {
  return !page.slots.some((s) => s.imageId) && !page.text.trim() && !(page.items?.length) && !(page.spread?.items?.length);
}

/** Index of the first page after the last page with content (0 when the book is all empty). */
export function firstFreePage(pages: readonly BookPageData[]): number {
  for (let i = pages.length - 1; i >= 0; i--) if (!isEmptyPage(pages[i]!)) return i + 1;
  return 0;
}

interface Unit { opener?: { text: string; title: boolean }; body: string[] }

/** Cuts the document into units: a title or chapter heading with the words under it. */
export function toUnits(doc: DocImport): Unit[] {
  const paras = doc.paragraphs.map((p) => ({ ...p }));
  // One lone top heading at the very start, with smaller headings below it, is the document's title.
  const h1 = paras.filter((p) => p.kind === "heading1");
  const firstHeading = paras.find((p) => p.kind.startsWith("heading") || p.kind === "title");
  if (h1.length === 1 && firstHeading === h1[0] && paras.some((p) => p.kind === "heading2" || p.kind === "heading3")) h1[0]!.kind = "title";
  const chapterKind = (["heading1", "heading2", "heading3"] as const).find((k) => paras.some((p) => p.kind === k));
  const units: Unit[] = [];
  const open = (): Unit => { let u = units[units.length - 1]; if (!u) { u = { body: [] }; units.push(u); } return u; };
  for (const p of paras) {
    if (p.kind === "title") units.push({ opener: { text: p.text, title: true }, body: [] });
    else if (p.kind === chapterKind) units.push({ opener: { text: p.text, title: false }, body: [] });
    else open().body.push(p.kind === "quote" && !/^[“"‘']/.test(p.text) ? `“${p.text}”` : p.text);
  }
  return units;
}

/** Words in a text; a footnote number standing alone (the start of a note) is not a word. */
const words = (s: string): number => (s.trim() ? s.trim().split(/\s+/).filter((t) => !/^\u2060\d+\u2060$/.test(t)).length : 0);

/** The flow engine's view of one of our frames (the same numbers the book flow uses). */
function flowFrameIn(item: CoverItem, aspect: number): FlowFrameIn {
  const s = frameStyle(item);
  return { id: item.id, w: item.w, h: item.h / aspect, columns: item.frame?.columns ?? 1, gap: item.frame?.gap ?? 2.4, font: frameFont(item), leading: s.leading, paragraphGap: s.paragraphGap };
}

const NO_PLACE: Pick<BookPageData, "textRect"> = { textRect: { x: 94, y: 94, w: 0.01, h: 0.01, align: "left" } };

export function planImport(design: StudioDesign, doc: DocImport, options: ImportOptions, env: ImportEnv): ImportPlan {
  const makeId = env.makeId ?? (() => localUuid());
  const limit = bookLimits(design).max;
  const start = firstFreePage(design.pages);
  const room = Math.max(0, limit - start);
  const large = options.size === "large";
  const mode = options.notes ?? "page";
  /** Page width over height: frame heights are percent of the page height, the flow counts in cqw (see book-flow.ts). */
  const aspect = trimAspect(design.sizeId);
  const flowFrame = (item: CoverItem): FlowFrameIn => flowFrameIn(item, aspect);

  // Footnotes: the "[n] note" lines leave the story, every "[n]" in the words becomes a marked number.
  const split = extractNotes(doc.paragraphs);
  const noteText = split.notes;
  const work: DocImport = noteText.size
    ? { ...doc, paragraphs: split.paragraphs.map((p) => (p.kind === "body" || p.kind === "quote" || p.kind === "list" ? { ...p, text: markRefs(p.text, noteText) } : p)) }
    : doc;
  // Words in the book: the story and the notes (the "[n]" that starts a note line is not a word).
  const total = work.paragraphs.reduce((n, p) => n + words(p.text), 0) + [...noteText.values()].reduce((n, t) => n + words(t), 0);
  const noteMessages: string[] = [];
  let notesPlaced = 0;

  const bodyItem = (y: number, h: number, text: string): CoverItem => ({ ...newCoverItem("text", {
    ...bookFrameDefaults("book-body", options.columns), id: makeId(), x: MARGIN_X, y, w: WIDTH, h, text, valign: "top",
    ...(large ? { size: LARGE.size, lineHeight: LARGE.leading } : {}),
  }), h });

  /** A frame holding some notes, one paragraph each; its height is set by the caller. */
  const noteItem = (nums: readonly number[]): CoverItem => ({ ...newCoverItem("text", {
    ...bookFrameDefaults("book-footnote"), id: makeId(), x: MARGIN_X, w: WIDTH, valign: "top", text: nums.map((n) => noteLine(n, noteText.get(n) ?? "")).join("\n"),
  }), h: 0 });
  /** Height of the lines of some notes, from the real flow. */
  const noteTextHeight = (nums: readonly number[]): number => {
    const item = noteItem(nums);
    const f = flowStory(item.text ?? "", [{ ...flowFrame(item), h: 400 }], env.measure).frames[0]!;
    const lineH = f.font.size * f.leading;
    const lines = f.columns.flat();
    return lines.length * lineH + lines.filter((l) => l.gapBefore).length * f.paragraphGap * lineH + 0.4;
  };
  const noteBlock = (nums: readonly number[]): number => (nums.length ? noteTextHeight(nums) * aspect + RULE_ZONE : 0);
  /** The frames of one page's notes: the thin rule and the notes, anchored at the foot of the text area. */
  const noteFrames = (nums: readonly number[]): CoverItem[] => {
    const h = noteTextHeight(nums) * aspect;
    const item = noteItem(nums);
    item.y = BOTTOM - h; item.h = h;
    const rule: CoverItem = { ...newCoverItem("decoration", { id: makeId(), decoration: "line", colour: "ink", x: MARGIN_X, w: RULE_LENGTH }), y: BOTTOM - h - RULE_ZONE / 2 - 0.4, h: 0.8 };
    return [rule, item];
  };

  /** The pages of one unit: each is the list of its frames, linked in order. */
  const layoutUnit = (u: Unit, pageLimit: number): { pages: CoverItem[][]; needed: number; words: number } | null => {
    const heading = u.opener ? newCoverItem("text", { ...bookFrameDefaults(u.opener.title ? "book-title" : "book-chapter-title"), id: makeId(), x: MARGIN_X, y: TOP, w: WIDTH, text: u.opener.text, h: 14 }) : undefined;
    let headH = 0;
    if (heading) {
      const lines = flowStory(heading.text ?? "", [{ ...flowFrame(heading), h: 200 }], env.measure).frames[0]!.lineCount;
      headH = Math.ceil((lines * frameStyle(heading).size * frameStyle(heading).leading + 1) * aspect);
      heading.h = Math.min(headH, BOTTOM - TOP - 20);
    }
    const story = u.body.join("\n");
    const firstY = heading ? TOP + heading.h + AFTER_HEADLINE : TOP;
    const heights = (n: number, reserve: readonly number[]) => Array.from({ length: n }, (_, i) => Math.max(4, (i === 0 ? BOTTOM - firstY : BOTTOM - TOP) - (reserve[i] ?? 0)));
    const makeBodies = (n: number, reserve: readonly number[] = []): CoverItem[] => heights(n, reserve).map((h, i) => bodyItem(i === 0 ? firstY : TOP, h, i === 0 ? story : ""));
    const hyphenated = env.hyphenate ? env.hyphenate(story) : story;
    const usedOf = (frames: readonly { lineCount: number }[]) => Math.max(1, frames.reduce((n, f, i) => (f.lineCount > 0 ? i + 1 : n), 0));

    // Footnotes at the foot of the page: find the page of each number, keep room for its notes, flow again, until the pages settle.
    let settled: Settled | undefined;
    if (mode === "page" && story && refsIn(story).length) {
      settled = settleNotes({
        flowPages: (reserve) => {
          const full = flowStory(hyphenated, makeBodies(FRAME_CAP, reserve).map(flowFrame), env.measure);
          return full.frames.slice(0, usedOf(full.frames)).map((f) => f.text);
        },
        noteHeight: noteBlock,
        areaHeight: BOTTOM - TOP,
      });
    }
    const reserve = settled?.reserve ?? [];

    let bodies: CoverItem[] = [];
    let keep = story;
    let needed = heading ? 1 : 0;
    if (story) {
      // Flow once with more frames than a book can hold, to see how many pages the story really needs.
      const probe = makeBodies(FRAME_CAP, reserve);
      const full = flowStory(hyphenated, probe.map(flowFrame), env.measure);
      const used = usedOf(full.frames);
      needed = Math.max(needed, used);
      const allowed = Math.min(used, pageLimit);
      if (allowed <= 0) return { pages: [], needed, words: 0 };
      bodies = makeBodies(allowed, reserve);
      if (used > allowed) {
        // Keep only the words that fit the pages left; the rest stays out of the book.
        const cut = flowStory(hyphenated, bodies.map(flowFrame), env.measure).overflow;
        const plain = story;
        keep = plain.slice(0, Math.max(0, plain.length - cut.replace(new RegExp(SHY, "g"), "").length)).trimEnd();
        bodies[0]!.text = keep;
      }
    }
    if (!heading && !bodies.length) return null;
    let count = Math.max(bodies.length, heading ? 1 : 0);
    if (count > pageLimit) return { pages: [], needed, words: 0 };
    // A note that has to go after the last page of the chapter takes one more page when the book has room.
    if (settled) { needed = Math.max(needed, settled.pages); count = Math.max(count, Math.min(pageLimit, settled.pages)); }
    bodies.forEach((b, i) => { const n = bodies[i + 1]; b.frame = { ...b.frame!, next: n?.id }; });
    const pages: CoverItem[][] = Array.from({ length: count }, (_, i) => [...(i === 0 && heading ? [heading] : []), ...(bodies[i] ? [bodies[i]!] : [])]);
    let noteWords = 0;
    if (settled) {
      // Only notes whose number is in the words that were kept, on a page that exists.
      const kept = new Set(refsIn(keep));
      settled.pageNotes.forEach((nums, i) => {
        const here = nums.filter((n) => kept.has(n));
        if (!here.length || !pages[i]) return;
        pages[i]!.push(...noteFrames(here));
        notesPlaced += here.length;
        noteWords += here.reduce((n, k) => n + words(noteText.get(k) ?? ""), 0);
      });
      if (settled.moved.length) noteMessages.push(settled.moved.length === 1 ? `Note ${settled.moved[0]} is long, so it was placed whole on the next page.` : `Notes ${settled.moved.join(", ")} did not fit with their numbers, so they were placed whole on the next page.`);
    }
    return { pages, needed, words: words(u.opener?.text ?? "") + words(keep) + noteWords };
  };

  const units = toUnits(work);
  if (mode === "end" && noteText.size) {
    const nums = [...noteText.keys()].sort((a, b) => a - b);
    units.push({ opener: { text: "Notes", title: false }, body: nums.map((n) => noteLine(n, noteText.get(n)!)) });
    notesPlaced = nums.length;
  }

  const placed: CoverItem[][] = [];
  let needed = 0, wordsPlaced = 0;
  for (const u of units) {
    const left = room - placed.length;
    const r = layoutUnit(u, Math.max(0, left));
    if (!r) continue;
    needed += r.needed;
    if (!r.pages.length) continue;
    placed.push(...r.pages);
    wordsPlaced += r.words;
  }

  const fits = needed <= room && wordsPlaced >= total;
  const warning = fits ? "" : `This story needs about ${needed} pages; the book can hold ${room} more. The rest was kept out; you can add pages and import again.`;
  const notes = { count: notesPlaced, mode, messages: noteMessages };
  if (!placed.length) return { design, words: total, wordsPlaced: 0, pagesNeeded: needed, pagesUsed: 0, pagesAdded: 0, firstPageIndex: start, room, fits: false, warning: warning || "There was nothing to place.", notes: { ...notes, count: 0 } };

  // Link each chapter's last frame to nothing and every frame of a unit to the next one: already done per unit. Now the pages.
  const endIndex = start + placed.length;
  let length = Math.max(design.pages.length, endIndex);
  if (length > design.pages.length) {
    length = design.pages.length + Math.ceil((length - design.pages.length) / 2) * 2;
    if (length % 2 === 1) length += 1;
    length = Math.min(length, Math.max(limit, design.pages.length));
  }
  const pages: BookPageData[] = design.pages.slice();
  while (pages.length < length) pages.push({ id: makeId(), layoutId: "text", slots: [], text: "" });
  placed.forEach((items, i) => {
    const page = pages[start + i]!;
    pages[start + i] = { ...page, layoutId: "text", slots: [], text: "", items: [...(page.items ?? []), ...items], ...NO_PLACE };
  });

  const next: StudioDesign = { ...design, pages };
  return { design: next, words: total, wordsPlaced, pagesNeeded: needed, pagesUsed: placed.length, pagesAdded: pages.length - design.pages.length, firstPageIndex: start, room, fits, warning, notes };
}

/** The question the summary asks, in plain words. */
export function summaryLine(plan: ImportPlan): string {
  const pages = plan.pagesNeeded === 1 ? "1 page" : `about ${formatCount(plan.pagesNeeded)} pages`;
  return `Add ${formatCount(plan.words)} words as ${pages} after your last used page? You can undo this.`;
}
