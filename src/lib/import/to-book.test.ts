import { describe, expect, it } from "vitest";
import type { StudioDesign } from "@/lib/book/studio";
import type { BookPageData } from "@/lib/book/types";
import { buildBookFlow, listFrames } from "@/lib/typography/book-flow";
import type { Measure } from "@/lib/typography/flow";
import { htmlToDoc } from "./docx";
import { firstFreePage, isEmptyPage, planImport, summaryLine, toUnits } from "./to-book";

const measure: Measure = (text, font) => text.length * font.size * 0.5;
const counter = () => { let n = 0; return () => `id-${++n}`; };
const blank = (i: number): BookPageData => ({ id: `p${i}`, layoutId: "full-caption", slots: [{ imageId: null, crop: { x: 50, y: 50, zoom: 1 } }], text: "" });
const photo = (i: number): BookPageData => ({ ...blank(i), slots: [{ imageId: `img${i}`, crop: { x: 50, y: 50, zoom: 1 } }] });
const book = (pages: BookPageData[], extra: Partial<StudioDesign> = {}) => ({ version: 1, binding: "softcover", pages, ...extra }) as unknown as StudioDesign;
const starter = (n = 20) => Array.from({ length: n }, (_, i) => blank(i));
const sentence = "The road ran straight across the gravel plain toward the dunes and nobody spoke.";
const para = (n: number) => Array.from({ length: n }, () => sentence).join(" ");
const html = (chapters: number, parasPerChapter: number) =>
  `<h1 class="doc-title">Our Year</h1>` + Array.from({ length: chapters }, (_, c) => `<h1>Chapter ${c + 1}</h1>` + Array.from({ length: parasPerChapter }, () => `<p>${para(4)}</p>`).join("")).join("");
const opts = { columns: 1 as const, size: "body" as const };

const overflowing = (d: StudioDesign, hy?: (t: string) => string) => [...buildBookFlow(d, measure, hy).values()].filter((v) => v.overflowed).length;

describe("toUnits", () => {
  it("makes a title page and a unit per chapter heading, and keeps smaller headings in the text", () => {
    const u = toUnits(htmlToDoc(`<h1 class="doc-title">T</h1><h1>A</h1><p>x</p><h2>Sub</h2><p>y</p><h1>B</h1><p>z</p>`));
    expect(u.map((x) => x.opener?.text)).toEqual(["T", "A", "B"]);
    expect(u[1]!.body).toEqual(["x", "Sub", "y"]);
  });
  it("treats a lone first heading above smaller headings as the title", () => {
    const u = toUnits(htmlToDoc(`<h1>My Story</h1><h2>One</h2><p>x</p><h2>Two</h2><p>y</p>`));
    expect(u.map((x) => x.opener?.text)).toEqual(["My Story", "One", "Two"]);
  });
  it("keeps words with no heading as one unit with no headline", () => {
    expect(toUnits(htmlToDoc(`<p>a</p><p>b</p>`))).toEqual([{ body: ["a", "b"] }]);
  });
});

describe("planImport", () => {
  const doc = htmlToDoc(html(3, 6));

  it("starts after the last page with content and reuses empty pages", () => {
    const pages = [photo(0), photo(1), { ...blank(2), text: "Hello" }, ...starter(17).map((p, i) => ({ ...p, id: `e${i}` }))];
    const d = book(pages);
    const plan = planImport(d, doc, opts, { measure, makeId: counter() });
    expect(plan.firstPageIndex).toBe(3);
    expect(plan.design.pages.slice(0, 3)).toEqual(pages.slice(0, 3));
    expect(plan.design.pages[3]!.id).toBe("e0");
    expect(plan.pagesAdded).toBe(0);
    expect(plan.pagesUsed).toBe(plan.pagesNeeded);
    expect(plan.fits).toBe(true);
    expect(overflowing(plan.design)).toBe(0);
    expect(d.pages).toBe(pages);
  });

  it("makes a headline per chapter, links the frames in order and flows without overflow", () => {
    const plan = planImport(book(starter()), doc, opts, { measure, makeId: counter() });
    const frames = listFrames(plan.design);
    expect(frames.filter((f) => f.item.frame?.preset?.startsWith("book-") && f.item.frame.preset !== "book-body").map((f) => f.item.text)).toEqual(["Our Year", "Chapter 1", "Chapter 2", "Chapter 3"]);
    const bodies = frames.filter((f) => f.item.frame?.preset === "book-body");
    expect(bodies[0]!.pageIndex).toBe(1);
    expect(bodies.filter((f) => f.item.text)).toHaveLength(3);
    for (const f of bodies) if (f.item.frame!.next) expect(bodies.find((g) => g.item.id === f.item.frame!.next)!.pageIndex).toBe(f.pageIndex + 1);
    expect(overflowing(plan.design)).toBe(0);
    expect(plan.wordsPlaced).toBe(plan.words);
  });

  it("is deterministic", () => {
    const a = planImport(book(starter()), doc, opts, { measure, makeId: counter() });
    const b = planImport(book(starter()), doc, opts, { measure, makeId: counter() });
    expect(a.design).toEqual(b.design);
  });

  it("adds pages two at a time when the book has no empty pages left", () => {
    const full = Array.from({ length: 20 }, (_, i) => photo(i));
    const plan = planImport(book(full), doc, opts, { measure, makeId: counter() });
    expect(plan.firstPageIndex).toBe(20);
    expect(plan.pagesAdded % 2).toBe(0);
    expect(plan.design.pages.length).toBe(20 + plan.pagesAdded);
    expect(plan.design.pages.slice(0, 20)).toEqual(full);
  });

  it("keeps the rest out, with a plain warning, when the book is nearly full", () => {
    const pages = [...Array.from({ length: 96 }, (_, i) => photo(i)), ...starter(4).map((p, i) => ({ ...p, id: `t${i}` }))];
    const plan = planImport(book(pages), htmlToDoc(html(3, 40)), opts, { measure, makeId: counter() });
    expect(plan.fits).toBe(false);
    expect(plan.design.pages.length).toBe(100);
    expect(plan.pagesUsed).toBeLessThanOrEqual(4);
    expect(plan.warning).toMatch(/^This story needs about \d+ pages; the book can hold 4 more\. The rest was kept out; you can add pages and import again\.$/);
    expect(plan.wordsPlaced).toBeLessThan(plan.words);
    expect(overflowing(plan.design)).toBe(0);
  });

  it("changes nothing when the book is full", () => {
    const d = book(Array.from({ length: 100 }, (_, i) => photo(i)));
    const plan = planImport(d, doc, opts, { measure, makeId: counter() });
    expect(plan.design).toBe(d);
    expect(plan.pagesUsed).toBe(0);
    expect(plan.fits).toBe(false);
  });

  it("two columns hold the same words, and large text needs more pages", () => {
    const long = htmlToDoc(`<p>${para(80)}</p>`.repeat(6));
    const one = planImport(book(starter()), long, opts, { measure, makeId: counter() });
    const two = planImport(book(starter()), long, { columns: 2, size: "body" }, { measure, makeId: counter() });
    const big = planImport(book(starter()), long, { columns: 1, size: "large" }, { measure, makeId: counter() });
    expect(one.wordsPlaced).toBe(long.words);
    expect(two.wordsPlaced).toBe(long.words);
    expect(listFrames(two.design).every((f) => f.item.frame!.columns === 2)).toBe(true);
    expect(big.pagesNeeded).toBeGreaterThan(one.pagesNeeded);
    expect(overflowing(big.design)).toBe(0);
    expect(overflowing(two.design)).toBe(0);
  });

  it("plans with the same hyphenation the book will use, and stores plain text", () => {
    const hy = (t: string) => t.replace(/\b(\w{4})(\w{4,})\b/g, "$1­$2");
    const plan = planImport(book(starter()), doc, opts, { measure, hyphenate: hy, makeId: counter() });
    expect(overflowing(plan.design, hy)).toBe(0);
    expect(plan.design.pages.flatMap((p) => p.items ?? []).every((i) => !(i.text ?? "").includes("­"))).toBe(true);
  });
});

describe("page helpers and the summary line", () => {
  it("knows empty pages and the first free page", () => {
    expect(isEmptyPage(blank(0))).toBe(true);
    expect(isEmptyPage(photo(0))).toBe(false);
    expect(firstFreePage([photo(0), blank(1), photo(2), blank(3)])).toBe(3);
    expect(firstFreePage(starter(4))).toBe(0);
  });
  it("words the question as the customer reads it", () => {
    const plan = planImport(book(starter()), htmlToDoc(html(3, 6)), opts, { measure, makeId: counter() });
    expect(summaryLine(plan)).toMatch(/^Add [\d,]+ words as about \d+ pages after your last used page\? You can undo this\.$/);
  });
});

describe("planImport with footnotes", () => {
  const withNotes = (count: number, noteWords = 6) => {
    const paras = Array.from({ length: 8 }, (_, i) => `<p>${para(3)}${i < count ? `<sup><a href="#footnote-${i + 1}" id="footnote-ref-${i + 1}">[${i + 1}]</a></sup>` : ""}</p>`).join("");
    const notes = Array.from({ length: count }, (_, i) => `<li id="footnote-${i + 1}"><p>${Array.from({ length: noteWords }, (_, k) => `word${k}`).join(" ")} <a href="#footnote-ref-${i + 1}">↑</a></p></li>`).join("");
    return htmlToDoc(`<h1 class="doc-title">Notes Book</h1><h1>One</h1>${paras}<ol>${notes}</ol>`);
  };
  const pageOfRef = (d: StudioDesign, n: number) => {
    const flow = buildBookFlow(d, measure);
    return d.pages.findIndex((p) => (p.items ?? []).some((i) => i.frame?.preset === "book-body" && (flow.get(i.id)?.text ?? "").includes(`\u2060${n}\u2060`)));
  };
  const view = (d: StudioDesign) => buildBookFlow(d, measure);

  it("places each note at the foot of the page that holds its number, with a rule, and nothing overflows", () => {
    const plan = planImport(book(starter()), withNotes(6), opts, { measure, makeId: counter() });
    expect(plan.notes).toMatchObject({ count: 6, mode: "page" });
    const flow = view(plan.design);
    const seen: number[] = [];
    plan.design.pages.forEach((p, pageIndex) => {
      const items = p.items ?? [];
      const noteFrame = items.find((i) => i.frame?.preset === "book-footnote");
      const body = items.find((i) => i.frame?.preset === "book-body");
      if (!noteFrame) return;
      expect(items.some((i) => i.kind === "decoration" && i.decoration === "line")).toBe(true);
      const nums = [...(noteFrame.text ?? "").matchAll(/\u2060(\d+)\u2060 /g)].map((m) => Number(m[1]));
      for (const n of nums) { expect(pageOfRef(plan.design, n)).toBe(pageIndex); seen.push(n); }
      // The words end above the rule; the notes sit at the foot and fit their frame.
      if (body) expect(body.y + body.h).toBeLessThanOrEqual(noteFrame.y);
      expect(noteFrame.y + noteFrame.h).toBeLessThanOrEqual(88.01);
      expect(flow.get(noteFrame.id)!.overflowed).toBe(false);
    });
    expect(seen.sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(overflowing(plan.design)).toBe(0);
    expect(plan.wordsPlaced).toBe(plan.words);
  });

  it("keeps the note lines out of the story text and the numbers marked", () => {
    const plan = planImport(book(starter()), withNotes(2), opts, { measure, makeId: counter() });
    const text = plan.design.pages.flatMap((p) => p.items ?? []).filter((i) => i.frame?.preset === "book-body").map((i) => i.text).join("\n");
    expect(text).not.toMatch(/\[\d\]/);
    expect(text).toContain("\u20601\u2060");
  });

  it("moves a note longer than half a page whole to the next page, and says so", () => {
    const plan = planImport(book(starter()), withNotes(1, 400), opts, { measure, makeId: counter() });
    expect(plan.notes.messages.join(" ")).toMatch(/placed whole on the next page/);
    const idx = plan.design.pages.findIndex((p) => (p.items ?? []).some((i) => i.frame?.preset === "book-footnote"));
    expect(idx).toBeGreaterThan(pageOfRef(plan.design, 1));
    expect(overflowing(plan.design)).toBe(0);
  });

  it("sets all notes in a final Notes chapter when asked", () => {
    const plan = planImport(book(starter()), withNotes(3), { ...opts, notes: "end" }, { measure, makeId: counter() });
    const frames = listFrames(plan.design);
    expect(frames.some((f) => f.item.frame?.preset === "book-footnote")).toBe(false);
    const last = frames.filter((f) => f.item.frame?.preset === "book-chapter-title").pop()!;
    expect(last.item.text).toBe("Notes");
    expect(plan.notes).toMatchObject({ count: 3, mode: "end" });
    expect(plan.wordsPlaced).toBe(plan.words + 1); // the new heading "Notes"
    expect(overflowing(plan.design)).toBe(0);
  });

  it("leaves a document with no notes exactly as before", () => {
    const plan = planImport(book(starter()), htmlToDoc(html(2, 3)), opts, { measure, makeId: counter() });
    expect(plan.notes.count).toBe(0);
    expect(plan.design.pages.flatMap((p) => p.items ?? []).some((i) => i.frame?.preset === "book-footnote")).toBe(false);
  });
});

describe("planImport on a page that is not square", () => {
  it.each(["a5-landscape", "a5-portrait"] as const)("flows to the real frame height on %s, with notes at the foot and nothing cut", (sizeId) => {
    const paras = Array.from({ length: 12 }, (_, i) => `<p>${para(3)}${i % 3 === 1 ? `<sup><a href="#footnote-${i}" id="footnote-ref-${i}">[${i}]</a></sup>` : ""}</p>`).join("");
    const notes = [1, 4, 7, 10].map((i) => `<li id="footnote-${i}"><p>Note ${i} words here <a href="#footnote-ref-${i}">x</a></p></li>`).join("");
    const doc = htmlToDoc(`<h1>One</h1>${paras}<ol>${notes}</ol>`);
    const d = book(starter(40), { sizeId });
    const plan = planImport(d, doc, opts, { measure, makeId: counter() });
    expect(plan.notes.count).toBe(4);
    expect(overflowing(plan.design)).toBe(0);
    expect(plan.wordsPlaced).toBe(plan.words);
  });
});
