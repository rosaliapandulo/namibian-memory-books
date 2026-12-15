import { describe, expect, it } from "vitest";
import { STUDIO_COLOUR_VALUES, contrastRatio, coverBackgroundColour, newTextColourFor, pageBackgroundColour, parseColour, readableItemColour, relativeLuminance } from "./readable-colour";
import { migrateStudio } from "./studio";
import { getDesignTemplate, selectCoverDesign } from "./design-templates";

describe("parseColour", () => {
  it("reads hex, rgb and oklch", () => {
    expect(parseColour("#000000")).toEqual({ r: 0, g: 0, b: 0 });
    expect(parseColour("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseColour("rgb(255, 0, 0)")).toEqual({ r: 255, g: 0, b: 0 });
    const white = parseColour("oklch(1 0 0)")!;
    expect(white.r).toBeGreaterThan(250);
    const black = parseColour("oklch(0 0 0)")!;
    expect(black.r).toBeLessThan(3);
  });
  it("returns null for things it cannot read", () => {
    expect(parseColour("var(--studio-dark)")).toBeNull();
    expect(parseColour("")).toBeNull();
    expect(parseColour(undefined)).toBeNull();
  });
});

describe("contrast maths", () => {
  it("matches the WCAG definition at the extremes", () => {
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 3);
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBeCloseTo(0, 3);
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 3);
  });
});

describe("readableItemColour", () => {
  it("picks ivory on dark backgrounds and ink on light ones", () => {
    expect(readableItemColour("#1b1b1b")).toBe("ivory");
    expect(readableItemColour("oklch(0.2 0.005 60)")).toBe("ivory");
    expect(readableItemColour("#faf5ec")).toBe("ink");
    expect(readableItemColour("oklch(0.97 0.01 85)")).toBe("ink");
  });
  it("keeps ink when the background is unknown", () => {
    expect(readableItemColour(undefined)).toBe("ink");
    expect(readableItemColour("var(--nope)")).toBe("ink");
  });
  it("reaches 3.5 to 1 against every named studio colour", () => {
    for (const name of ["ivory", "terracotta", "sage", "ink", "rose"] as const) {
      const bg = STUDIO_COLOUR_VALUES[name];
      const pick = readableItemColour(bg);
      const textColour = pick === "ivory" ? "oklch(0.992 0.007 85)" : "oklch(0.26 0.022 53)";
      expect(contrastRatio(textColour, bg)).toBeGreaterThanOrEqual(3.5);
    }
  });
});

describe("new text box colour", () => {
  it("is ivory on a dark template cover and ink on a light one", () => {
    const base = migrateStudio({ title: "T", order: [], layouts: [] });
    const dark = getDesignTemplate("charcoal-gallery")!;
    const light = getDesignTemplate("cream-gold-wedding")!;
    const darkDesign = selectCoverDesign(base, dark, "general", []);
    const lightDesign = selectCoverDesign(base, light, "general", []);
    expect(newTextColourFor(darkDesign, "front")).toBe("ivory");
    expect(newTextColourFor(lightDesign, "front")).toBe("ink");
  });
  it("follows an explicit ink cover colour", () => {
    const base = migrateStudio({ title: "T", order: [], layouts: [] });
    const design = { ...base, front: { ...base.front, colour: "ink" as const } };
    expect(coverBackgroundColour(design.front, design.palette)).toBeTruthy();
    expect(newTextColourFor(design, "front")).toBe("ivory");
  });
  it("uses the page background on interior pages", () => {
    const base = migrateStudio({ title: "T", order: [], layouts: [] });
    const dark = selectCoverDesign(base, getDesignTemplate("charcoal-gallery")!, "general", []);
    const page = { id: "p", layoutId: "full-caption", slots: [], text: "" } as unknown as Parameters<typeof pageBackgroundColour>[0];
    expect(newTextColourFor(dark, "page", page)).toBe("ivory");
    expect(newTextColourFor(dark, "page", { ...page, background: "ivory" })).toBe("ink");
    expect(newTextColourFor(dark, "page", { ...page, background: "ink" })).toBe("ivory");
  });
});
