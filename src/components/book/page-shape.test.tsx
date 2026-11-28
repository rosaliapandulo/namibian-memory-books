import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PageShape } from "./page-shape";
import { StudioCoverView, StudioPageView } from "./StudioBook";
import { PrintSheets } from "./PrintSheets";
import { TrimOutline, TrimPicker } from "./TrimPicker";
import { addSpreadItem, newSpreadPhoto, spreadHalf } from "@/lib/book/spread";
import { newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { TRIMS, trimById, trimsForKind } from "@/lib/book/trims";
import { layoutFitProblems, layoutsForTrim } from "@/lib/book/layout-fit";
import { LAYOUTS } from "@/lib/book/layouts";

const palette = { paper: "#fff", ink: "#111", accent: "#a52", cover: "#222", coverText: "#fff", italic: false };
const design = (sizeId?: StudioDesign["sizeId"]): StudioDesign => ({
  version: 1, binding: "hardcover", palette, ...(sizeId ? { sizeId } : {}),
  front: { style: "photo", colour: "template", textColour: "template", font: "serif", placement: "bottom", title: "T", subtitle: "", date: "", dedication: "", imageId: null },
  back: { style: "minimal", colour: "template", textColour: "template", font: "serif", placement: "center", title: "", subtitle: "", date: "", dedication: "", imageId: null },
  pages: [newStudioPage("full-caption"), newStudioPage("two-rows")],
});
const ratio = (el: Element | null) => Number.parseFloat((el as HTMLElement).style.aspectRatio);

describe("page shape in the renderer", () => {
  it("draws square pages when nothing says otherwise, exactly as every older book was", () => {
    const d = design();
    const { container } = render(<><StudioPageView page={d.pages[0]!} images={{}} /><StudioCoverView cover={d.front} images={{}} binding="hardcover" /></>);
    expect(ratio(container.querySelector(".studio-cover"))).toBe(1);
    expect(ratio(container.querySelector(".book-page:not(.studio-cover)"))).toBe(1);
  });
  for (const t of TRIMS) {
    it(`draws a page and a cover ${t.id} at ${t.widthMm} x ${t.heightMm} mm`, () => {
      const d = design(t.id);
      const { container } = render(<PageShape sizeId={t.id}><StudioPageView page={d.pages[0]!} images={{}} /><StudioCoverView cover={d.front} images={{}} binding="hardcover" /></PageShape>);
      expect(ratio(container.querySelector(".studio-cover"))).toBeCloseTo(t.widthMm / t.heightMm, 6);
      expect(ratio(container.querySelector(".book-page:not(.studio-cover)"))).toBeCloseTo(t.widthMm / t.heightMm, 6);
    });
  }
  it("falls back to a square for an unknown shape", () => {
    const d = design();
    const { container } = render(<PageShape sizeId="landscape-a4"><StudioPageView page={d.pages[0]!} images={{}} /></PageShape>);
    expect(ratio(container.querySelector(".book-page"))).toBe(1);
  });
});

describe("print sheets for each trim", () => {
  for (const t of TRIMS) {
    it(`${t.id}: every sheet is the trim plus 3 mm bleed on each side, and the page rule says so`, () => {
      const d = design(t.id);
      const { container } = render(<PrintSheets design={d} images={{}} bleedMm={3} showGuides />);
      const sheets = [...container.querySelectorAll<HTMLElement>(".print-sheet")];
      expect(sheets).toHaveLength(4);
      for (const s of sheets) {
        expect(s.style.width).toBe(`${t.widthMm + 6}mm`);
        expect(s.style.height).toBe(`${t.heightMm + 6}mm`);
      }
      expect(container.querySelector("style")!.textContent).toContain(`@page { size: ${t.widthMm + 6}mm ${t.heightMm + 6}mm; margin: 0; }`);
      expect(sheets[1]!.querySelector<HTMLElement>(".print-trim-guide")!.style.inset).toBe("3mm");
    });
  }
  it("a picture across the fold on a landscape page grows into the bleed by the right share on each axis", () => {
    const d = design("a5-landscape");
    const spread = addSpreadItem(d, d.pages[0]!.id, newSpreadPhoto("a", { x: 0, y: 0, w: 200, h: 100, rotation: 0 }));
    const half = spreadHalf(spread, 0, { trimMm: 210, trimHeightMm: 148, bleedMm: 3 })!;
    const it = half.items[0]!;
    // x: the bleed is 3/210 of the page on the outer edge, y: 3/148 on top and bottom; positions are shares of the 216 x 154 sheet
    expect(it.y).toBeCloseTo(0, 6);
    expect(it.h).toBeCloseTo(100, 6);
    expect(it.x).toBeCloseTo(0, 6);
    expect(it.w).toBeCloseTo(((200 + 2 * (3 / 210) * 100) * 210) / 216, 6);
    // square pages are unchanged by passing the height
    const sq = design();
    const sqSpread = addSpreadItem(sq, sq.pages[0]!.id, newSpreadPhoto("a", { x: 0, y: 0, w: 200, h: 100, rotation: 0 }));
    expect(spreadHalf(sqSpread, 0, { trimMm: 200, bleedMm: 3 })).toEqual(spreadHalf(sqSpread, 0, { trimMm: 200, trimHeightMm: 200, bleedMm: 3 }));
  });
});

describe("the shape choice with a drawn outline", () => {
  it("draws every outline to one scale: a 30 cm square fills the box, the others are smaller and keep their ratio", () => {
    const rect = (id: string) => { const { container, unmount } = render(<TrimOutline trim={trimById(id)} size={60} />); const r = container.querySelector("rect")!; const w = Number(r.getAttribute("width")) + 2, h = Number(r.getAttribute("height")) + 2; unmount(); return { w, h }; };
    expect(rect("square-30")).toEqual({ w: 60, h: 60 });
    expect(rect("square-15")).toEqual({ w: 30, h: 30 });
    const land = rect("a5-landscape"), port = rect("a5-portrait");
    expect(land.w / land.h).toBeCloseTo(210 / 148, 6);
    expect(port.h / port.w).toBeCloseTo(210 / 148, 6);
    expect(land.w).toBeCloseTo(42, 6);
  });
  it("shows a choice for each shape with its name and size, and tells the page which one was picked", () => {
    const onChange = vi.fn();
    render(<TrimPicker trims={trimsForKind("children")} value="square-20" onChange={onChange} />);
    const group = screen.getByRole("radiogroup", { name: "Size" });
    expect(group.querySelectorAll("svg rect")).toHaveLength(5);
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(5);
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["true", "false", "false", "false", "false"]);
    expect(screen.getByText("A5 Landscape")).toBeTruthy();
    expect(screen.getByText("21 × 14.8")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: /A5 Portrait/ }));
    expect(onChange).toHaveBeenCalledWith("a5-portrait");
  });
  it("offers photo books only the two square shapes they have", () => {
    render(<TrimPicker trims={trimsForKind("photo")} value="square-30" onChange={() => undefined} />);
    expect(screen.getAllByRole("radio")).toHaveLength(2);
  });
});

describe("layouts stay usable on a landscape and a portrait page", () => {
  it("finds exactly the layouts that turn into slivers: four across on A5 portrait and four stacked on A5 landscape", () => {
    const problems = layoutFitProblems(LAYOUTS, TRIMS);
    expect([...new Set(problems.map((p) => p.split(":")[0]))].sort()).toEqual(["a5-landscape four-stack", "a5-portrait four-row"]);
    expect(problems).toContain("a5-portrait four-row: photo space 1 is 29 x 185 mm, a sliver");
    expect(problems).toContain("a5-landscape four-stack: photo space 1 is 185 x 29 mm, a sliver");
  });
  it("every other layout works on every trim, including the 15 cm square", () => {
    for (const t of TRIMS) {
      const left = layoutsForTrim(LAYOUTS, t);
      expect(left.length).toBeGreaterThanOrEqual(LAYOUTS.length - 1);
      expect(layoutFitProblems(left, [t])).toEqual([]);
    }
    expect(layoutsForTrim(LAYOUTS, trimById("square-20"))).toHaveLength(LAYOUTS.length);
    expect(layoutsForTrim(LAYOUTS, trimById("square-15"))).toHaveLength(LAYOUTS.length);
  });
  it("leaves a sliver layout out of the picker but keeps it when the page already uses it", () => {
    const a5 = trimById("a5-portrait");
    expect(layoutsForTrim(LAYOUTS, a5).some((l) => l.id === "four-row")).toBe(false);
    expect(layoutsForTrim(LAYOUTS, a5, ["four-row"]).some((l) => l.id === "four-row")).toBe(true);
  });
});
