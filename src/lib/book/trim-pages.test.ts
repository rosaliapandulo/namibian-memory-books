import { describe, expect, it } from "vitest";
import { arrangeDesign } from "./auto-arrange";
import { applyDesignTemplate, DESIGN_TEMPLATES } from "./design-templates";
import { autofillStudio, migrateStudio, newStudioPage, type StudioDesign } from "./studio";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i + 1}`);
const sizes = (list: string[]) => Object.fromEntries(list.map((id) => [id, { width: 4000, height: 3000 }]));
const blank = (extra: Partial<StudioDesign> = {}): StudioDesign => ({ ...migrateStudio({ title: "T", order: [], layouts: [] }), pages: [], ...extra });
const children = (sizeId: StudioDesign["sizeId"] = "a5-landscape"): StudioDesign => blank({ sizeId, kind: "children" });
const mixed = DESIGN_TEMPLATES.find((t) => !t.interior)!;

describe("page limits follow the kind of book", () => {
  it("autofill stops a children's book at 32 pages and a photo book at 100", () => {
    const list = ids(150);
    const kids = autofillStudio(children(), list, { style: "big" });
    expect(kids.design.pages).toHaveLength(32);
    expect(kids.unplaced).toBe(150 - 1 - 32);
    const photo = autofillStudio(blank(), list, { style: "big" });
    expect(photo.design.pages).toHaveLength(100);
  });
  it("arrange stops a children's book at 32 pages and says so", () => {
    const list = ids(400);
    const r = arrangeDesign(children("a5-portrait"), list, sizes(list));
    expect(r.design.pages.length).toBeLessThanOrEqual(32);
    expect(r.unplaced).toBeGreaterThan(0);
    expect(r.placed + r.unplaced).toBe(400);
  });
  it("a theme gives a new children's book 12 pages and a photo book 20", () => {
    expect(applyDesignTemplate(children("square-15"), mixed, []).pages).toHaveLength(12);
    expect(applyDesignTemplate(blank(), mixed, []).pages).toHaveLength(20);
    expect(applyDesignTemplate(blank({ sizeId: "square-30" }), mixed, []).pages).toHaveLength(20);
  });
  it("a theme never grows a children's book past 32 pages, even with many photos", () => {
    const d = applyDesignTemplate(children(), mixed, ids(200));
    expect(d.pages.length).toBeLessThanOrEqual(32);
    expect(d.pages.length).toBeGreaterThanOrEqual(12);
  });
  it("keeps the shape and kind when a theme is applied", () => {
    const d = applyDesignTemplate({ ...children("a5-portrait"), pages: [newStudioPage("full-caption", [])] }, mixed, []);
    expect([d.sizeId, d.kind]).toEqual(["a5-portrait", "children"]);
  });
});

describe("a turned photo frame keeps inside a page that is not square", () => {
  const f = (w: number, h: number, rotation: number) => ({ x: 10, y: 10, w, h, rotation });
  it("is the same as before on a square page", async () => {
    const { clampPhotoFrame } = await import("./studio");
    const r = clampPhotoFrame(f(60, 100, 90));
    expect(r.w).toBeCloseTo(60, 6);
    expect(r.h).toBeCloseTo(100, 6);
    expect(clampPhotoFrame(f(60, 100, 90), 1)).toEqual(r);
  });
  it("turns a frame a quarter turn on a landscape page using real lengths", async () => {
    const { clampPhotoFrame } = await import("./studio");
    // page 1.5 times wider than tall. Turned 90 degrees, a frame of w x h percent covers (h / 1.5) percent across and (w * 1.5) percent down.
    const fits = clampPhotoFrame(f(60, 100, 90), 1.5);
    expect(fits.w).toBeCloseTo(60, 6);
    const tooTall = clampPhotoFrame(f(80, 60, 90), 1.5);
    expect(tooTall.w * 1.5).toBeCloseTo(100, 6);
    expect(tooTall.h / tooTall.w).toBeCloseTo(60 / 80, 6);
    // a frame centred near the edge is pulled in by its real half-width (h / 1.5 / 2 percent)
    const edge = clampPhotoFrame({ x: 0, y: 20, w: 40, h: 60, rotation: 90 }, 1.5);
    expect(edge.x + edge.w / 2).toBeCloseTo(60 / 1.5 / 2, 6);
  });
  it("turns a frame a quarter turn on a portrait page", async () => {
    const { clampPhotoFrame } = await import("./studio");
    const r = clampPhotoFrame(f(100, 60, 90), 0.5);
    // across: h / 0.5 would be 120 percent, so the frame shrinks until its turned width fits
    expect(r.h / 0.5).toBeCloseTo(100, 6);
  });
});
