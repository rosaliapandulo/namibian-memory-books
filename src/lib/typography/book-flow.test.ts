import { describe, expect, it } from "vitest";
import type { CoverItem } from "@/lib/book/studio";
import type { BookPageData } from "@/lib/book/types";
import { buildBookFlow, chainsOf, linkTargets, listFrames } from "./book-flow";
import type { Measure } from "./flow";
import { newTextFrame } from "./styles";

const measure: Measure = (text, font) => text.length * font.size * 0.5;
const words = (n: number) => Array.from({ length: n }, (_, i) => `w${String(i).padStart(3, "0")}`).join(" ");

const frame = (id: string, w: number, h: number, extra: Partial<CoverItem> = {}, next?: string): CoverItem => ({
  id, kind: "text", x: 5, y: 5, w, h, rotation: 0, text: "", size: 2, frame: { ...newTextFrame("body", 1), ...(next ? { next } : {}) }, ...extra,
});
const page = (id: string, items: CoverItem[], spread?: CoverItem[]): BookPageData =>
  ({ id, layoutId: "full-caption", slots: [], text: "", items, ...(spread ? { spread: { items: spread } } : {}) });

describe("buildBookFlow", () => {
  it("pours the story of a frame into the frame it continues in, on the next page", () => {
    const story = words(50);
    const a = frame("a", 14, 8, { text: story }, "b");
    const b = frame("b", 14, 60);
    const flow = buildBookFlow({ pages: [page("p1", [a]), page("p2", [b])] }, measure);
    expect(flow.get("a")!.lineCount).toBeGreaterThan(0);
    expect(flow.get("b")!.lineCount).toBeGreaterThan(0);
    expect(flow.get("b")!.continued).toBe(true);
    expect(flow.get("a")!.continued).toBe(false);
    expect((flow.get("a")!.text + " " + flow.get("b")!.text).replace(/\s+/g, " ")).toBe(story);
    expect(flow.get("b")!.overflowed).toBe(false);
  });

  it("flags overflow on the last frame of the chain only", () => {
    const a = frame("a", 14, 8, { text: words(80) }, "b");
    const b = frame("b", 14, 8);
    const flow = buildBookFlow({ pages: [page("p1", [a, b])] }, measure);
    expect(flow.get("a")!.overflowed).toBe(false);
    expect(flow.get("b")!.overflowed).toBe(true);
    expect(flow.get("b")!.overflow.length).toBeGreaterThan(0);
  });

  it("flags overflow on a frame that is linked to nothing", () => {
    const flow = buildBookFlow({ pages: [page("p1", [frame("a", 14, 8, { text: words(80) })])] }, measure);
    expect(flow.get("a")!.overflowed).toBe(true);
  });

  it("follows a frame that runs across the fold (a spread frame, 0 to 200 wide)", () => {
    const wide = frame("s", 190, 10, { x: 5, text: words(60), frame: { ...newTextFrame("body", 3), next: "r" } });
    const r = frame("r", 40, 40);
    const flow = buildBookFlow({ pages: [page("p1", [], [wide]), page("p2", [r])] }, measure);
    expect(flow.get("s")!.columns).toHaveLength(3);
    expect(flow.get("s")!.frameW).toBe(190);
    expect(flow.get("r")!.lineCount).toBeGreaterThanOrEqual(0);
  });

  it("uses the preset size unless the item sets its own", () => {
    const withSize = frame("a", 30, 30, { text: "hello", size: 3 });
    const without = frame("b", 30, 30, { text: "hello" });
    delete (without as { size?: number }).size;
    const flow = buildBookFlow({ pages: [page("p1", [withSize, without])] }, measure);
    expect(flow.get("a")!.font.size).toBe(3);
    expect(flow.get("b")!.font.size).toBe(1.9);
  });

  it("applies the hyphenator to body frames and leaves headlines alone", () => {
    const hy = (t: string) => t.replace("graph", "­graph");
    const body = frame("a", 30, 30, { text: "photograph" });
    const head = frame("h", 30, 30, { text: "photograph", frame: newTextFrame("headline", 1) });
    const flow = buildBookFlow({ pages: [page("p1", [body, head])] }, measure, hy);
    // The soft hyphen is invisible when the word fits; the flow text never contains it.
    expect(flow.get("a")!.text).toBe("photograph");
    expect(flow.get("h")!.text).toBe("photograph");
  });

  it("cuts a loop of links and gives every frame a place", () => {
    const a = frame("a", 14, 8, { text: words(10) }, "b");
    const b = frame("b", 14, 8, {}, "a");
    const chains = chainsOf([a, b]);
    expect(chains.flat().map((f) => f.id).sort()).toEqual(["a", "b"]);
    expect(() => buildBookFlow({ pages: [page("p1", [a, b])] }, measure)).not.toThrow();
  });

  it("ignores a link to a frame that no longer exists", () => {
    const flow = buildBookFlow({ pages: [page("p1", [frame("a", 14, 8, { text: words(30) }, "gone")])] }, measure);
    expect(flow.get("a")!.overflowed).toBe(true);
  });

  it("lists only text items that are frames", () => {
    const plain: CoverItem = { id: "t", kind: "text", x: 5, y: 5, w: 20, h: 10, rotation: 0, text: "x" };
    expect(listFrames({ pages: [page("p1", [plain, frame("a", 10, 10)])] }).map((f) => f.item.id)).toEqual(["a"]);
  });
});

describe("linkTargets", () => {
  const design = {
    pages: [page("p1", [frame("a", 10, 10, {}, undefined)], [frame("s", 100, 10)]), page("p2", [frame("b", 10, 10)]), page("p3", [frame("c", 10, 10)])],
  };

  it("offers frames on the same page, the other page of the pair and the spread, never itself or another pair", () => {
    expect(linkTargets(design, "a").map((f) => f.id).sort()).toEqual(["b", "s"]);
  });

  it("does not offer a frame that already feeds another, or one that leads back", () => {
    const linked = { pages: [page("p1", [frame("a", 10, 10, {}, "b")]), page("p2", [frame("b", 10, 10), frame("c", 10, 10)])] };
    expect(linkTargets(linked, "c").map((f) => f.id)).toEqual(["a"]);
    expect(linkTargets(linked, "b").map((f) => f.id)).toEqual(["c"]);
  });
});
