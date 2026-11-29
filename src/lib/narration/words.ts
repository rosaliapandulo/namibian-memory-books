import type { BookFlow, FoundFrame } from "@/lib/typography/book-flow";
import { listFrames } from "@/lib/typography/book-flow";
import { isKidsStyleId } from "@/lib/typography/kids-styles";
import type { CoverItem, StudioDesign } from "@/lib/book/studio";

/** A word of the page's story and where the flow engine drew it. `line` counts the frame's lines column by column; `from` and `to` are character offsets in that line. */
export type PageWord = { text: string; frameId: string; line: number; from: number; to: number };

type PageLike = Pick<StudioDesign, "pages"> & Partial<Pick<StudioDesign, "front" | "back">>;

/** Readable frames of one page: text items with a children's style preset, in page order. */
export function readableFrames(design: PageLike, pageId: string): CoverItem[] {
  const index = design.pages.findIndex((p) => p.id === pageId);
  if (index < 0) return [];
  return listFrames(design).filter((f: FoundFrame) => f.pageIndex === index && isKidsStyleId(f.item.frame?.preset) && !!f.item.text?.trim()).map((f) => f.item);
}

/** The page's story as plain text (the words as typed). */
export const pageStory = (design: PageLike, pageId: string): string => readableFrames(design, pageId).map((i) => (i.text ?? "").trim()).join("\n\n");

/** The words of a piece of text, split on spaces. */
export const wordsOf = (text: string): string[] => text.split(/\s+/).filter(Boolean);

/**
 * The words of the page as drawn: taken from the flow lines so each word knows its line and place in it.
 * A frame with no flow (fonts not ready) gives its words with no place, so timing still works and only the highlight is missing.
 */
export function pageWords(design: PageLike, pageId: string, flow: BookFlow | undefined): PageWord[] {
  const out: PageWord[] = [];
  for (const item of readableFrames(design, pageId)) {
    const view = flow?.get(item.id);
    if (!view) { for (const text of wordsOf(item.text ?? "")) out.push({ text, frameId: item.id, line: -1, from: 0, to: text.length }); continue; }
    let line = 0;
    for (const col of view.columns) for (const l of col) {
      for (const m of l.text.matchAll(/\S+/g)) out.push({ text: m[0], frameId: item.id, line, from: m.index ?? 0, to: (m.index ?? 0) + m[0].length });
      line += 1;
    }
  }
  return out;
}

/** The text of each drawn line of each readable frame on the page, so a highlighter can find the frame in the page it is drawn in. */
export function pageLines(design: PageLike, pageId: string, flow: BookFlow | undefined): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const item of readableFrames(design, pageId)) {
    const view = flow?.get(item.id);
    if (view) out.set(item.id, view.columns.flat().map((l) => l.text));
  }
  return out;
}
