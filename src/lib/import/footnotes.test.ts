import { describe, expect, it } from "vitest";
import { extractNotes, FN, markRefs, marker, noteLine, plainOf, refsIn, settleNotes, splitMarked } from "./footnotes";

describe("note lines and references", () => {
  const paras = [
    { kind: "body" as const, text: "He walked on[1] and then ran[2]." },
    { kind: "body" as const, text: "[3] this starts with a number but is not a note" },
    { kind: "body" as const, text: "[1] First note" },
    { kind: "body" as const, text: "[2] Second note" },
  ];
  it("takes the note lines out, only for numbers used in the words", () => {
    const { paragraphs, notes } = extractNotes(paras);
    expect([...notes]).toEqual([[1, "First note"], [2, "Second note"]]);
    expect(paragraphs.map((p) => p.text)).toEqual([paras[0]!.text, paras[1]!.text]);
  });
  it("marks a reference only when its note exists", () => {
    const notes = new Map([[1, "x"]]);
    expect(markRefs("a[1] b[2]", notes)).toBe(`a${FN}1${FN} b[2]`);
  });
  it("splits marked text into plain and raised pieces, and reads the numbers", () => {
    const t = `end${marker(12)} then${marker(3)}.`;
    expect(splitMarked(t)).toEqual([{ text: "end", sup: false }, { text: "12", sup: true }, { text: " then", sup: false }, { text: "3", sup: true }, { text: ".", sup: false }]);
    expect(refsIn(t)).toEqual([12, 3]);
    expect(plainOf(t)).toBe("end12 then3.");
    expect(splitMarked("plain")).toEqual([{ text: "plain", sup: false }]);
    expect(noteLine(4, "Text")).toBe(`${marker(4)} Text`);
  });
});

/** A page model: 10 height units per page, one per word; a word "n" followed by "@k" carries reference k. */
function model(words: string[], noteH: (nums: readonly number[]) => number) {
  const flowPages = (reserve: readonly number[]): string[] => {
    const pages: string[] = [];
    let i = 0;
    for (let p = 0; i < words.length; p++) {
      const room = Math.max(1, Math.floor(10 - (reserve[p] ?? 0)));
      pages.push(words.slice(i, i + room).join(" "));
      i += room;
    }
    return pages;
  };
  return { flowPages, noteHeight: (nums: readonly number[]) => (nums.length ? noteH(nums) : 0), areaHeight: 10 };
}
const w = (n: number, refs: Record<number, number> = {}) => Array.from({ length: n }, (_, i) => `w${i}${refs[i] ? marker(refs[i]!) : ""}`);

describe("settleNotes", () => {
  it("puts each note on the page of its reference and leaves room for it", () => {
    const r = settleNotes(model(w(30, { 2: 1, 14: 2 }), (nums) => nums.length * 1.5));
    expect(r.pageNotes.map((p) => p.join())).toEqual(["1", "2", "", ""]);
    expect(r.reserve[0]).toBe(1.5);
    expect(r.reserve[1]).toBe(1.5);
    expect(r.moved).toEqual([]);
  });
  it("follows a reference that the reserved room pushes to the next page", () => {
    // Words 0 to 9 fill page 1; a note of 3 units shrinks it, so the reference at word 9 moves to page 2.
    const r = settleNotes(model(w(20, { 9: 1 }), () => 3));
    expect(r.pageNotes[0]).toEqual([]);
    expect(r.pageNotes[1]).toEqual([1]);
  });
  it("moves a note longer than half a page to the next page, whole, and says so", () => {
    const r = settleNotes(model(w(30, { 3: 1 }), (nums) => nums.length * 6));
    expect(r.moved).toEqual([1]);
    expect(r.pageNotes[0]).toEqual([]);
    expect(r.pageNotes[1]).toEqual([1]);
  });
  it("adds a page when the long note belongs to the last page", () => {
    const r = settleNotes(model(w(6, { 3: 1 }), () => 6));
    expect(r.pages).toBe(2);
    expect(r.pageNotes[1]).toEqual([1]);
  });
  it("gives a page no more than half its height to notes; the rest carry on", () => {
    const r = settleNotes(model(w(30, { 1: 1, 2: 2, 3: 3 }), (nums) => nums.length * 2));
    expect(r.pageNotes[0]).toEqual([1, 2]);
    expect(r.pageNotes[1]).toEqual([3]);
    for (const nums of r.pageNotes) expect(nums.length * 2).toBeLessThanOrEqual(5);
    expect(r.moved).toEqual([3]);
  });
  it("needs no room when there are no notes", () => {
    const r = settleNotes(model(w(15), () => 2));
    expect(r.reserve.every((v) => v === 0)).toBe(true);
    expect(r.pages).toBe(2);
  });
});
