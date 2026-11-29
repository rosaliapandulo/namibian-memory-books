/**
 * Flow for a whole book: finds every magazine text frame (on pages and on spreads), follows the "continues in"
 * links, and pours each story into its chain. Pure: the measurer and the hyphenator come in from outside.
 * The result is keyed by frame id, so any view (editor, flip book, print, thumbnails) draws the same lines.
 */
import type { CoverItem, StudioDesign } from "@/lib/book/studio";
import { trimAspect } from "@/lib/book/trims";
import { flowStory, type FlowFont, type FlowFrameIn, type FrameFlow, type Measure } from "./flow";
import { cssFamilyOfStyle, getTextStyle, type TextStyle } from "./styles";

export interface FrameView extends FrameFlow {
  /** Only the last frame of a chain can overflow: the words that did not fit anywhere. */
  overflow: string;
  overflowed: boolean;
  /** Another frame hands its story on to this one. */
  continued: boolean;
  /** Spread the words to the column edge. */
  justify: boolean;
}
export type BookFlow = Map<string, FrameView>;

export interface FoundFrame { item: CoverItem; pageIndex: number; onSpread: boolean }

/** Every text frame in the book, page by page (a spread's items come after the items of its left page). */
export function listFrames(design: Pick<StudioDesign, "pages"> & Partial<Pick<StudioDesign, "front" | "back">>): FoundFrame[] {
  const found: FoundFrame[] = [];
  // Covers sit before the pages: the front cover is -1 and the back cover -2, so a masthead frame gets its flow too.
  for (const [cover, pageIndex] of [[design.front, -1], [design.back, -2]] as const) for (const item of cover?.items ?? []) if (item.kind === "text" && item.frame) found.push({ item, pageIndex, onSpread: false });
  design.pages.forEach((page, pageIndex) => {
    for (const item of page.items ?? []) if (item.kind === "text" && item.frame) found.push({ item, pageIndex, onSpread: false });
    for (const item of page.spread?.items ?? []) if (item.kind === "text" && item.frame) found.push({ item, pageIndex, onSpread: true });
  });
  return found;
}

/** The style of a frame: its preset, with the item's own size, weight, italic, tracking and leading on top. */
export function frameStyle(item: CoverItem): TextStyle {
  const base = getTextStyle(item.frame?.preset);
  return {
    ...base,
    size: item.size ?? base.size,
    weight: item.weight ?? base.weight,
    italic: item.italic ?? base.italic,
    tracking: item.letterSpacing ?? base.tracking,
    leading: item.lineHeight ?? base.leading,
  };
}

export function frameFont(item: CoverItem): FlowFont {
  const s = frameStyle(item);
  return { family: cssFamilyOfStyle(s), weight: s.weight, italic: s.italic, size: s.size, tracking: s.tracking, uppercase: s.uppercase };
}

export const isJustified = (item: CoverItem): boolean => item.frame?.justify ?? getTextStyle(item.frame?.preset).align === "justify";
/** Frames that read better with hyphenation: justified text and columns. */
export const wantsHyphens = (item: CoverItem): boolean => !!item.frame && getTextStyle(item.frame.preset).hyphenate !== false && (isJustified(item) || item.frame.columns > 1);

/** A frame's height is percent of the page height but the flow counts in cqw (percent of the page width), so on a page that is not square the height is scaled by height over width. `aspect` is width over height. */
function toFlowFrame(item: CoverItem, aspect = 1): FlowFrameIn {
  const s = frameStyle(item);
  return { id: item.id, w: item.w, h: item.h / aspect, columns: item.frame?.columns ?? 1, gap: item.frame?.gap ?? 2.4, font: frameFont(item), leading: s.leading, paragraphGap: s.paragraphGap };
}

/** The chains of the book: each is a list of frames, the first holding the story. Broken links and loops are cut. */
export function chainsOf(frames: readonly CoverItem[]): CoverItem[][] {
  const byId = new Map(frames.map((f) => [f.id, f]));
  const hasPrev = new Set<string>();
  const nextOf = new Map<string, CoverItem>();
  for (const f of frames) {
    const n = f.frame?.next ? byId.get(f.frame.next) : undefined;
    if (n && n.id !== f.id && !hasPrev.has(n.id)) { nextOf.set(f.id, n); hasPrev.add(n.id); }
  }
  const seen = new Set<string>();
  const chains: CoverItem[][] = [];
  const walk = (head: CoverItem) => {
    const chain: CoverItem[] = [];
    for (let f: CoverItem | undefined = head; f && !seen.has(f.id); f = nextOf.get(f.id)) { seen.add(f.id); chain.push(f); }
    if (chain.length) chains.push(chain);
  };
  for (const f of frames) if (!hasPrev.has(f.id)) walk(f);
  for (const f of frames) walk(f); // frames left over sit in a loop: each loop is cut where it is first met
  return chains;
}

export function buildBookFlow(design: Pick<StudioDesign, "pages"> & Partial<Pick<StudioDesign, "front" | "back" | "sizeId">>, measure: Measure, hyphenate?: (text: string) => string): BookFlow {
  const out: BookFlow = new Map();
  const aspect = design.sizeId ? trimAspect(design.sizeId) : 1;
  const frames = listFrames(design).map((f) => f.item);
  for (const chain of chainsOf(frames)) {
    const head = chain[0]!;
    const story = chain.some(wantsHyphens) && hyphenate ? hyphenate(head.text ?? "") : (head.text ?? "");
    const result = flowStory(story, chain.map((f) => toFlowFrame(f, aspect)), measure);
    chain.forEach((item, i) => {
      const last = i === chain.length - 1;
      out.set(item.id, { ...result.frames[i]!, overflow: last ? result.overflow : "", overflowed: last && result.overflowed, continued: i > 0, justify: isJustified(item) });
    });
  }
  return out;
}

/** Frames a frame may continue in: any other frame on its page, the other page of its pair, or the spread, that no other frame already feeds and that does not lead back to it. */
export function linkTargets(design: Pick<StudioDesign, "pages"> & Partial<Pick<StudioDesign, "front" | "back">>, fromId: string): CoverItem[] {
  const all = listFrames(design);
  const from = all.find((f) => f.item.id === fromId);
  if (!from) return [];
  const pairOf = (i: number) => (i < 0 ? i : Math.floor(i / 2));
  const pair = pairOf(from.pageIndex);
  const taken = new Set(all.filter((f) => f.item.frame?.next && f.item.id !== fromId).map((f) => f.item.frame!.next!));
  const upstream = new Set<string>([fromId]);
  for (let grew = true; grew;) {
    grew = false;
    for (const f of all) if (f.item.frame?.next && upstream.has(f.item.frame.next) && !upstream.has(f.item.id)) { upstream.add(f.item.id); grew = true; }
  }
  return all.filter((f) => pairOf(f.pageIndex) === pair && !upstream.has(f.item.id) && !taken.has(f.item.id)).map((f) => f.item);
}
