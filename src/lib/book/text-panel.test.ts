import { describe, expect, it } from "vitest";
import { contrastRatio } from "./readable-colour";
import { newTextPanel, panelBackdrop, panelContrast, panelCss, panelTextColour, PANEL_MIN_CONTRAST, sanitisePanel } from "./text-panel";

describe("text on a colour panel", () => {
  it("keeps the words readable on every swatch and on dark and light palette colours", () => {
    for (const colour of ["ivory", "terracotta", "sage", "ink", "rose", "#112233", "#fdf3d0", "#2a6f4b", "oklch(0.55 0.15 250)", "#ffd24a"]) {
      for (const wanted of ["ink", "ivory", "sage", "gold", undefined] as const) {
        const panel = newTextPanel(colour, 1);
        const chosen = panelTextColour(panel, wanted);
        expect(["ink", "ivory"].includes(chosen) || chosen === wanted, `${colour}/${wanted}`).toBe(true);
        // Whatever the customer picked, the colour drawn is the clearer of the two or one that already passes.
        expect(panelContrast(panel, chosen), `${colour} with ${wanted} gives ${chosen}`).toBeGreaterThanOrEqual(Math.min(PANEL_MIN_CONTRAST, 3));
      }
    }
  });

  it("swaps ink for ivory on a dark panel and keeps a readable choice", () => {
    expect(panelTextColour(newTextPanel("ink"), "ink")).toBe("ivory");
    expect(panelTextColour(newTextPanel("ivory"), "ivory")).toBe("ink");
    expect(panelTextColour(newTextPanel("ivory"), "ink")).toBe("ink");
    expect(panelTextColour(undefined, "sage")).toBe("sage");
    expect(contrastRatio("#000000", "#ffffff")).toBeGreaterThan(20);
  });

  it("clamps opacity to 0.5 to 1 and radius to 0 to 8", () => {
    expect(newTextPanel("sage", 0.1).opacity).toBe(0.5);
    expect(newTextPanel("sage", 3).opacity).toBe(1);
    expect(sanitisePanel({ colour: "sage", opacity: -1, radius: 99 })).toEqual({ colour: "sage", opacity: 0.5, radius: 8 });
    expect(sanitisePanel({ colour: "sage" })).toEqual({ colour: "sage", opacity: 0.9, radius: 4 });
  });

  it("refuses anything that could inject CSS", () => {
    expect(sanitisePanel({ colour: "red; background:url(x)", opacity: 1 })).toBeUndefined();
    expect(sanitisePanel({ colour: "var(--x)", opacity: 1 })).toBeUndefined();
    expect(sanitisePanel(null)).toBeUndefined();
    expect(sanitisePanel("sage")).toBeUndefined();
    expect(panelCss({ colour: "red;x", opacity: 1 })).toBeUndefined();
  });

  it("paints a swatch through its variable and blends below full opacity", () => {
    expect(panelCss(newTextPanel("sage", 1))).toBe("var(--studio-sage)");
    expect(panelCss(newTextPanel("sage", 0.8))).toBe("color-mix(in srgb, var(--studio-sage) 80%, transparent)");
    expect(panelCss(newTextPanel("#fdf3d0", 1))).toBe("#fdf3d0");
    expect(panelBackdrop(newTextPanel("ink"))).toMatch(/^oklch/);
  });
});
