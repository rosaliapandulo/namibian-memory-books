import { describe, expect, it } from "vitest";
import type { StudioDesign } from "@/lib/book/studio";
import type { BookPageData } from "@/lib/book/types";
import { buildBookFlow } from "@/lib/typography/book-flow";
import type { FlowFont, Measure } from "@/lib/typography/flow";
import { addContents, contentsEntries, contentsLine, contentsPageIndex, isContentsItem, updateContents } from "./contents";
import { htmlToDoc } from "./docx";
import { planImport } from "./to-book";

const measure: Measure = (text, font) => text.length * font.size * 0.5;
const font: FlowFont = { family: "x", weight: 400, italic: false, size: 2, tracking: 0, uppercase: false };
const counter = () => { let n = 0; return () => `id-${++n}`; };
const blank = (i: number): BookPageData => ({ id: `p${i}`, layoutId: "full-caption", slots: [{ imageId: null, crop: { x: 50, y: 50, zoom: 1 } }], text: "" });
const book = (pages: BookPageData[]) => ({ version: 1, binding: "softcover", pages }) as unknown as StudioDesign;
const sentence = "The road ran straight across the gravel plain toward the dunes and nobody spoke.";
const html = (chapters: number) =>
  `<h1 class="doc-title">Our Year</h1>` + Array.from({ length: chapters }, (_, c) => `<h1>Chapter ${c + 1}</h1>` + Array.from({ length: 5 }, () => `<p>${Array.from({ length: 4 }, () => sentence).join(" ")}</p>`).join("")).join("");
const imported = (pages = 30) => planImport(book(Array.from({ length: pages }, (_, i) => blank(i))), htmlToDoc(html(4)), { columns: 1, size: "body" }, { measure, makeId: counter() }).design;
const env = { measure, makeId: counter() };

describe("contents entries", () => {
  it("lists the chapters with their real pages and leaves out the title page", () => {
    const d = imported();
    const entries = contentsEntries(d);
    expect(entries.map((e) => e.title)).toEqual(["Chapter 1", "Chapter 2", "Chapter 3", "Chapter 4"]);
    const pageOf = (title: string) => d.pages.findIndex((p) => (p.items ?? []).some((i) => i.text === title)) + 1;
    for (const e of entries) expect(e.page).toBe(pageOf(e.title));
    expect(entries[0]!.page).toBe(2);
    expect(entries.map((e) => e.page)).toEqual([...entries.map((e) => e.page)].sort((a, b) => a - b));
  });
  it("also lists section headings and the older headline style, in page order", () => {
    const d = imported();
    const p = d.pages[2]!;
    const items = (p.items ?? []).map((i) => (i.frame?.preset === "book-body" ? { ...i, frame: { ...i.frame, preset: "headline" as const } , text: "A headline", y: 40 } : i));
    const e = contentsEntries({ pages: d.pages.map((x, i) => (i === 2 ? { ...x, items } : x)) });
    expect(e.some((x) => x.title === "A headline" && x.page === 3)).toBe(true);
  });
});

describe("a contents line", () => {
  it("runs dots from the title to the page number and ends within one dot of the edge", () => {
    for (const [title, page, width] of [["Chapter 1", 3, 88], ["The long road home", 12, 70], ["A", 104, 40]] as const) {
      const line = contentsLine({ title, page }, width, measure, font);
      const w = measure(line, font);
      expect(w).toBeLessThanOrEqual(width);
      expect(w).toBeGreaterThan(width - measure(".", font) - 0.001);
      expect(line.startsWith(`${title} .`)).toBe(true);
      expect(line.endsWith(` ${page}`)).toBe(true);
    }
  });
  it("shortens a title that is too long and still ends in the number", () => {
    const line = contentsLine({ title: "A very long chapter title that cannot possibly fit on one short line", page: 7 }, 30, measure, font);
    expect(measure(line, font)).toBeLessThanOrEqual(30);
    expect(line).toContain("…");
    expect(line.endsWith(" 7")).toBe(true);
  });
});

describe("addContents", () => {
  it("adds one page after the title page with a heading and a line per chapter, with the numbers of the book as it will be", () => {
    const d = imported();
    const before = d.pages.length;
    const r = addContents(d, env);
    if (!r.ok) throw new Error(r.message);
    expect(r.pageIndex).toBe(1);
    expect(r.design.pages.length).toBeGreaterThanOrEqual(before);
    expect(r.entries.map((e) => e.page)).toEqual(contentsEntries(d).map((e) => e.page + 1));
    const page = r.design.pages[1]!;
    expect((page.items ?? []).map((i) => i.frame?.preset)).toEqual(["book-chapter-title", "book-list"]);
    expect((page.items ?? []).every(isContentsItem)).toBe(true);
    const list = page.items![1]!;
    const lines = list.text!.split("\n");
    expect(lines).toHaveLength(4);
    lines.forEach((l, i) => expect(l.endsWith(` ${r.entries[i]!.page}`)).toBe(true));
    // Each line is one line of text in the flow, and nothing overflows.
    const flow = buildBookFlow(r.design, measure);
    expect(flow.get(list.id)!.lineCount).toBe(4);
    expect(flow.get(list.id)!.overflowed).toBe(false);
    // The chapter pages really sit where the numbers say.
    for (const e of r.entries) expect((r.design.pages[e.page - 1]!.items ?? []).some((i) => i.text === e.title)).toBe(true);
    expect(contentsPageIndex(r.design)).toBe(1);
  });

  it("takes an empty page from the end so the page count stays", () => {
    const d = imported(30);
    const r = addContents(d, env);
    if (!r.ok) throw new Error(r.message);
    expect(r.design.pages.length).toBe(d.pages.length);
  });

  it("does not change any other page's content", () => {
    const d = imported();
    const r = addContents(d, env);
    if (!r.ok) throw new Error(r.message);
    d.pages.slice(0, 1).forEach((p, i) => expect(r.design.pages[i]).toBe(p));
    d.pages.slice(1, 8).forEach((p, i) => expect(r.design.pages[i + 2]).toBe(p));
  });

  it("refuses a second contents page and a book with no headings, in plain words", () => {
    const d = imported();
    const r = addContents(d, env);
    if (!r.ok) throw new Error(r.message);
    const again = addContents(r.design, env);
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.message).toMatch(/already has a contents page/);
    const none = addContents(book([blank(0), blank(1)]), env);
    expect(none.ok).toBe(false);
    if (!none.ok) expect(none.message).toMatch(/no chapter headings/);
  });

  it("says plainly when the book has no room for the page", () => {
    const full = imported(30);
    const stuffed = { ...full, pages: [...full.pages, ...Array.from({ length: 70 }, (_, i) => ({ ...blank(100 + i), slots: [{ imageId: `i${i}`, crop: { x: 50, y: 50, zoom: 1 } }] }))] } as StudioDesign;
    const r = addContents(stuffed, env);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/book is full/);
  });

  it("warns when the headings do not all fit on the page", () => {
    const many = Array.from({ length: 80 }, (_, i) => `<h1>Part ${i + 1}</h1><p>x</p>`).join("");
    const d = planImport(book(Array.from({ length: 100 }, (_, i) => blank(i))), htmlToDoc(`<h1 class="doc-title">Big</h1>${many}`), { columns: 1, size: "body" }, { measure, makeId: counter() }).design;
    const r = addContents(d, env);
    if (!r.ok) throw new Error(r.message);
    expect(r.warning).toMatch(/Only the first \d+ of 80 headings fit on one page/);
  });
});

describe("updateContents", () => {
  it("recomputes numbers after pages were added, changing only the contents list", () => {
    const added = addContents(imported(), env);
    if (!added.ok) throw new Error(added.message);
    const d = added.design;
    // The customer adds a page of their own before chapter 1 (an empty page at the front).
    const shifted = { ...d, pages: [d.pages[0]!, d.pages[1]!, blank(900), ...d.pages.slice(2, -1)] } as StudioDesign;
    const stale = contentsEntries(shifted).map((e) => e.page);
    const r = updateContents(shifted, env);
    if (!r.ok) throw new Error(r.message);
    expect(r.changed).toBe(true);
    expect(r.entries.map((e) => e.page)).toEqual(stale);
    const text = r.design.pages[1]!.items!.find((i) => i.frame?.preset === "book-list")!.text!;
    text.split("\n").forEach((l, i) => expect(l.endsWith(` ${stale[i]}`)).toBe(true));
    // Every page except the contents page is the very same object.
    r.design.pages.forEach((p, i) => { if (i !== 1) expect(p).toBe(shifted.pages[i]); });
    expect(r.design.pages[1]!.items!.map((i) => i.id)).toEqual(shifted.pages[1]!.items!.map((i) => i.id));
  });

  it("changes nothing when the numbers are already right, and says so", () => {
    const added = addContents(imported(), env);
    if (!added.ok) throw new Error(added.message);
    const r = updateContents(added.design, env);
    if (!r.ok) throw new Error(r.message);
    expect(r.changed).toBe(false);
    expect(r.design).toBe(added.design);
  });

  it("asks for a contents page first when there is none", () => {
    const r = updateContents(imported(), env);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/no contents page/);
  });
});
