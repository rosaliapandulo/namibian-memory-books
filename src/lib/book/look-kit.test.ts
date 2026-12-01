import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LOOK_KITS, KIT_TEXTURES, kitArtFor, kitOf, markKitPages, pageKitRole } from "./look-kit";
import { DESIGN_TEMPLATES, applyDesignTemplate, applyLook, getDesignTemplate, lookWouldOverwrite } from "./design-templates";
import { CLIPART_LIBRARY, newStudioPage, type StudioDesign } from "./studio";
import { parseColour } from "./readable-colour";

const css = readFileSync(path.resolve(__dirname, "../../styles-kit.css"), "utf8");
const ids = Object.keys(LOOK_KITS);
const visible = (a: { x: number; y: number; w: number; h: number }) => ({
  w: Math.min(100, a.x + a.w) - Math.max(0, a.x), h: Math.min(100, a.y + a.h) - Math.max(0, a.y),
});

describe("look kit data", () => {
  it("covers at least six templates from different occasions", () => {
    expect(ids.length).toBeGreaterThanOrEqual(6);
    const cats = new Set(ids.map((id) => getDesignTemplate(id)?.category));
    expect(cats.size).toBeGreaterThanOrEqual(5);
  });
  for (const id of ids) {
    const kit = LOOK_KITS[id]!;
    const t = getDesignTemplate(id);
    it(`${id}: template exists with a five colour palette that renders the kit`, () => {
      expect(t).toBeDefined();
      expect(t!.palette.look).toBe(id);
      for (const k of ["paper", "ink", "accent", "cover", "coverText"] as const) expect(parseColour(t!.palette[k])).toBeTruthy();
      expect(KIT_TEXTURES).toContain(kit.texture);
    });
    it(`${id}: one to three pieces of art that exist, run off the page edge and stay in a corner`, () => {
      const clips = new Set(kit.art.map((a) => a.clip));
      expect(clips.size).toBeGreaterThanOrEqual(1);
      expect(clips.size).toBeLessThanOrEqual(3);
      for (const a of kit.art) {
        expect(CLIPART_LIBRARY.some((c) => c.id === a.clip)).toBe(true);
        expect(a.x < 0 || a.y < 0 || a.x + a.w > 100 || a.y + a.h > 100).toBe(true);
        const v = visible(a);
        expect(v.w).toBeLessThanOrEqual(32);
        expect(v.h).toBeLessThanOrEqual(32);
      }
      for (const role of ["cover", "start", "accent"] as const) expect(kitArtFor(kit, role).length).toBeGreaterThan(0);
    });
  }
  it("leaves the other templates without a kit", () => {
    const others = DESIGN_TEMPLATES.filter((t) => !LOOK_KITS[t.id]);
    expect(others.length).toBeGreaterThan(0);
    for (const t of others) expect(t.palette.look).toBeUndefined();
  });
});

describe("where the art appears", () => {
  it("marks the first page and then only every Nth page", () => {
    const kit = LOOK_KITS["cream-gold-wedding"]!;
    const pages = Array.from({ length: 24 }, () => newStudioPage("full-caption"));
    const marked = markKitPages(pages, kit);
    expect(marked[0]!.kit).toBe("start");
    const accents = marked.filter((p) => p.kit === "accent").length;
    expect(accents).toBeGreaterThan(0);
    expect(accents).toBeLessThanOrEqual(Math.ceil(24 / kit.every));
    expect(marked.filter((p) => !p.kit).length).toBeGreaterThan(24 / 2);
    expect(pageKitRole(0, kit)).toBe("start");
  });
  it("removes marks when there is no kit", () => {
    const pages = markKitPages([newStudioPage("full")], LOOK_KITS["cream-gold-wedding"]!);
    expect(markKitPages(pages, undefined)[0]!.kit).toBeUndefined();
  });
  it("finds the kit from a palette", () => {
    expect(kitOf(getDesignTemplate("cream-gold-wedding")!.palette)).toBe(LOOK_KITS["cream-gold-wedding"]);
    expect(kitOf(undefined)).toBeUndefined();
    expect(kitOf({ ...getDesignTemplate("charcoal-album")!.palette })).toBeUndefined();
  });
});

const book = (): StudioDesign => {
  const base = applyDesignTemplate({
    version: 1, binding: "hardcover",
    front: { style: "editorial", colour: "ivory", textColour: "dark", font: "serif", placement: "bottom", title: "My book", subtitle: "", date: "", dedication: "", imageId: "a" },
    back: { style: "minimal", colour: "ivory", textColour: "dark", font: "serif", placement: "center", title: "", subtitle: "", date: "", dedication: "", imageId: null },
    pages: [newStudioPage("full-caption", ["a"]), newStudioPage("two-rows", ["b", "c"])],
  } as StudioDesign, getDesignTemplate("cream-gold-wedding")!, ["a", "b", "c"]);
  return base;
};

describe("Change look", () => {
  it("marks pages when a template with a kit is applied", () => {
    const d = book();
    expect(d.palette?.look).toBe("cream-gold-wedding");
    expect(d.pages[0]!.kit).toBe("start");
  });
  it("swaps palette, fonts and art but keeps photos, words and page layouts", () => {
    const d = book();
    d.pages[0]!.text = "Our day";
    const next = applyLook(d, getDesignTemplate("orange-cream-birthday")!);
    expect(next.palette).toEqual(getDesignTemplate("orange-cream-birthday")!.palette);
    expect(next.palette?.look).toBe("orange-cream-birthday");
    expect(next.front.font).toBe("sans");
    expect(next.back.font).toBe("sans");
    expect(next.front.colour).toBe("template");
    expect(next.templateId).toBe(d.templateId);
    expect(next.front.title).toBe("My book");
    expect(next.pages.map((p) => p.id)).toEqual(d.pages.map((p) => p.id));
    expect(next.pages.map((p) => p.layoutId)).toEqual(d.pages.map((p) => p.layoutId));
    expect(next.pages.map((p) => p.slots)).toEqual(d.pages.map((p) => p.slots));
    expect(next.pages.map((p) => p.text)).toEqual(d.pages.map((p) => p.text));
    expect(d.palette?.look).toBe("cream-gold-wedding");
  });
  it("does not change the book for a template without a kit", () => {
    const d = book();
    expect(applyLook(d, getDesignTemplate("charcoal-album")!)).toBe(d);
  });
  it("asks only when manual colour or font choices would be replaced", () => {
    const d = book();
    expect(lookWouldOverwrite(d)).toBe(false);
    expect(lookWouldOverwrite({ ...d, front: { ...d.front, colour: "sage" } })).toBe(true);
    expect(lookWouldOverwrite({ ...d, front: { ...d.front, font: "sans" } })).toBe(true);
    expect(lookWouldOverwrite({ ...d, back: { ...d.back, colour: "rose" } })).toBe(true);
  });
});

describe("kit stylesheet", () => {
  const uris = [...css.matchAll(/--kit-tex-(\w+):\s*url\("([^"]+)"\)/g)];
  it("has one small texture per name, each under 2 KB", () => {
    expect(uris.map((m) => m[1]).sort()).toEqual([...KIT_TEXTURES].sort());
    for (const m of uris) expect(Buffer.byteLength(m[2]!)).toBeLessThan(2048);
  });
  it("is skipped when the visitor asked to save data, except on print sheets", () => {
    expect(css).toMatch(/data-save-data="on"/);
    expect(css).toMatch(/prefers-reduced-data/);
    expect(css).toMatch(/:not\(\.print-sheet/);
  });
  it("never animates", () => {
    expect(css).not.toMatch(/animation|transition|@keyframes/);
  });
});
