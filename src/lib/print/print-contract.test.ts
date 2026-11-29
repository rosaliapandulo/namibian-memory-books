import { describe, expect, it } from "vitest";
import { DEFAULT_BLEED_MM } from "@/lib/book/print-spec";
import { PAGE_COUNTS, TRIMS } from "@/lib/book/trims";
import { addCoverItem, migrateStudio, newCoverItem, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { printedPagesFor } from "@/lib/catalog";
import { coverWrapSize, isAllowedPageCount, PRINT_CONTRACT, printedPageCountFor, spineWidthMm, trimFor } from "./contract";
import { effectiveDpi, estimateTextHeightMm, listPhotoPlacements, need, pageMm, rectMm, rotatedBounds } from "./geometry";
import { checkPrintContract, worstSeverity, type PrintIssue } from "./issues";

const IMAGES = { ok: { width: 4000, height: 3000 } };

/** A clean 20 page book: every page has a sharp photo and a short caption; the cover has a photo; no spine wording. */
function clean(overrides: Partial<StudioDesign> = {}): StudioDesign {
  const base = migrateStudio({ title: "", order: [], layouts: [], studio: undefined } as never);
  const pages = Array.from({ length: 20 }, () => ({ ...newStudioPage("full-caption", ["ok"]), text: "A day at the coast" }));
  return { ...base, front: { ...base.front, title: "", imageId: "ok", style: "photo" }, spine: { text: "" }, pages, ...overrides };
}
const rules = (issues: PrintIssue[]) => issues.map((i) => i.rule);
const withPage = (d: StudioDesign, index: number, patch: Partial<StudioDesign["pages"][number]>): StudioDesign => ({ ...d, pages: d.pages.map((p, i) => (i === index ? { ...p, ...patch } : p)) });

describe("print contract values", () => {
  it("is marked unconfirmed and has one bleed that matches the print page default", () => {
    expect(PRINT_CONTRACT.unconfirmed).toBe(true);
    expect(PRINT_CONTRACT.bleedMm).toBe(3);
    expect(PRINT_CONTRACT.bleedMm).toBe(DEFAULT_BLEED_MM);
    expect(PRINT_CONTRACT.safeMarginMm).toBe(5);
    expect(PRINT_CONTRACT.dpi).toEqual({ warnBelow: 150, blockBelow: 100, ideal: 300 });
    expect(PRINT_CONTRACT.minTextPt).toBe(7);
    expect(PRINT_CONTRACT.colour.mode).toBe("RGB");
  });
  it("holds the shop's trim sizes and page steps as data", () => {
    expect(PRINT_CONTRACT.trims.map((t) => [t.id, t.widthMm, t.heightMm])).toEqual([
      ["square-20", 200, 200], ["square-30", 300, 300], ["square-15", 150, 150], ["a5-portrait", 148, 210], ["a5-landscape", 210, 148],
    ]);
    for (const t of PRINT_CONTRACT.trims) {
      const data = TRIMS.find((x) => x.id === t.id)!;
      expect([t.widthMm, t.heightMm]).toEqual([data.widthMm, data.heightMm]);
      expect(Object.keys(t.pageCounts)).toEqual([...data.kinds]);
    }
    expect(trimFor("square-20").pageCounts).toEqual({ photo: PAGE_COUNTS.photo, children: PAGE_COUNTS.children });
    expect(trimFor("a5-portrait").pageCounts).toEqual({ children: [12, 16, 24, 32] });
    expect(PRINT_CONTRACT.unconfirmed).toBe(true);
    expect(trimFor("nonsense").id).toBe("square-20");
  });
  it("accepts page counts on the steps and rounds the rest up like the shop does", () => {
    expect([20, 30, 100].every((n) => isAllowedPageCount("square-20", n))).toBe(true);
    expect([0, 10, 21, 25, 110].some((n) => isAllowedPageCount("square-20", n))).toBe(false);
    for (const n of [0, 6, 20, 21, 30, 99, 100, 101]) expect(printedPageCountFor("square-30", n)).toBe(printedPagesFor(n));
  });
  it("takes 12, 16, 24 and 32 pages for a children's book on every trim, and only those", () => {
    for (const id of ["square-20", "square-30", "square-15", "a5-portrait", "a5-landscape"]) {
      expect([12, 16, 24, 32].every((n) => isAllowedPageCount(id, n, "children"))).toBe(true);
      expect([0, 8, 20, 28, 36].some((n) => isAllowedPageCount(id, n, "children"))).toBe(false);
      expect([0, 1, 12, 13, 17, 25, 32, 33].map((n) => printedPageCountFor(id, n, "children"))).toEqual([12, 12, 12, 16, 24, 32, 32, null]);
    }
    // a shape that cannot carry photo books answers with its own kind
    expect(printedPageCountFor("a5-landscape", 20)).toBe(24);
    expect(isAllowedPageCount("square-20", 12)).toBe(false);
  });
  it("works out the spine from the page count with the stated paper assumption", () => {
    expect(PRINT_CONTRACT.paper.assumption).toMatch(/unconfirmed/);
    expect(spineWidthMm(20, "hardcover")).toBe(4.3);
    expect(spineWidthMm(100, "hardcover")).toBe(9.5);
    expect(spineWidthMm(100, "softcover")).toBe(6.5);
  });
  it("works out the cover wrap: back, spine and front with bleed, plus the hardcover wrap", () => {
    expect(coverWrapSize("square-20", 20, "hardcover")).toEqual({ spineMm: 4.3, widthMm: 440.3, heightMm: 236 });
    expect(coverWrapSize("square-30", 100, "softcover")).toEqual({ spineMm: 6.5, widthMm: 612.5, heightMm: 306 });
  });
  it("gives each new trim its own spine and flat cover size", () => {
    // spine = pages / 2 x 0.13 + board (hardcover 3, softcover 0); wrap margin = 3 bleed + 15 (hardcover) or 3 (softcover)
    expect([12, 16, 24, 32].map((n) => spineWidthMm(n, "hardcover"))).toEqual([3.8, 4, 4.6, 5.1]);
    expect([12, 16, 24, 32].map((n) => spineWidthMm(n, "softcover"))).toEqual([0.8, 1, 1.6, 2.1]);
    expect(coverWrapSize("square-15", 12, "hardcover")).toEqual({ spineMm: 3.8, widthMm: 339.8, heightMm: 186 });
    expect(coverWrapSize("a5-portrait", 16, "hardcover")).toEqual({ spineMm: 4, widthMm: 336, heightMm: 246 });
    expect(coverWrapSize("a5-landscape", 32, "softcover")).toEqual({ spineMm: 2.1, widthMm: 428.1, heightMm: 154 });
    expect(coverWrapSize("a5-landscape", 24, "hardcover")).toEqual({ spineMm: 4.6, widthMm: 460.6, heightMm: 184 });
  });
  it("a children's book on 12 pages has a spine too thin for wording", () => {
    const d = clean({ sizeId: "square-15", kind: "children", pages: clean().pages.slice(0, 12), binding: "softcover", spine: { text: "Hello" } });
    expect(rules(checkPrintContract(d, IMAGES))).toContain("spine-too-thin");
  });
  it("lists only self-hosted fonts", () => {
    expect(PRINT_CONTRACT.fonts.embeddable).toContain("Jost");
    expect(PRINT_CONTRACT.fonts.embeddable).toContain("Cormorant Garamond");
  });
});

describe("geometry", () => {
  it("effective dpi is pixels used per inch of the placed picture, with the crop zoom", () => {
    expect(effectiveDpi({ width: 1200, height: 800 }, { w: 200, h: 200 })).toBeCloseTo(101.6, 5);
    expect(effectiveDpi({ width: 1200, height: 800 }, { w: 200, h: 200 }, 2)).toBeCloseTo(50.8, 5);
    expect(effectiveDpi({ width: 3000, height: 2000 }, { w: 100, h: 50 })).toBeCloseTo(762, 5);
    expect(effectiveDpi({ width: 0, height: 10 }, { w: 100, h: 50 })).toBe(0);
  });
  it("a photo that touches the trim must fill the bleed too", () => {
    const d = clean({ pages: [newStudioPage("full", ["ok"]), newStudioPage("full-caption", ["ok"])] });
    const [full, framed] = listPhotoPlacements(d).filter((p) => p.where === "page");
    expect(full!.placedMm).toEqual({ w: 200, h: 200 });
    expect(full!.needMm).toEqual({ w: 206, h: 206 });
    expect(full!.fullPage).toBe(true);
    expect(framed!.needMm.w).toBeCloseTo(176, 5);
    expect(framed!.fullPage).toBe(false);
  });
  it("rotates a box to find its true reach", () => {
    const b = rotatedBounds({ x: 40, y: 40, w: 20, h: 10, rotation: 90 });
    expect(b.left).toBeCloseTo(45, 5);
    expect(b.right).toBeCloseTo(55, 5);
    expect(b.top).toBeCloseTo(35, 5);
    expect(b.bottom).toBeCloseTo(55, 5);
  });
  it("estimates text height from words per line", () => {
    expect(estimateTextHeightMm("one two", 10, 100, 1.5)).toBeCloseTo(15, 5);
    expect(estimateTextHeightMm("a\nb\nc", 10, 100, 1)).toBeCloseTo(30, 5);
  });
});

describe("checkPrintContract: a clean book", () => {
  it("has no problems at either size", () => {
    expect(checkPrintContract(clean(), IMAGES)).toEqual([]);
    expect(checkPrintContract(clean({ sizeId: "square-30" }), IMAGES)).toEqual([]);
  });
});

describe("checkPrintContract: photo resolution", () => {
  const pageIssues = (d: StudioDesign, imgs: Record<string, { width: number; height: number }>) => checkPrintContract(d, imgs).filter((i) => i.rule === "photo-low-resolution" && i.pageNumber === 1);
  it("blocks a full-page photo below 100 dpi (800 px short side on 206 mm is 98.6 dpi)", () => {
    const d = withPage(clean(), 0, newStudioPage("full", ["low"]));
    const [i] = pageIssues(d, { ...IMAGES, low: { width: 1200, height: 800 } });
    expect(i).toMatchObject({ severity: "block", pageNumber: 1, imageId: "low", slotId: "slot-0" });
    expect(i!.message).toContain("99 dots per inch");
  });
  it("warns a full-page photo between 100 and 150 dpi (1200 px is 148 dpi)", () => {
    const d = withPage(clean(), 0, newStudioPage("full", ["mid"]));
    expect(pageIssues(d, { ...IMAGES, mid: { width: 1200, height: 1200 } }).map((i) => i.severity)).toEqual(["warn"]);
  });
  it("is silent at 150 dpi and above (1300 px is 160 dpi)", () => {
    const d = withPage(clean(), 0, newStudioPage("full", ["fine"]));
    expect(pageIssues(d, { ...IMAGES, fine: { width: 1300, height: 1300 } })).toEqual([]);
  });
  it("only warns for a smaller picture below 100 dpi, never blocks", () => {
    const d = withPage(clean(), 0, newStudioPage("full-caption", ["tiny"]));
    expect(pageIssues(d, { ...IMAGES, tiny: { width: 400, height: 400 } }).map((i) => i.severity)).toEqual(["warn"]);
  });
  it("uses the crop zoom: zooming in spreads fewer pixels over each inch (1100 px on 176 mm is 158.8 dpi, 79.4 at zoom 2)", () => {
    const sharp = newStudioPage("full-caption", ["mid"]);
    expect(pageIssues(withPage(clean(), 0, sharp), { ...IMAGES, mid: { width: 1100, height: 1100 } })).toEqual([]);
    const zoomed = newStudioPage("full-caption", ["mid"]);
    zoomed.slots[0]!.crop = { x: 50, y: 50, zoom: 2 };
    const [i] = pageIssues(withPage(clean(), 0, zoomed), { ...IMAGES, mid: { width: 1100, height: 1100 } });
    expect(i!.severity).toBe("warn");
    expect(i!.message).toContain("79 dots per inch");
  });
  it("uses the real size of a custom frame", () => {
    const page = newStudioPage("full-caption", ["mid"]);
    page.slots[0]!.frame = { x: 10, y: 10, w: 80, h: 80, rotation: 0 };
    // 160 mm: 900 px is 142.9 dpi
    expect(pageIssues(withPage(clean(), 0, page), { ...IMAGES, mid: { width: 900, height: 900 } }).map((i) => i.severity)).toEqual(["warn"]);
  });
  it("checks the cover photo and a bigger book needs more pixels", () => {
    const front = { ...clean().front, imageId: "low" };
    const d = clean({ front, sizeId: "square-30" });
    const issues = checkPrintContract(d, { ...IMAGES, low: { width: 2000, height: 2000 } });
    // 306 mm wide with bleed: 2000 px is 166 dpi
    expect(issues.filter((i) => i.pageId === "front")).toEqual([]);
    const small = checkPrintContract(d, { ...IMAGES, low: { width: 1200, height: 1200 } }).filter((i) => i.pageId === "front");
    expect(small.map((i) => i.rule)).toEqual(["photo-low-resolution"]);
    expect(small[0]!.severity).toBe("block");
  });
  it("does not check a photo whose size is unknown", () => {
    expect(checkPrintContract(withPage(clean(), 0, newStudioPage("full", ["mystery"])), IMAGES)).toEqual([]);
  });
});

describe("checkPrintContract: sample pictures", () => {
  it("blocks a sample picture on a page and on the cover", () => {
    const d = withPage(clean({ front: { ...clean().front, imageId: "s2" } }), 3, newStudioPage("full-caption", ["s1"]));
    const found = checkPrintContract(d, IMAGES).filter((i) => i.rule === "sample-picture");
    expect(found.map((i) => [i.pageId === "front" ? "front" : i.pageNumber, i.severity])).toEqual([["front", "block"], [4, "block"]]);
    expect(found[1]!.message).toMatch(/sample picture/);
  });
});

describe("checkPrintContract: text and the safe zone", () => {
  const textItem = (o: Partial<ReturnType<typeof newCoverItem>>) => ({ ...newCoverItem("text", { text: "Hello", size: 4 }), ...o });
  const withItem = (item: ReturnType<typeof newCoverItem>) => withPage(clean(), 0, { items: [item] });
  const run = (item: ReturnType<typeof newCoverItem>) => checkPrintContract(withItem(item), IMAGES).filter((i) => i.itemId === item.id);

  it("accepts text 10 mm inside the trim", () => {
    expect(run(textItem({ x: 10, y: 40, w: 40, h: 14 }))).toEqual([]);
  });
  it("warns text between the trim and the safe margin (1% of 200 mm is 2 mm)", () => {
    const [i] = run(textItem({ x: 1, y: 40, w: 40, h: 14 }));
    expect(i).toMatchObject({ rule: "text-outside-safe", severity: "warn", pageNumber: 1 });
  });
  it("accepts text exactly on the safe margin (2.5% of 200 mm is 5 mm)", () => {
    expect(run(textItem({ x: 2.5, y: 40, w: 40, h: 14 }))).toEqual([]);
  });
  it("blocks text that crosses the trim into the bleed", () => {
    expect(run(textItem({ x: -3, y: 40, w: 40, h: 14 })).map((i) => [i.rule, i.severity])).toEqual([["text-outside-trim", "block"]]);
  });
  it("lets an item that is meant to bleed run to the edge", () => {
    expect(run(textItem({ x: -3, y: 40, w: 40, h: 14, bleed: true }))).toEqual([]);
  });
  it("counts rotation: a tall box turned on its side reaches further than it looks", () => {
    expect(run(textItem({ x: 38, y: -2, w: 24, h: 104, rotation: 90, size: 3 })).map((i) => i.rule)).toContain("text-outside-trim");
  });
  it("warns text smaller than 7 pt (size 1.2 on 200 mm is 2.4 mm, 6.8 pt)", () => {
    expect(run(textItem({ size: 1.2, x: 20, y: 40, w: 60, h: 14 })).map((i) => i.rule)).toEqual(["text-too-small"]);
    expect(run(textItem({ size: 1.3, x: 20, y: 40, w: 60, h: 14 }))).toEqual([]);
  });
  it("warns a text box that is too full to show all its words", () => {
    const long = "word ".repeat(120);
    expect(run(textItem({ text: long, size: 4, x: 20, y: 40, w: 30, h: 10 })).map((i) => i.rule)).toEqual(["caption-clipped"]);
  });
  it("warns a caption that is too long for its box", () => {
    const d = withPage(clean(), 0, { text: "A very long caption that keeps going. ".repeat(12) });
    expect(checkPrintContract(d, IMAGES).filter((i) => i.rule === "caption-clipped").map((i) => i.pageNumber)).toEqual([1]);
  });
  it("warns a caption box moved to the edge, and blocks one moved off the page", () => {
    const edge = withPage(clean(), 0, { textRect: { x: 1, y: 82, w: 60, h: 12, align: "left" } });
    expect(checkPrintContract(edge, IMAGES).filter((i) => i.rule === "text-outside-safe")).toHaveLength(1);
    const off = withPage(clean(), 0, { textRect: { x: -2, y: 82, w: 60, h: 12, align: "left" } });
    expect(checkPrintContract(off, IMAGES).find((i) => i.rule === "text-outside-trim")?.severity).toBe("block");
  });
  it("checks cover items too", () => {
    const front = addCoverItem(clean().front, textItem({ x: 1, y: 40, w: 40, h: 14 }));
    expect(checkPrintContract(clean({ front }), IMAGES).filter((i) => i.rule === "text-outside-safe").map((i) => i.pageId)).toEqual(["front"]);
  });
  it("tells you only softly about clip art near the edge", () => {
    const art = { ...newCoverItem("decoration", { x: 40, y: 40, w: 20, h: 20 }), x: 0.5 };
    expect(run(art).map((i) => [i.rule, i.severity])).toEqual([["item-outside-safe", "info"]]);
  });
  it("warns a page border closer than the safe margin (2% of 200 mm is 4 mm)", () => {
    const d = withPage(clean(), 2, { border: { colour: "ink", width: 0.3, inset: 2 } });
    expect(checkPrintContract(d, IMAGES).filter((i) => i.rule === "border-near-edge").map((i) => i.pageNumber)).toEqual([3]);
    expect(checkPrintContract(withPage(clean(), 2, { border: { colour: "ink", width: 0.3, inset: 4.5 } }), IMAGES)).toEqual([]);
  });
});

describe("checkPrintContract: pages and the book", () => {
  it("warns an empty page and tells an empty photo space softly", () => {
    const d = withPage(withPage(clean(), 4, { ...newStudioPage("full-caption", []), text: "" }), 5, newStudioPage("two-columns", ["ok"]));
    const issues = checkPrintContract(d, IMAGES);
    expect(issues.filter((i) => i.rule === "empty-page").map((i) => [i.pageNumber, i.severity])).toEqual([[5, "warn"]]);
    expect(issues.filter((i) => i.rule === "empty-photo-space").map((i) => [i.pageNumber, i.slotId, i.severity])).toEqual([[6, "slot-1", "info"]]);
  });
  it("a page with only clip art is not empty", () => {
    const d = withPage(clean(), 4, { ...newStudioPage("title-page", []), text: "", items: [newCoverItem("decoration", { x: 40, y: 40, w: 20, h: 20 })] });
    expect(checkPrintContract(d, IMAGES).filter((i) => i.rule === "empty-page")).toEqual([]);
  });
  it("says how many blank pages are added when the count is off the steps", () => {
    const d = clean({ pages: clean().pages.concat(newStudioPage("full-caption", ["ok"])) });
    const [i] = checkPrintContract(d, IMAGES);
    expect(i).toMatchObject({ rule: "page-count", severity: "info" });
    expect(i!.message).toContain("9 blank pages");
    expect(i!.message).toContain("(30 printed)");
  });
  it("blocks a book with more pages than the printer takes", () => {
    const d = clean({ pages: Array.from({ length: 101 }, () => ({ ...newStudioPage("full-caption", ["ok"]), text: "x" })) });
    const [i] = checkPrintContract(d, IMAGES);
    expect(i).toMatchObject({ rule: "too-many-pages", severity: "block" });
    expect(i!.fix).toBe("Remove 1 page.");
  });
  it("warns when the front cover has no photo, but not on a minimal cover", () => {
    const none = clean({ front: { ...clean().front, imageId: null } });
    expect(rules(checkPrintContract(none, IMAGES))).toEqual(["missing-cover-photo"]);
    expect(checkPrintContract(clean({ front: { ...none.front, style: "minimal" } }), IMAGES)).toEqual([]);
  });
  it("tells you softly when the spine is too thin for wording (20 pages is 4.3 mm, 100 pages is 9.5 mm)", () => {
    const thin = clean({ spine: { text: "Our book" } });
    expect(checkPrintContract(thin, IMAGES).map((i) => [i.rule, i.severity])).toEqual([["spine-too-thin", "info"]]);
    const thick = clean({ spine: { text: "Our book" }, pages: Array.from({ length: 100 }, () => ({ ...newStudioPage("full-caption", ["ok"]), text: "x" })) });
    expect(checkPrintContract(thick, IMAGES)).toEqual([]);
  });
  it("tells you softly that page numbers sit close to the edge on a 20 cm book, not on a 30 cm one", () => {
    const numbers = { position: "outside" as const, style: "plain" as const, skipFirst: false };
    expect(checkPrintContract(clean({ pageNumbers: numbers }), IMAGES).map((i) => [i.rule, i.severity])).toEqual([["page-number-near-edge", "info"]]);
    expect(checkPrintContract(clean({ pageNumbers: numbers, sizeId: "square-30" }), IMAGES)).toEqual([]);
  });
  it("gives every problem a stable id, plain words and a fix, and no em dashes", () => {
    const d = withPage(clean({ front: { ...clean().front, imageId: "s1" } }), 0, { ...newStudioPage("full-caption", []), text: "" });
    const issues = checkPrintContract(d, IMAGES);
    expect(issues.length).toBeGreaterThan(1);
    expect(new Set(issues.map((i) => i.id)).size).toBe(issues.length);
    for (const i of issues) { expect(i.message.length).toBeGreaterThan(10); expect(i.fix.length).toBeGreaterThan(5); expect(i.message + i.fix).not.toMatch(/[—–]/); }
    expect(checkPrintContract(d, IMAGES).map((i) => i.id)).toEqual(issues.map((i) => i.id));
  });
  it("worstSeverity picks the highest level", () => {
    expect(worstSeverity([])).toBeNull();
    expect(worstSeverity([{ severity: "info" }, { severity: "block" }, { severity: "warn" }])).toBe("block");
  });
});

describe("page shapes other than a square", () => {
  it("reads the page size in mm from the trim", () => {
    expect(pageMm({ sizeId: "a5-landscape" })).toEqual({ widthMm: 210, heightMm: 148 });
    expect(pageMm({ sizeId: "a5-portrait" })).toEqual({ widthMm: 148, heightMm: 210 });
    expect(pageMm({ sizeId: "square-15" })).toEqual({ widthMm: 150, heightMm: 150 });
    expect(pageMm({})).toEqual({ widthMm: 200, heightMm: 200 });
  });
  it("sizes a percent frame by the real width and height, and adds the bleed on the edges that touch the trim", () => {
    const page = pageMm({ sizeId: "a5-landscape" });
    expect(rectMm({ x: 10, y: 10, w: 50, h: 50 }, page)).toEqual({ w: 105, h: 74 });
    expect(need({ x: 0, y: 0, w: 100, h: 100, rotation: 0 }, page)).toEqual({ w: 216, h: 154 });
    expect(need({ x: 0, y: 10, w: 50, h: 50, rotation: 0 }, page)).toEqual({ w: 108, h: 74 });
  });
  it("works out the sharpness of a full-page photo for each trim, with the bleed", () => {
    // 4000 x 3000 px photo over trim + 3 mm bleed on each side
    const dpi = (id: string) => { const t = trimFor(id); return effectiveDpi({ width: 4000, height: 3000 }, { w: t.widthMm + 6, h: t.heightMm + 6 }); };
    expect(dpi("a5-landscape")).toBeCloseTo((25.4 * 4000) / 216, 6);
    expect(dpi("a5-portrait")).toBeCloseTo((25.4 * 3000) / 216, 6);
    expect(dpi("square-15")).toBeCloseTo((25.4 * 3000) / 156, 6);
    expect(dpi("square-30")).toBeCloseTo((25.4 * 3000) / 306, 6);
  });
  it("judges text size from the real page width, so the same percent size is smaller on a small page", () => {
    const small = { id: "t", kind: "text" as const, x: 20, y: 40, w: 60, h: 20, rotation: 0, text: "Hello", size: 1.6 };
    const on = (sizeId: "square-15" | "square-30") => rules(checkPrintContract(clean({ sizeId, front: { ...clean().front, items: [small] } }), IMAGES));
    // The 15 cm square only carries children's books, which have their own (larger) minimum and rule.
    expect(on("square-15")).toContain("kids-text-too-small");
    expect(on("square-30")).not.toContain("text-too-small");
    expect(on("square-30")).not.toContain("kids-text-too-small");
  });
  it("tells a children's book about its page counts", () => {
    const d = clean({ sizeId: "a5-portrait", kind: "children", pages: clean().pages.slice(0, 13) });
    const issue = checkPrintContract(d, IMAGES).find((i) => i.rule === "page-count")!;
    expect(issue.message).toContain("12, 16, 24 or 32");
    expect(issue.message).toContain("3 blank pages");
    const long = checkPrintContract(clean({ sizeId: "a5-portrait", kind: "children", pages: [...clean().pages, ...clean().pages.slice(0, 13)] }), IMAGES).find((i) => i.rule === "too-many-pages")!;
    expect(long.severity).toBe("block");
    expect(long.message).toContain("longest we can print is 32");
  });
});
