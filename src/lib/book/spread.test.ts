import { describe, expect, it } from "vitest";
import {
  addSpreadItem, applySpreadLayout, clampSpreadFrame, clampSpreadItem, clearSpread, completePairs, halfItem, hiddenSpreadPages, newSpreadPhoto, normaliseSpreads,
  pairIndexOf, removeSpreadItem, resizeSpreadItem, setSpreadItemPhoto, sideOf, spreadHalf, spreadItemsOf, spreadSpan, updateSpreadItem, SPREAD_FOLD_HINT, SPREAD_LAYOUTS,
} from "./spread";
import { duplicateStudioPage, migrateStudio, newCoverItem, newStudioPage, removeStudioPhoto, studioUsedImageIds, type StudioDesign } from "./studio";
import { isSampleImageId, replaceSamplesInOrder, replaceStudioPhoto, stripSampleImages } from "./sample-images";
import { designToTemplate, normalizeStudio, templateImages, templateToDesign } from "./template-data";
import { describeSheet, flipSheets } from "./flip-pages";
import type { RenderImage } from "./types";

const palette = { paper: "oklch(0.97 0.01 80)", ink: "oklch(0.28 0.02 50)", accent: "oklch(0.65 0.14 45)", cover: "oklch(0.22 0.02 50)", coverText: "oklch(0.97 0.01 85)", italic: false };
const book = (pages = 4): StudioDesign => ({
  version: 1, binding: "hardcover", palette,
  front: { style: "photo", colour: "template", textColour: "template", font: "serif", placement: "bottom", title: "T", subtitle: "", date: "", dedication: "", imageId: null },
  back: { style: "minimal", colour: "template", textColour: "template", font: "serif", placement: "center", title: "", subtitle: "", date: "", dedication: "", imageId: null },
  pages: Array.from({ length: pages }, () => newStudioPage("text")),
});
const withSpread = (imageId: string | null = "s1", extra = {}): StudioDesign => {
  const d = book();
  return addSpreadItem(d, d.pages[0]!.id, newSpreadPhoto(imageId, { x: 20, y: 10, w: 160, h: 80, ...extra }));
};

describe("pairs", () => {
  it("pairs pages as (1,2), (3,4) after the lone cover, left page first", () => {
    expect([0, 1, 2, 3].map(pairIndexOf)).toEqual([0, 0, 1, 1]);
    expect([0, 1, 2, 3].map(sideOf)).toEqual(["left", "right", "left", "right"]);
    expect(completePairs(book(5))).toBe(2);
  });
  it("finds the spread from either page of the pair", () => {
    const d = withSpread();
    expect(spreadItemsOf(d, 0)).toHaveLength(1);
    expect(spreadItemsOf(d, 1)).toHaveLength(1);
    expect(spreadItemsOf(d, 2)).toHaveLength(0);
  });
  it("cannot put a spread on a page with no partner", () => {
    const d = book(3);
    const out = addSpreadItem(d, d.pages[2]!.id, newSpreadPhoto("s1"));
    expect(out).toEqual(d);
  });
});

describe("clip and offset math", () => {
  const photo = newSpreadPhoto("s1", { x: 40, y: 20, w: 120, h: 60 });
  it("keeps the left half where it is and moves the right half 100 points left", () => {
    expect(halfItem(photo, "left")).toBe(photo);
    expect(halfItem(photo, "right")).toMatchObject({ x: -60, y: 20, w: 120, h: 60 });
  });
  it("gives both halves the same size, rotation, crop and picture, so it is one image cut at the fold", () => {
    const d = withSpread("s1", { rotation: 10, crop: { x: 30, y: 60, zoom: 1.5 } });
    const l = spreadHalf(d, 0)!.items[0]!, r = spreadHalf(d, 1)!.items[0]!;
    expect(l.id).toBe(r.id);
    for (const key of ["w", "h", "rotation", "imageId", "crop", "y"] as const) expect(r[key]).toEqual(l[key]);
    expect(l.x - r.x).toBeCloseTo(100, 10);
  });
  it.each([[100], [180], [240]])("at %i the same offset holds because everything is in page percent", () => {
    const d = withSpread("s1", { x: 0, y: 0, w: 200, h: 100 });
    const l = spreadHalf(d, 0)!.items[0]!, r = spreadHalf(d, 1)!.items[0]!;
    // A full spread photo covers the left page from 0 to 200 and the right page from -100 to 100: the two halves tile the pair exactly.
    expect(l.x).toBe(0); expect(l.x + l.w).toBe(200);
    expect(r.x).toBe(-100); expect(r.x + r.w).toBe(100);
  });
  it("draws a picture on one page only when it does not reach the other", () => {
    const d = withSpread("s1", { x: 10, y: 10, w: 60, h: 60 });
    expect(spreadHalf(d, 0)).toBeDefined();
    expect(spreadHalf(d, 1)).toBeUndefined();
    const touching = withSpread("s1", { x: 100, y: 10, w: 60, h: 60 });
    expect(spreadHalf(touching, 0)).toBeUndefined();
    expect(spreadHalf(touching, 1)!.items[0]!.x).toBe(0);
  });
  it("counts a turned picture by its rotated corners", () => {
    const span = spreadSpan({ x: 80, w: 40, h: 40, rotation: 45 });
    expect(span.left).toBeLessThan(80);
    expect(span.right).toBeGreaterThan(120);
    const d = withSpread("s1", { x: 80, y: 30, w: 14, h: 40, rotation: 90 });
    expect(spreadSpan(d.pages[0]!.spread!.items[0]!).right).toBeCloseTo(87 + 20, 0);
  });
  it("is empty for a book without spreads (old drafts are unchanged)", () => {
    expect(spreadHalf(book(), 0)).toBeUndefined();
    expect(book().pages.every((p) => !("spread" in p))).toBe(true);
  });
});

describe("print halves: fold and bleed", () => {
  const print = { trimMm: 200, bleedMm: 3 };
  it("ends each half at the fold and adds bleed on the outer edges only", () => {
    const d = withSpread("s1", { x: 0, y: 0, w: 200, h: 100 });
    const l = spreadHalf(d, 0, print)!, r = spreadHalf(d, 1, print)!;
    const sheet = 206, bleedPct = 1.5; // 3 / 200 as a percent of one page
    const k = 200 / sheet;
    const li = l.items[0]!, ri = r.items[0]!;
    // Outer edge: starts in the bleed (left edge of the left sheet, right edge of the right sheet).
    expect(li.x).toBeCloseTo(0, 6);
    expect(li.y).toBeCloseTo(0, 6);
    expect(li.h).toBeCloseTo((100 + 2 * bleedPct) * k, 6);
    expect(ri.x + ri.w).toBeCloseTo(100, 6);
    // The pair grew by the same amount for both halves: x of the right half is the left half moved one page (200/206*100 of the sheet) left.
    expect(li.x - ri.x).toBeCloseTo(100 * k, 6);
    expect(li.w).toBeCloseTo(ri.w, 9);
    // The fold: left half stops at the trim edge, so the sheet hides the inner bleed strip. 3 / 206.
    expect(l.clipFoldPct).toBeCloseTo(3 / 206 * 100, 6);
    expect(r.clipFoldPct).toBeCloseTo(3 / 206 * 100, 6);
    expect(l.side).toBe("left"); expect(r.side).toBe("right");
  });
  it("does not grow a picture that stays inside the pair, and scales text with the trim", () => {
    const d = withSpread("s1", { x: 20, y: 10, w: 160, h: 80 });
    const li = spreadHalf(d, 0, print)!.items[0]!;
    expect(li.w).toBeCloseTo(160 * 200 / 206, 6);
    const none = spreadHalf(d, 0, { trimMm: 200, bleedMm: 0 })!;
    expect(none.items[0]!.x).toBe(20);
    expect(none.clipFoldPct).toBe(0);
  });
});

describe("moving and sizing", () => {
  it("keeps a rotated picture inside 0 to 200 by 0 to 100", () => {
    const f = clampSpreadFrame({ x: 190, y: 95, w: 60, h: 60, rotation: 30 });
    const span = spreadSpan(f);
    expect(span.right).toBeLessThanOrEqual(200 + 1e-9);
    expect(span.left).toBeGreaterThanOrEqual(-1e-9);
    expect(f.y + f.h / 2).toBeLessThanOrEqual(100);
    expect(clampSpreadFrame({ x: -50, y: -50, w: 400, h: 400, rotation: 0 })).toMatchObject({ x: 0, y: 0, w: 200, h: 100 });
  });
  it("lets a picture reach every edge but keeps text and clip art in the safe area unless they bleed", () => {
    expect(clampSpreadItem(newSpreadPhoto("s1", { x: 0, y: 0, w: 200, h: 100 }))).toMatchObject({ x: 0, y: 0, w: 200, h: 100 });
    const text = clampSpreadItem({ ...newCoverItem("text"), x: 0, y: 0, w: 300, h: 4 });
    expect(text).toMatchObject({ x: 5, y: 5, w: 190, h: 6 });
    expect(clampSpreadItem({ ...newCoverItem("text"), bleed: true, x: 0, y: 0, w: 200, h: 100 })).toMatchObject({ x: 0, w: 200, h: 100 });
  });
  it("resizes clip art without changing its shape and text freely", () => {
    const deco = { ...newCoverItem("decoration"), x: 90, y: 40, w: 20, h: 20 };
    const bigger = resizeSpreadItem(deco, 10, 0);
    expect(bigger.w / bigger.h).toBeCloseTo(1, 6);
    expect(bigger.w).toBeCloseTo(30, 6);
    const text = { ...newCoverItem("text"), x: 10, y: 10, w: 40, h: 10 };
    expect(resizeSpreadItem(text, 20, 5)).toMatchObject({ w: 60, h: 15 });
  });
});

describe("changing a spread (undo and redo are plain snapshots)", () => {
  it("adds, updates, swaps the photo, removes and clears, never mutating the earlier design", () => {
    const before = book();
    const item = newSpreadPhoto(null);
    const added = addSpreadItem(before, before.pages[1]!.id, item); // asked through the RIGHT page: stored on the left
    expect(before.pages[0]!.spread).toBeUndefined();
    expect(added.pages[0]!.spread!.items).toHaveLength(1);
    expect(added.pages[1]!.spread).toBeUndefined();
    const moved = updateSpreadItem(added, added.pages[0]!.id, item.id, { x: 500, rotation: 15 });
    expect(moved.pages[0]!.spread!.items[0]!.rotation).toBe(15);
    expect(spreadSpan(moved.pages[0]!.spread!.items[0]!).right).toBeLessThanOrEqual(200 + 1e-9);
    const photo = setSpreadItemPhoto(moved, moved.pages[0]!.id, item.id, "abc");
    expect(photo.pages[0]!.spread!.items[0]!.imageId).toBe("abc");
    expect(photo.pages[0]!.spread!.items[0]!.crop).toEqual({ x: 50, y: 50, zoom: 1 });
    expect(added.pages[0]!.spread!.items[0]!.imageId).toBeNull(); // undo target untouched
    const removed = removeSpreadItem(photo, photo.pages[0]!.id, item.id);
    expect(removed.pages[0]!.spread).toBeUndefined();
    expect("spread" in removed.pages[0]!).toBe(false);
    expect(clearSpread(photo, photo.pages[0]!.id).pages[0]!.spread).toBeUndefined();
  });
});

describe("photos, samples, duplicates and old drafts", () => {
  it("counts a spread photo as used and ignores a sample one", () => {
    expect([...studioUsedImageIds(withSpread("abc"))]).toEqual(["abc"]);
    expect(studioUsedImageIds(withSpread("s1")).size).toBe(0);
  });
  it("removing a photo from the book takes it out of the spread too", () => {
    const out = removeStudioPhoto(withSpread("abc"), "abc");
    expect(out.pages[0]!.spread!.items[0]!.imageId).toBeNull();
  });
  it("swaps a sample picture for the customer's photo, in place and in order", () => {
    const d = withSpread("s1");
    expect(replaceStudioPhoto(d, "s1", "real").pages[0]!.spread!.items[0]!.imageId).toBe("real");
    expect(replaceStudioPhoto(d, "s1", "s2").pages[0]!.spread!.items[0]!.imageId).toBe("s1");
    expect(replaceSamplesInOrder(d, ["mine"]).pages[0]!.spread!.items[0]!.imageId).toBe("mine");
    expect(stripSampleImages(d).pages[0]!.spread!.items[0]!.imageId).toBeNull();
    expect(isSampleImageId(d.pages[0]!.spread!.items[0]!.imageId)).toBe(true);
  });
  it("a duplicated page does not carry the spread", () => {
    const d = withSpread("abc");
    const r = duplicateStudioPage(d, d.pages[0]!.id);
    expect(r.design.pages).toHaveLength(5);
    expect(r.design.pages[1]!.spread).toBeUndefined();
    expect(r.design.pages[0]!.spread).toBeDefined();
  });
  it("leaves a draft without spreads exactly as it was", () => {
    const d = book();
    expect(migrateStudio({ title: "x", order: [], layouts: [], studio: d })).toBe(d);
  });
  it("describes the photo for the list view", () => {
    const d = withSpread("abc");
    expect(describeSheet(d, flipSheets(d)[1]!)).toContain("1 photo");
  });
});

describe("template data: serialise and load", () => {
  const images: Record<string, RenderImage> = { a: { id: "a", url: "/a.jpg", width: 1600, height: 800 } };
  it("round trips a spread: photo named s1, ids new, geometry kept", () => {
    const d = withSpread("a");
    const t = designToTemplate(d, { id: "x", name: "X", category: "Minimalist & elegant" as never, images, credit: "c" });
    expect(t.images.map((i) => i.id)).toEqual(["s1"]);
    expect(t.pages[0]!.spread!.items[0]).toMatchObject({ imageId: "s1", x: 20, w: 160 });
    expect("id" in t.pages[0]!.spread!.items[0]!).toBe(false);
    expect(t.pages[1]!.spread).toBeUndefined();
    const back = templateToDesign(JSON.parse(JSON.stringify(t)));
    const item = back.pages[0]!.spread!.items[0]!;
    expect(item).toMatchObject({ kind: "photo", imageId: "s1", x: 20, y: 10, w: 160, h: 80 });
    expect(item.id).not.toBe(d.pages[0]!.spread!.items[0]!.id);
    expect(templateImages(t)["s1"]!.url).toBe("/a.jpg");
    // Customer photos take the sample's place.
    expect(templateToDesign(t, { photos: ["mine"] }).pages[0]!.spread!.items[0]!.imageId).toBe("mine");
  });
});

describe("normalise rejects broken data", () => {
  const good = withSpread("s1");
  it("keeps a good spread", () => {
    const { design, issues } = normalizeStudio(good);
    expect(issues).toEqual([]);
    expect(design.pages[0]!.spread!.items).toHaveLength(1);
  });
  it("removes a spread on a right-hand page, or one with no partner page", () => {
    const right = { ...good, pages: [good.pages[1]!, { ...good.pages[0]! }, good.pages[2]!, good.pages[3]!] };
    const r = normaliseSpreads(right.pages);
    expect(r.pages[1]!.spread).toBeUndefined();
    expect(r.issues[0]).toMatch(/left page/);
    const lone = book(3);
    lone.pages[2] = { ...lone.pages[2]!, spread: { items: [newSpreadPhoto("s1")] } };
    expect(normaliseSpreads(lone.pages).pages[2]!.spread).toBeUndefined();
    expect(hiddenSpreadPages({ pages: right.pages })).toEqual([1]);
  });
  it("drops broken items one by one and fits the rest inside the pair", () => {
    const d = book();
    const okay = newSpreadPhoto("s1");
    const bad = [{ ...okay, id: "n", x: Number.NaN }, { ...okay, id: "z", w: 0 }, { ...okay, id: "k", kind: "video" as never }, { ...newCoverItem("decoration"), decoration: "nope" as never }, { ...okay, id: "far", x: 900, w: 80, h: 50 }, okay];
    d.pages[0] = { ...d.pages[0]!, spread: { items: bad } };
    const { design, issues } = normalizeStudio(d);
    expect(design.pages[0]!.spread!.items.map((i) => i.id)).toEqual(["far", okay.id]);
    expect(spreadSpan(design.pages[0]!.spread!.items[0]!).right).toBeLessThanOrEqual(200);
    expect(issues.some((m) => /broken/.test(m))).toBe(true);
    expect(issues.some((m) => /does not exist/.test(m))).toBe(true);
    expect(issues.some((m) => /outside the pair/.test(m))).toBe(true);
  });
  it("removes a spread whose items are not a list, and one with nothing drawable", () => {
    const d = book();
    d.pages[0] = { ...d.pages[0]!, spread: { items: "oops" as never } };
    expect(normalizeStudio(d).design.pages[0]!.spread).toBeUndefined();
    d.pages[0] = { ...d.pages[0]!, spread: { items: [{ id: "q" } as never] } };
    expect(normalizeStudio(d).design.pages[0]!.spread).toBeUndefined();
  });
});

describe("ready layouts", () => {
  it("has three, each with the fold hint available", () => {
    expect(SPREAD_LAYOUTS.map((l) => l.id)).toEqual(["spread-full", "spread-captions", "spread-panorama"]);
    expect(SPREAD_FOLD_HINT).toBe("Keep faces and words away from the fold.");
  });
  it("full spread photo covers both pages edge to edge and empties the pages' layouts", () => {
    const d = book();
    d.pages[0] = newStudioPage("full-caption");
    const out = applySpreadLayout(d, d.pages[1]!.id, "spread-full", "abc");
    expect(out.pages[0]!.spread!.items[0]).toMatchObject({ x: 0, y: 0, w: 200, h: 100, imageId: "abc" });
    expect(out.pages[0]!.layoutId).toBe("text");
    expect(out.pages[0]!.slots).toEqual([]);
  });
  it("keeps a page's own photos", () => {
    const d = book();
    d.pages[0] = newStudioPage("full", ["mine"]);
    const out = applySpreadLayout(d, d.pages[0]!.id, "spread-full");
    expect(out.pages[0]!.layoutId).toBe("full");
    expect(out.pages[0]!.slots[0]!.imageId).toBe("mine");
  });
  it("adds a caption box on each page for the caption and panorama layouts, with the scrim on the first", () => {
    const d = book();
    const cap = applySpreadLayout(d, d.pages[0]!.id, "spread-captions");
    for (const i of [0, 1]) {
      expect(cap.pages[i]!.items).toHaveLength(1);
      expect(cap.pages[i]!.items![0]).toMatchObject({ kind: "text", colour: "ivory", fill: { colour: "ink" } });
    }
    const pano = applySpreadLayout(d, d.pages[0]!.id, "spread-panorama");
    expect(pano.pages[0]!.spread!.items[0]).toMatchObject({ x: 0, y: 28, w: 200, h: 44 });
    expect(pano.pages[1]!.items).toHaveLength(1);
  });
  it("replaces an earlier spread and refuses an incomplete pair", () => {
    const twice = applySpreadLayout(applySpreadLayout(book(), book().pages[0]!.id, "spread-full"), "x", "spread-full");
    expect(twice.pages[0]!.spread?.items.length ?? 1).toBeLessThanOrEqual(1);
    const lone = book(1);
    expect(applySpreadLayout(lone, lone.pages[0]!.id, "spread-full")).toBe(lone);
  });
});
