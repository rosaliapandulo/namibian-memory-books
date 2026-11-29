import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudioPageView } from "./StudioBook";
import { PrintSheets } from "./PrintSheets";
import { getBookFlow } from "./useBookFlow";
import { newCoverItem, newStudioPage, type CoverItem, type StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { bubbleDefaults, panelFrameDefaults, kidsFrameDefaults } from "@/lib/typography/kids-ops";

const palette = { paper: "#fff", ink: "#111", accent: "#a52", cover: "#222", coverText: "#fff", italic: false };
const images: Record<string, RenderImage> = {};
const makeDesign = (items: CoverItem[]): StudioDesign => ({
  version: 1, binding: "hardcover", palette, sizeId: "square-15", kind: "children",
  front: { style: "photo", colour: "template", textColour: "template", font: "serif", placement: "bottom", title: "T", subtitle: "", date: "", dedication: "", imageId: null },
  back: { style: "minimal", colour: "template", textColour: "template", font: "serif", placement: "center", title: "", subtitle: "", date: "", dedication: "", imageId: null },
  pages: [{ ...newStudioPage("text"), items }],
});

describe("children's text on a panel and in a bubble", () => {
  const panelItem = newCoverItem("text", { ...panelFrameDefaults("ink", 1), text: "The sun came up over the dunes." });
  const bubbleItem = newCoverItem("text", { ...bubbleDefaults("speech", "#ffd24a"), text: "Hello, friend!" });
  const thought = newCoverItem("text", { ...bubbleDefaults("thought"), text: "Hmm", x: 10, y: 10 });
  const plain = newCoverItem("text", { ...kidsFrameDefaults("kid-story"), text: "Plain story" });

  it("draws the panel behind the words with the readable colour on it", () => {
    const design = makeDesign([panelItem]);
    const { container } = render(<StudioPageView palette={palette} page={design.pages[0]!} images={{}} flow={getBookFlow(design)} />);
    const panel = container.querySelector("[data-text-panel]") as HTMLElement;
    expect(panel).not.toBeNull();
    expect(panel.getAttribute("data-text-panel")).toBe("ink");
    expect(panel.getAttribute("style")).toContain("border-radius: 4cqw");
    const frame = container.querySelector("[data-text-frame]") as HTMLElement;
    expect(frame.getAttribute("data-text-frame")).toBe("kid-story");
    // No hyphen is ever added to a children's story line.
    expect(frame.textContent).toBe("The sun came up over the dunes.");
    expect(frame.textContent).not.toContain("-");
  });

  it("draws a bubble with its tail on the chosen side, and the words inside", () => {
    const design = makeDesign([bubbleItem, thought, plain]);
    const { container } = render(<StudioPageView palette={palette} page={design.pages[0]!} images={{}} flow={getBookFlow(design)} />);
    const bubbles = [...container.querySelectorAll("svg[data-bubble]")];
    expect(bubbles.map((b) => b.getAttribute("data-bubble"))).toEqual(["speech", "thought"]);
    expect(bubbles[0]!.querySelectorAll("path").length).toBe(2);
    expect(bubbles[1]!.querySelectorAll("circle").length).toBe(3);
    expect(container.querySelectorAll("[data-text-panel]").length).toBe(0);
    expect(container.textContent).toContain("Hello, friend!");
    // A plain children's frame has no backdrop at all.
    expect(container.querySelector('[data-text-frame="kid-story"]')!.closest("[data-bubble]")).toBeNull();
  });

  it("is the same in the editor, the page view and the print sheets", () => {
    const design = makeDesign([panelItem, bubbleItem]);
    const flow = getBookFlow(design);
    const marks = (root: Element) => ({ panels: root.querySelectorAll("[data-text-panel]").length, bubbles: [...root.querySelectorAll("svg[data-bubble]")].map((b) => `${b.getAttribute("data-bubble")}:${b.getAttribute("data-bubble-tail")}`), lines: [...root.querySelectorAll("[data-frame-line]")].map((l) => l.textContent) });
    const editor = marks(render(<StudioPageView palette={palette} page={design.pages[0]!} images={images} flow={flow} interactive />).container);
    const view = marks(render(<StudioPageView palette={palette} page={design.pages[0]!} images={images} flow={flow} />).container);
    const printed = marks(render(<PrintSheets design={design} images={images} bleedMm={3} />).container);
    expect(editor.panels).toBe(1);
    expect(view).toEqual(editor);
    expect(printed).toEqual(editor);
  });

  it("refuses an unsafe panel colour instead of painting it", () => {
    const bad = { ...panelItem, frame: { ...panelItem.frame!, panel: { colour: "red;position:fixed", opacity: 1 } } } as CoverItem;
    const design = makeDesign([bad]);
    const { container } = render(<StudioPageView palette={palette} page={design.pages[0]!} images={images} flow={getBookFlow(design)} />);
    expect(container.querySelector("[data-text-panel]")).toBeNull();
    expect(container.textContent).toContain("The sun came up");
  });
});
