import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudioCoverView, StudioPageView } from "./StudioBook";
import { PrintSheets } from "./PrintSheets";
import { getBookFlow } from "./useBookFlow";
import { spreadHalf } from "@/lib/book/spread";
import { newCoverItem, newStudioPage, type CoverItem, type StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { frameDefaults, spreadFrameDefaults } from "@/lib/typography/frame-ops";

const palette = { paper: "#fff", ink: "#111", accent: "#a52", cover: "#222", coverText: "#fff", italic: false };
const images: Record<string, RenderImage> = {};
const story = Array.from({ length: 160 }, (_, i) => `word${i}`).join(" ");

const book = (): { design: StudioDesign; a: CoverItem; b: CoverItem } => {
  const a = newCoverItem("text", { ...frameDefaults("body"), text: story, h: 30, w: 60 });
  const b = newCoverItem("text", { ...frameDefaults("body", 1), x: 10, y: 10, w: 60, h: 80 });
  const first = { ...a, frame: { ...a.frame!, next: b.id } };
  const pages = [{ ...newStudioPage("text"), items: [first] }, { ...newStudioPage("text"), items: [b] }];
  const design: StudioDesign = {
    version: 1, binding: "hardcover", palette,
    front: { style: "photo", colour: "template", textColour: "template", font: "serif", placement: "bottom", title: "T", subtitle: "", date: "", dedication: "", imageId: null },
    back: { style: "minimal", colour: "template", textColour: "template", font: "serif", placement: "center", title: "", subtitle: "", date: "", dedication: "", imageId: null },
    pages,
  };
  return { design, a: first, b };
};
const lines = (root: Element) => [...root.querySelectorAll("[data-text-frame]")].map((f) => [...f.querySelectorAll("[data-frame-line]")].map((l) => l.textContent));

describe("text frame renderer", () => {
  it("draws each frame with the lines the flow engine made, and the story carries on in the linked frame", () => {
    const { design } = book();
    const flow = getBookFlow(design);
    const left = render(<StudioPageView palette={palette} page={design.pages[0]!} images={images} flow={flow} />).container;
    const right = render(<StudioPageView palette={palette} page={design.pages[1]!} images={images} flow={flow} />).container;
    const [l] = lines(left), [r] = lines(right);
    expect(l!.length).toBeGreaterThan(0);
    expect(r!.length).toBeGreaterThan(0);
    expect(l![0]).toMatch(/^word0/);
    expect(r![0]).toMatch(/^word\d+/);
    expect(Number(/word(\d+)/.exec(r![0]!)![1])).toBeGreaterThan(Number(/word(\d+)/.exec(l![l!.length - 1]!)![1]));
  });

  it("is identical in the editor, the thumbnail renderer and the print sheets", () => {
    const { design } = book();
    const flow = getBookFlow(design);
    const editor = lines(render(<StudioPageView palette={palette} page={design.pages[0]!} images={images} flow={flow} interactive />).container);
    const thumb = lines(render(<StudioPageView palette={palette} page={design.pages[0]!} images={images} flow={flow} />).container);
    const printed = lines(render(<PrintSheets design={design} images={images} bleedMm={3} />).container);
    expect(thumb).toEqual(editor);
    // print sheet order: front cover, page 1, page 2, back cover; the text frames appear on the two pages
    expect(printed[0]).toEqual(editor[0]);
    expect(printed[1]!.length).toBeGreaterThan(0);
  });

  it("scales the type with the frame, so a frame drawn at another size keeps its shape", () => {
    const { design } = book();
    const flow = getBookFlow(design);
    const scale = (c: Element) => Number(c.querySelector("[data-text-frame]")!.getAttribute("data-scale"));
    const page = design.pages[0]!;
    const same = render(<StudioPageView palette={palette} page={page} images={images} flow={flow} />).container;
    const smaller = { ...page, items: [{ ...page.items![0]!, w: page.items![0]!.w / 2 }] };
    const half = render(<StudioPageView palette={palette} page={smaller} images={images} flow={flow} />).container;
    expect(scale(same)).toBe(1);
    expect(scale(half)).toBe(0.5);
    // the lines themselves do not change with the scale
    expect(lines(half)).toEqual(lines(same));
  });

  it("shows the overflow badge in the editor only, when nothing is linked", () => {
    const { design } = book();
    const p = design.pages[0]!;
    const unlinked = { ...p, items: [{ ...p.items![0]!, frame: { ...p.items![0]!.frame!, next: undefined } }] };
    const d = { ...design, pages: [unlinked, design.pages[1]!] };
    const flow = getBookFlow(d);
    const editing = { selected: null, onSelect: () => undefined, onText: () => undefined, onItemChange: () => undefined };
    const withEditor = render(<StudioPageView palette={palette} page={unlinked} images={images} flow={flow} itemEditing={editing} />).container;
    const plain = render(<StudioPageView palette={palette} page={unlinked} images={images} flow={flow} />).container;
    expect(withEditor.querySelector("[data-frame-overflow]")).toBeTruthy();
    expect(plain.querySelector("[data-frame-overflow]")).toBeNull();
  });

  it("shows no badge when the story fits", () => {
    const { design } = book();
    const flow = getBookFlow(design);
    const editing = { selected: null, onSelect: () => undefined, onText: () => undefined, onItemChange: () => undefined };
    const c = render(<StudioPageView palette={palette} page={design.pages[0]!} images={images} flow={flow} itemEditing={editing} />).container;
    expect(c.querySelector("[data-frame-overflow]")).toBeNull();
  });

  it("draws a frame across the fold identically on both pages, shifted one page", () => {
    const design = book().design;
    const wide = { ...newCoverItem("text", { text: story }), ...spreadFrameDefaults(), text: story } as CoverItem;
    const d: StudioDesign = { ...design, pages: [{ ...newStudioPage("text"), spread: { items: [wide] } }, newStudioPage("text")] };
    const flow = getBookFlow(d);
    const l = render(<StudioPageView palette={palette} page={d.pages[0]!} images={images} flow={flow} spreadHalf={spreadHalf(d, 0)} />).container;
    const r = render(<StudioPageView palette={palette} page={d.pages[1]!} images={images} flow={flow} spreadHalf={spreadHalf(d, 1)} />).container;
    expect(lines(l)[0]!.length).toBeGreaterThan(0);
    expect(lines(r)).toEqual(lines(l));
    const box = (c: Element) => (c.querySelector("[data-spread-half] [data-text-frame]")!.parentElement!.parentElement as HTMLElement).style;
    expect(box(l).left).toBe("8%");
    expect(box(r).left).toBe("-92%");
    expect(box(l).width).toBe("184%");
    expect(l.querySelectorAll("[data-frame-column]").length).toBe(3);
  });

  it("falls back to a plain text box when no flow is given (galleries, old callers)", () => {
    const { design } = book();
    const c = render(<StudioPageView palette={palette} page={design.pages[0]!} images={images} />).container;
    expect(c.querySelector("[data-text-frame]")).toBeNull();
    expect(c.querySelector("[data-text-box]")).toBeTruthy();
  });

  it("draws a masthead frame on a cover", () => {
    const m = newCoverItem("text", { ...frameDefaults("masthead"), text: "Namibia" });
    const { design } = book();
    const front = { ...design.front, items: [m] };
    const flow = getBookFlow({ ...design, front });
    const c = render(<StudioCoverView cover={front} images={images} binding="hardcover" flow={flow} />).container;
    expect(lines(c)[0]).toEqual(["Namibia"]);
    expect((c.querySelector("[data-text-frame]") as HTMLElement).style.textTransform).toBe("uppercase");
  });
});
