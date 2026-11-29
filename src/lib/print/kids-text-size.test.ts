import { describe, expect, it } from "vitest";
import { applyDesignTemplate, DESIGN_TEMPLATES } from "@/lib/book/design-templates";
import { addCoverItem, migrateStudio, newCoverItem, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { KIDS_STYLE_IDS } from "@/lib/typography/kids-styles";
import { kidsFrameDefaults } from "@/lib/typography/kids-ops";
import { PRINT_CONTRACT } from "./contract";
import { checkPrintContract } from "./issues";
import { MM_PER_PT } from "./geometry";
import { runPreflight } from "@/lib/book/preflight";

const CHILDREN_TRIMS = ["square-15", "a5-portrait", "a5-landscape", "square-30", "square-20"] as const;
const book = (sizeId: (typeof CHILDREN_TRIMS)[number], kind: "children" | "photo", size: number, text = "A small word"): StudioDesign => {
  const base = migrateStudio({ title: "T", order: [], layouts: [], studio: undefined } as never);
  const page = addCoverItem({ ...newStudioPage("text"), text: "" }, newCoverItem("text", { x: 10, y: 30, w: 80, h: 30, text, size }));
  return { ...base, sizeId, kind, front: { ...base.front, imageId: null }, pages: [page] };
};
const kidsRules = (d: StudioDesign) => checkPrintContract(d, {}).filter((i) => i.rule === "kids-text-too-small" || i.rule === "text-too-small");
/** cqw that makes exactly `pt` points on a page `widthMm` wide. */
const cqwFor = (pt: number, widthMm: number) => (pt * MM_PER_PT * 100) / widthMm;

describe("children's minimum text size", () => {
  it("is 14 pt and is data in the print contract", () => {
    expect(PRINT_CONTRACT.childrenMinTextPt).toBe(14);
    expect(PRINT_CONTRACT.childrenMinTextPt).toBeGreaterThan(PRINT_CONTRACT.minTextPt * 1.9);
  });

  it("warns children's text under 14 pt with its own rule, on every children's size, and passes 14 pt", () => {
    for (const id of CHILDREN_TRIMS) {
      const width = { "square-15": 150, "a5-portrait": 148, "a5-landscape": 210, "square-30": 300, "square-20": 200 }[id];
      const small = kidsRules(book(id, "children", cqwFor(10, width)));
      expect(small.map((i) => [i.rule, i.severity]), id).toEqual([["kids-text-too-small", "warn"]]);
      expect(small[0]!.message).toMatch(/children's book.*14 pt/);
      expect(kidsRules(book(id, "children", cqwFor(14.2, width))), id).toEqual([]);
    }
  });

  it("holds only children's books to it: the same 10 pt text in a photo book passes", () => {
    expect(kidsRules(book("square-20", "photo", cqwFor(10, 200)))).toEqual([]);
    expect(kidsRules(book("square-20", "photo", cqwFor(6, 200))).map((i) => i.rule)).toEqual(["text-too-small"]);
  });

  it("passes every children's style as it is made, on every children's trim", () => {
    for (const id of CHILDREN_TRIMS) for (const style of KIDS_STYLE_IDS) {
      const d = book(id, "children", 6);
      const item = newCoverItem("text", kidsFrameDefaults(style));
      d.pages = [addCoverItem({ ...newStudioPage("text"), text: "" }, item)];
      expect(kidsRules(d), `${id} ${style}`).toEqual([]);
    }
  });

  it("uses the style's size for a frame that stores no size of its own", () => {
    const d = book("square-15", "children", 6);
    const { size: _size, ...item } = newCoverItem("text", kidsFrameDefaults("kid-story"));
    d.pages = [addCoverItem({ ...newStudioPage("text"), text: "" }, item)];
    expect(kidsRules(d)).toEqual([]);
  });

  it("does not trip on the children's story book template, on any children's size", () => {
    for (const id of CHILDREN_TRIMS) for (const t of DESIGN_TEMPLATES.filter((x) => x.id === "childrens-story-book")) {
      const d = applyDesignTemplate({ ...book(id, "children", 6), pages: [] }, t, []);
      expect(d.pages.length).toBeGreaterThan(5);
      expect(kidsRules(d).filter((i) => i.rule === "kids-text-too-small").map((i) => `${t.id} ${i.message}`), id).toEqual([]);
    }
  });

  it("is explained in plain words in the pre-flight list", () => {
    const result = runPreflight(book("square-15", "children", 2));
    const text = JSON.stringify(result.items);
    expect(result.items.map((i) => i.rule)).toContain("kids-text-too-small");
    expect(text).toMatch(/too small for a children's book/);
    expect(text).not.toMatch(/—|–/);
  });
});
