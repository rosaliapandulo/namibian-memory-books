import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudioPageView } from "./StudioBook";
import { PrintSheets } from "./PrintSheets";
import { SpreadOverlay } from "./SpreadEditor";
import { addSpreadItem, newSpreadPhoto, spreadHalf } from "@/lib/book/spread";
import { newStudioPage, type StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";

const palette = { paper: "#fff", ink: "#111", accent: "#a52", cover: "#222", coverText: "#fff", italic: false };
const images: Record<string, RenderImage> = { a: { id: "a", url: "/pano.jpg", width: 2000, height: 1000 } };
const base = (): StudioDesign => ({
  version: 1, binding: "hardcover", palette,
  front: { style: "photo", colour: "template", textColour: "template", font: "serif", placement: "bottom", title: "T", subtitle: "", date: "", dedication: "", imageId: null },
  back: { style: "minimal", colour: "template", textColour: "template", font: "serif", placement: "center", title: "", subtitle: "", date: "", dedication: "", imageId: null },
  pages: [newStudioPage("text"), newStudioPage("text")],
});
const spread = (extra = {}) => { const d = base(); return addSpreadItem(d, d.pages[0]!.id, newSpreadPhoto("a", { x: 0, y: 0, w: 200, h: 100, rotation: 0, crop: { x: 30, y: 60, zoom: 1.5 }, ...extra })); };
const draw = (d: StudioDesign, i: number) => render(<StudioPageView palette={palette} page={d.pages[i]!} images={images} spreadHalf={spreadHalf(d, i)} />).container;

describe("spread renderer", () => {
  it("draws the same picture on both pages, offset by one page, same crop", () => {
    const d = spread();
    const l = draw(d, 0), r = draw(d, 1);
    const li = l.querySelector("[data-spread-half=left] img") as HTMLImageElement, ri = r.querySelector("[data-spread-half=right] img") as HTMLImageElement;
    expect(li.src).toBe(ri.src);
    expect(li.style.objectPosition).toBe(ri.style.objectPosition);
    expect(li.style.transform).toBe(ri.style.transform);
    const lf = (li.closest(".studio-photo-element") as HTMLElement).style, rf = (ri.closest(".studio-photo-element") as HTMLElement).style;
    expect(lf.left).toBe("0%"); expect(rf.left).toBe("-100%");
    expect(lf.width).toBe("200%"); expect(rf.width).toBe("200%");
    expect(lf.height).toBe(rf.height);
  });
  it("keeps rotation on both halves and draws nothing on a page the picture does not reach", () => {
    const d = spread({ rotation: 12, x: 50, y: 20, w: 100, h: 60 });
    const el = (c: HTMLElement) => c.querySelector("[data-spread-half] .studio-photo-element") as HTMLElement;
    expect(el(draw(d, 0)).style.transform).toBe("rotate(12deg)");
    expect(el(draw(d, 1)).style.transform).toBe("rotate(12deg)");
    const small = spread({ x: 10, y: 10, w: 60, h: 60 });
    expect(draw(small, 1).querySelector("[data-spread-half]")).toBeNull();
  });
  it("draws nothing extra for a book without a spread", () => {
    expect(draw(base(), 0).querySelector("[data-spread-half]")).toBeNull();
  });
  it("editing overlay is one page wide and shows the whole picture", () => {
    const d = spread();
    const { container } = render(<SpreadOverlay items={d.pages[0]!.spread!.items} images={images} selectedId={null} onSelect={() => undefined} onItemChange={() => undefined} />);
    expect(container.querySelector("[data-spread-overlay]")).toBeTruthy();
    expect((container.querySelector(".studio-photo-element") as HTMLElement).style.width).toBe("200%");
  });
});

describe("print sheets", () => {
  it("clips the inner (fold) edge of each half and leaves the outer edge in the bleed", () => {
    const d = spread();
    const { container } = render(<PrintSheets design={d} images={images} bleedMm={3} />);
    const l = container.querySelector("[data-spread-half=left]") as HTMLElement, r = container.querySelector("[data-spread-half=right]") as HTMLElement;
    expect(l.style.clipPath).toMatch(/^inset\(0 1\.45\d*% 0 0\)$/);
    expect(r.style.clipPath).toMatch(/^inset\(0 0 0 1\.45\d*%\)$/);
    const lp = l.querySelector(".studio-photo-element") as HTMLElement, rp = r.querySelector(".studio-photo-element") as HTMLElement;
    expect(parseFloat(lp.style.left)).toBeCloseTo(0, 5);
    expect(parseFloat(lp.style.left) - parseFloat(rp.style.left)).toBeCloseTo(100 * 200 / 206, 3);
  });
});
