import { describe, expect, it } from "vitest";
import { flowStory, type FlowFont, type FlowFrameIn, type Measure } from "./flow";

/** Every letter is half the font size wide, so a size 2 font makes a letter 1 cqw wide. */
const measure: Measure = (text, font) => text.length * font.size * 0.5;
const font: FlowFont = { family: "Test", weight: 400, italic: false, size: 2, tracking: 0, uppercase: false };
const frame = (id: string, w: number, h: number, extra: Partial<FlowFrameIn> = {}): FlowFrameIn =>
  ({ id, w, h, columns: 1, gap: 2, font, leading: 1, paragraphGap: 0, ...extra });
const words = (n: number) => Array.from({ length: n }, (_, i) => `w${String(i).padStart(3, "0")}`).join(" ");

describe("flowStory", () => {
  it("breaks a story into lines that fit the column", () => {
    const r = flowStory("aaa bbb ccc ddd", [frame("a", 7, 20)], measure);
    expect(r.frames[0]!.columns[0]!.map((l) => l.text)).toEqual(["aaa bbb", "ccc ddd"]);
    expect(r.overflowed).toBe(false);
  });

  it("moves overflow into the next frame, in order, with nothing lost or repeated", () => {
    const story = words(40);
    const r = flowStory(story, [frame("a", 12, 8), frame("b", 12, 8), frame("c", 12, 40)], measure);
    expect(r.frames.map((f) => f.id)).toEqual(["a", "b", "c"]);
    expect(r.frames[0]!.lineCount).toBe(4);
    expect(r.frames[1]!.lineCount).toBe(4);
    expect(r.frames.map((f) => f.text).join(" ").replace(/\s+/g, " ").trim()).toBe(story);
    expect(r.overflowed).toBe(false);
  });

  it("reports what does not fit when nothing is linked", () => {
    const r = flowStory(words(40), [frame("a", 12, 8)], measure);
    expect(r.overflowed).toBe(true);
    expect(r.frames[0]!.text.split(" ").length + r.overflow.split(" ").length).toBe(40);
    expect(r.overflow.startsWith("w")).toBe(true);
  });

  it("updates the flow when a frame gets smaller or bigger", () => {
    const story = words(30);
    const big = flowStory(story, [frame("a", 12, 40), frame("b", 12, 40)], measure);
    const small = flowStory(story, [frame("a", 12, 8), frame("b", 12, 40)], measure);
    expect(big.frames[1]!.lineCount).toBe(0);
    expect(small.frames[1]!.lineCount).toBeGreaterThan(0);
    expect(small.frames[0]!.text.length).toBeLessThan(big.frames[0]!.text.length);
  });

  it("fills columns left to right before the next frame", () => {
    const r = flowStory(words(24), [frame("a", 26, 8, { columns: 2, gap: 2 }), frame("b", 26, 40)], measure);
    const [c1, c2] = r.frames[0]!.columns;
    expect(c1!.length).toBe(4);
    expect(c2!.length).toBe(4);
    expect(r.frames[0]!.columnW).toBe(12);
    expect(r.frames[1]!.lineCount).toBeGreaterThan(0);
  });

  it("breaks a word at a soft hyphen and ends the line with a hyphen", () => {
    const r = flowStory("aa photo­graph", [frame("a", 9, 20)], measure);
    const lines = r.frames[0]!.columns[0]!;
    expect(lines[0]).toMatchObject({ text: "aa photo", hyphen: true });
    expect(lines[1]!.text).toBe("graph");
    expect(r.frames[0]!.text).toBe("aa photograph");
  });

  it("does not break at a soft hyphen when the whole word fits", () => {
    const r = flowStory("photo­graph", [frame("a", 20, 20)], measure);
    expect(r.frames[0]!.columns[0]).toEqual([{ text: "photograph", hyphen: false, paraEnd: true, gapBefore: false }]);
  });

  it("cuts a word that is wider than the column so no text is lost", () => {
    const r = flowStory("abcdefghij", [frame("a", 4, 20)], measure);
    expect(r.frames[0]!.columns[0]!.map((l) => l.text)).toEqual(["abcd", "efgh", "ij"]);
    expect(r.overflowed).toBe(false);
  });

  it("starts a paragraph on every line break and leaves a gap between paragraphs", () => {
    const r = flowStory("aa bb\ncc dd", [frame("a", 20, 20, { paragraphGap: 0.5 })], measure);
    const lines = r.frames[0]!.columns[0]!;
    expect(lines.map((l) => [l.text, l.paraEnd, l.gapBefore])).toEqual([["aa bb", true, false], ["cc dd", true, true]]);
    expect(r.frames[0]!.text).toBe("aa bb\ncc dd");
  });

  it("does not put a paragraph gap at the top of a column", () => {
    const r = flowStory("aa\nbb", [frame("a", 20, 2, { paragraphGap: 0.5 }), frame("b", 20, 20)], measure);
    expect(r.frames[1]!.columns[0]![0]!.gapBefore).toBe(false);
  });

  it("counts the paragraph gap when it works out how many lines fit", () => {
    const tight = flowStory("a\nb\nc", [frame("a", 20, 6, { paragraphGap: 0 })], measure);
    const gappy = flowStory("a\nb\nc", [frame("a", 20, 6, { paragraphGap: 1 })], measure);
    expect(tight.overflowed).toBe(false);
    expect(gappy.overflowed).toBe(true);
  });

  it("measures capitals when the font is set in capitals", () => {
    const wide: Measure = (t) => (t === t.toUpperCase() ? t.length * 2 : t.length);
    const r = flowStory("aaaa bbbb", [frame("a", 9, 20, { font: { ...font, uppercase: true } })], wide);
    expect(r.frames[0]!.columns[0]!.map((l) => l.text)).toEqual(["aaaa", "bbbb"]);
  });

  it("copes with an empty story, no frames, and a frame too small for one line", () => {
    expect(flowStory("", [frame("a", 10, 10)], measure)).toMatchObject({ overflowed: false, overflow: "" });
    expect(flowStory("hello", [], measure).overflowed).toBe(true);
    const tiny = flowStory("hello world", [frame("a", 10, 1)], measure);
    expect(tiny.frames[0]!.lineCount).toBe(0);
    expect(tiny.overflow).toBe("hello world");
  });

  it("gives the same lines for the same input (editor, flip book and print agree)", () => {
    const frames = [frame("a", 20, 10, { columns: 2 }), frame("b", 20, 10)];
    expect(flowStory(words(60), frames, measure)).toEqual(flowStory(words(60), frames, measure));
  });
});
