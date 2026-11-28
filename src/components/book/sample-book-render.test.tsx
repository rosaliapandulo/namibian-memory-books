import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { pageLineColour, StudioPageView, textBoxStyle } from "./StudioBook";
import { addCoverItem, newCoverItem, newStudioPage } from "@/lib/book/studio";

const palette = { paper: "oklch(0.97 0.01 80)", ink: "oklch(0.28 0.02 50)", accent: "oklch(0.65 0.14 45)", cover: "oklch(0.22 0.02 50)", coverText: "oklch(0.97 0.01 85)", italic: false };
const withText = (extra: Parameters<typeof newCoverItem>[1]) => addCoverItem(newStudioPage("text"), newCoverItem("text", { text: "Deadvlei at dawn", ...extra }));

describe("renderer: text features used by the sample book", () => {
  it("applies italic, weight, letter spacing and line height to a text box", () => {
    render(<StudioPageView page={withText({ italic: true, weight: 600, letterSpacing: 0.12, lineHeight: 1.6 })} images={{}} />);
    const el = screen.getByText("Deadvlei at dawn").closest("[data-text-box]") as HTMLElement;
    expect(el.style.fontStyle).toBe("italic");
    expect(el.style.fontWeight).toBe("600");
    expect(el.style.letterSpacing).toBe("0.12em");
    expect(el.style.lineHeight).toBe("1.6");
  });

  it("draws a scrim behind text (flat or fading) and can anchor the text to the bottom", () => {
    // jsdom cannot hold var() or gradients, so the style object is checked directly.
    const fading = textBoxStyle(newCoverItem("text", { fill: { colour: "ink", opacity: 0.6, gradient: true }, valign: "bottom" }));
    expect(String(fading.background)).toContain("linear-gradient(to bottom, transparent, color-mix(in srgb, var(--studio-dark) 60%, transparent)");
    expect(fading).toMatchObject({ display: "flex", justifyContent: "flex-end" });
    const flat = textBoxStyle(newCoverItem("text", { fill: { colour: "#112233", opacity: 0.5 } }));
    expect(String(flat.background)).toBe("color-mix(in srgb, #112233 50%, transparent)");
    expect(textBoxStyle(newCoverItem("text", { fill: { colour: "url(x)", opacity: 1 } })).background).toBeUndefined();
    expect(textBoxStyle(newCoverItem("text"))).toEqual({});
    render(<StudioPageView page={withText({ fill: { colour: "ink", opacity: 0.6 } })} images={{}} />);
    expect(screen.getByText("Deadvlei at dawn").closest("[data-text-box]")).toBeTruthy();
  });

  it("sets the first letter large when the box has a drop cap", () => {
    render(<StudioPageView page={withText({ dropCap: true, text: "Sunday at the old house." })} images={{}} />);
    const cap = screen.getByText("S");
    expect(cap.getAttribute("data-drop-cap")).toBe("true");
    expect(cap.style.float).toBe("left");
    expect(cap.parentElement?.textContent).toBe("Sunday at the old house.");
  });

  it("draws a rect decoration as a filled block and lets a bleed item reach the trim", () => {
    const page = addCoverItem(newStudioPage("text"), newCoverItem("decoration", { decoration: "rect", colour: "terracotta", bleed: true, x: 0, y: 90, w: 100, h: 10 }));
    const { container } = render(<StudioPageView page={page} images={{}} />);
    const block = container.querySelector("[data-rect]") as HTMLElement;
    expect(block).toBeTruthy();
    const holder = block.parentElement as HTMLElement;
    expect(holder.style.left).toBe("0%");
    expect(holder.style.top).toBe("90%");
  });
});

describe("renderer: page extras", () => {
  it("prints the page number in the outer corner and not at all when none is given", () => {
    const { container, rerender } = render(<StudioPageView page={newStudioPage("full-caption")} images={{}} pageNumber={{ label: "7", side: "left" }} />);
    const n = screen.getByText("7");
    expect(n.getAttribute("data-page-number")).toBe("left");
    rerender(<StudioPageView page={newStudioPage("full-caption")} images={{}} pageNumber={null} />);
    expect(container.querySelector("[data-page-number]")).toBeNull();
  });

  it("draws a page border", () => {
    const page = { ...newStudioPage("text"), border: { colour: "gold", width: 0.3, inset: 3 } };
    const { container } = render(<StudioPageView page={page} images={{}} />);
    const b = container.querySelector("[data-page-border]") as HTMLElement;
    expect(b.style.inset).toBe("3%");
    expect(pageLineColour("gold")).toBe("var(--gold)");
    expect(pageLineColour("sage")).toBe("var(--studio-sage)");
    expect(pageLineColour("#aabbcc")).toBe("#aabbcc");
    expect(pageLineColour("expression(x)")).toBe("currentColor");
  });

  it("gives a caption to a layout that has none, at the page's own caption rectangle", () => {
    const page = { ...newStudioPage("two-rows"), text: "Spitzkoppe and the canyon", textRect: { x: 6, y: 88, w: 88, h: 7 } };
    render(<StudioPageView page={page} images={{}} palette={palette} />);
    const box = screen.getByText("Spitzkoppe and the canyon").parentElement as HTMLElement;
    expect(box.style.top).toBe("88%");
    expect(box.style.height).toBe("7%");
  });

  it("paints a hex page background and switches the default text to a light colour on a dark page", () => {
    const page = { ...newStudioPage("full-caption"), text: "Light on dark", background: "#1a1a1a" };
    const { container } = render(<StudioPageView page={page} images={{}} palette={palette} />);
    const sheet = container.querySelector(".book-page") as HTMLElement;
    expect(sheet.style.background).toContain("rgb(26, 26, 26)");
    expect(sheet.getAttribute("style")).not.toContain("oklch(0.28");
  });

  it("ignores a background that is not a colour", () => {
    const page = { ...newStudioPage("full-caption"), background: "url(x)" };
    const { container } = render(<StudioPageView page={page} images={{}} palette={palette} />);
    expect((container.querySelector(".book-page") as HTMLElement).style.background).not.toContain("url");
  });

  it("shows caption colour ivory on dark", () => {
    const page = { ...newStudioPage("full-caption"), text: "Ivory", textStyle: { font: "sans" as const, size: "small" as const, colour: "ivory" as const, align: "left" as const } };
    render(<StudioPageView page={page} images={{}} palette={palette} />);
    expect(screen.getByText("Ivory")).toBeTruthy();
  });
});
