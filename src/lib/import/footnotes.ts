/**
 * Footnotes for the text book (roadmap C2). Pure helpers, no DOM.
 *
 * - Word gives a reference as "text[1]" in the body and the note as a line "[1] the note" near the end.
 *   `extractNotes` pulls the note lines out of the paragraphs (only when the number is also used in the text,
 *   so a paragraph that merely starts with "[1]" stays), `markRefs` turns each "[n]" into a marked number.
 * - A marked number is the digits between two U+2060 (word joiner) characters. The joiner has no width, so the
 *   flow engine measures the digits like any letters and keeps them in the word; `FlowedFrame` draws what sits
 *   between two joiners small and raised. Editor, flip book and print all draw frames the same way, so they agree.
 *   (Unicode superscript digits are not used: the web fonts only carry the first four.)
 * - `settleNotes` finds the page of each reference with the real flow, reserves room at the foot of that page and
 *   flows again, until the pages stop moving. See docs/text-book.md.
 */
import type { DocParagraph } from "./docx";

export const FN = "\u2060";
export const marker = (n: number): string => `${FN}${n}${FN}`;

/** The text in pieces: the odd pieces between two joiners are the raised numbers. */
export function splitMarked(text: string): { text: string; sup: boolean }[] {
  if (!text.includes(FN)) return [{ text, sup: false }];
  return text.split(FN).map((t, i) => ({ text: t, sup: i % 2 === 1 })).filter((p) => p.text.length > 0);
}

/** Reference numbers in a piece of text, in order, each once. */
export function refsIn(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(new RegExp(`${FN}(\\d+)${FN}`, "g"))) { const n = Number(m[1]); if (!out.includes(n)) out.push(n); }
  return out;
}

/** The text with the joiners removed: what a plain reader (a search, a copy) sees. */
export const plainOf = (text: string): string => text.split(FN).join("");

export interface NoteSplit { paragraphs: DocParagraph[]; notes: Map<number, string> }

/** Takes the "[n] note" lines out of the paragraphs. A line counts as a note only when "[n]" was used in the words before it. */
export function extractNotes(paragraphs: readonly DocParagraph[]): NoteSplit {
  const notes = new Map<number, string>();
  const seen = new Set<number>();
  const kept: DocParagraph[] = [];
  for (const p of paragraphs) {
    const note = p.kind === "body" ? /^\[(\d+)\]\s+(\S[\s\S]*)$/.exec(p.text) : null;
    if (note && seen.has(Number(note[1])) && !notes.has(Number(note[1]))) { notes.set(Number(note[1]), note[2]!.trim()); continue; }
    if (p.kind === "body" || p.kind === "quote" || p.kind === "list") for (const m of p.text.matchAll(/\S\[(\d+)\]/g)) seen.add(Number(m[1]));
    kept.push(p);
  }
  return { paragraphs: kept, notes };
}

/** "[n]" becomes a marked number when there is a note n; anything else stays as typed. */
export const markRefs = (text: string, notes: ReadonlyMap<number, string>): string =>
  text.replace(/\[(\d+)\]/g, (whole, d: string) => (notes.has(Number(d)) ? marker(Number(d)) : whole));

/** A note as it is set at the foot of a page: the raised number, a space, the words. */
export const noteLine = (n: number, text: string): string => `${marker(n)} ${text}`;

export interface SettleInput {
  /** The words on each page when the given room (page heights, same units as the other numbers) is kept free at the foot of each page. */
  flowPages: (reserve: readonly number[]) => string[];
  /** Height of the notes block for these notes (0 for none), the thin rule and its space included. */
  noteHeight: (nums: readonly number[]) => number;
  /** Height of a page's whole text area. A note taller than half of it is moved to the next page, and a page never gives more than half of it to notes. */
  areaHeight: number;
}

export interface Settled {
  /** The notes at the foot of each page, in reference order. May be longer than the text when a long note spills past the last page. */
  pageNotes: number[][];
  /** Room kept free at the foot of each page. */
  reserve: number[];
  /** Notes that were moved to a later page than their reference. */
  moved: number[];
  /** Pages used: the text's pages, or one more when a note had to go after the last page. */
  pages: number;
}

function assign(texts: readonly string[], input: SettleInput): { pageNotes: number[][]; moved: number[] } {
  const cap = input.areaHeight / 2;
  const moved = new Set<number>();
  const pageNotes: number[][] = [];
  let carry: number[] = [];
  for (let i = 0; i < texts.length || carry.length; i++) {
    const own = i < texts.length ? refsIn(texts[i]!) : [];
    const here = [...carry, ...own.filter((n) => !carry.includes(n))];
    carry = [];
    const chosen: number[] = [];
    for (const n of here) {
      const long = input.noteHeight([n]) > cap;
      if (long && !moved.has(n) && own.includes(n)) { moved.add(n); carry.push(n); continue; }
      if (chosen.length === 0 || input.noteHeight([...chosen, n]) <= cap) chosen.push(n);
      else { moved.add(n); carry.push(n); }
    }
    pageNotes.push(chosen);
  }
  return { pageNotes, moved: [...moved].sort((a, b) => a - b) };
}

export function settleNotes(input: SettleInput): Settled {
  let reserve: number[] = [];
  let texts = input.flowPages(reserve);
  let result = assign(texts, input);
  for (let round = 0; round < 12; round++) {
    const needed = result.pageNotes.map((nums) => (nums.length ? input.noteHeight(nums) : 0));
    const merged = Array.from({ length: Math.max(needed.length, reserve.length) }, (_, i) => Math.max(needed[i] ?? 0, reserve[i] ?? 0));
    if (merged.length === reserve.length && merged.every((v, i) => v === reserve[i])) break;
    reserve = merged;
    texts = input.flowPages(reserve);
    result = assign(texts, input);
  }
  const pageNotes = result.pageNotes;
  while (pageNotes.length && !pageNotes[pageNotes.length - 1]!.length && pageNotes.length > texts.length) pageNotes.pop();
  return { pageNotes, reserve: reserve.slice(0, Math.max(texts.length, pageNotes.length)), moved: result.moved, pages: Math.max(texts.length, pageNotes.length) };
}
