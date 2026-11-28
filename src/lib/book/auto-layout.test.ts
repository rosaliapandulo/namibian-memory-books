import { describe, expect, it } from "vitest";
import { autoLayout, bestPageFor, MAX_CROP_LOSS, type AutoPhoto } from "./auto-layout";
import { getLayout } from "./layouts";

const ph = (id: string, w: number, h: number): AutoPhoto => ({ id, width: w, height: h });
const land = (n: number, from = 1) => Array.from({ length: n }, (_, i) => ph(`l${from + i}`, 4000, 3000));
const port = (n: number, from = 1) => Array.from({ length: n }, (_, i) => ph(`p${from + i}`, 3000, 4000));

describe("auto layout", () => {
  it("is deterministic and keeps the owner's order", () => {
    const photos = [...land(3), ...port(3, 4), ...land(2, 7), ...port(2, 9)];
    const a = autoLayout(photos);
    expect(JSON.stringify(autoLayout(photos))).toBe(JSON.stringify(a));
    expect(a.flatMap((p) => p.slots.map((s) => s.photoId))).toEqual(photos.map((p) => p.id));
  });

  it("places every photo once and fills only slots the layout has", () => {
    const photos = Array.from({ length: 23 }, (_, i) => ph(`x${i}`, i % 3 ? 4000 : 3000, i % 3 ? 3000 : 4000));
    const pages = autoLayout(photos);
    expect(pages.reduce((n, p) => n + p.slots.length, 0)).toBe(23);
    for (const p of pages) expect(p.slots.length).toBe(getLayout(p.layoutId).slots.length);
  });

  it("gives one portrait a layout with a portrait slot and one landscape a landscape slot", () => {
    const [pp] = autoLayout(port(1), { style: "big" });
    const [ll] = autoLayout(land(1), { style: "big" });
    expect(pp!.layoutId).toBe("memory-details");
    expect(pp!.slots[0]!.aspect).toBeCloseTo(0.636, 2);
    expect(ll!.layoutId).toBe("one-centered");
    expect(ll!.slots[0]!.aspect).toBeCloseTo(1.25, 2);
  });

  it("keeps crop under 35 percent for ordinary photo mixes", () => {
    const photos = [...land(2), ...port(2, 3), ...land(1, 5), ...port(1, 6), ...land(4, 7), ...port(4, 11)];
    for (const style of ["mixed", "big", "collage"] as const) {
      for (const page of autoLayout(photos, { style })) for (const s of page.slots) expect(s.loss, `${style} ${page.layoutId}`).toBeLessThanOrEqual(MAX_CROP_LOSS);
    }
  });

  it("picks a pair layout from the orientations", () => {
    expect(autoLayout(port(2))[0]!.layoutId).toBe("two-feature");
    expect(autoLayout(land(2))[0]!.layoutId).toBe("two-creative");
  });

  it("lays 24 mixed photos out page by page (exact result, mixed style)", () => {
    const photos = Array.from({ length: 24 }, (_, i) => (i % 3 === 0 ? ph("p" + i, 3000, 4000) : ph("l" + i, 4000, 3000)));
    const pages = autoLayout(photos);
    expect(pages.map((p) => [p.layoutId, p.slots.length, p.justified])).toEqual([
      ["memory-details", 1, false], ["two-creative", 2, false], ["five-collage", 5, true], ["five-collage", 5, true],
      ["one-centered", 1, false], ["five-collage", 5, true], ["five-collage", 5, true],
    ]);
  });

  it("avoids a slot too small for the photo when a bigger-pixel-per-inch choice exists", () => {
    // 1200 x 900 px is only 150 dpi on 8 inches, so a 20 x 20 cm page prefers frames that stay sharp.
    const small = [ph("s1", 900, 600), ph("s2", 900, 600), ph("s3", 900, 600), ph("s4", 900, 600)];
    for (const page of autoLayout(small, { style: "collage" })) for (const s of page.slots) expect(s.dpi).toBeGreaterThanOrEqual(100);
  });

  it("uses justified rows for a page of six mixed photos, with no crop and the registry margins", () => {
    const six = [ph("a", 4000, 3000), ph("b", 3000, 4000), ph("c", 4000, 3000), ph("d", 3000, 4000), ph("e", 4000, 3000), ph("f", 3000, 4000)];
    const [page] = autoLayout(six, { style: "collage" });
    expect(page!.layoutId).toBe("six-grid");
    expect(page!.justified).toBe(true);
    expect(page!.slots.map((s) => s.frame)).toEqual([
      { x: 6, y: 22, w: 32, h: 24, rotation: 0, layer: 0 }, { x: 41, y: 22, w: 18, h: 24, rotation: 0, layer: 1 }, { x: 62, y: 22, w: 32, h: 24, rotation: 0, layer: 2 },
      { x: 6, y: 49, w: 21.7, h: 28.9, rotation: 0, layer: 3 }, { x: 30.7, y: 49, w: 38.6, h: 28.9, rotation: 0, layer: 4 }, { x: 72.3, y: 49, w: 21.7, h: 28.9, rotation: 0, layer: 5 },
    ]);
    // gaps of 3 percent between neighbours, like the layout registry
    expect(41 - (6 + 32)).toBe(3);
    for (const s of page!.slots) expect(s.loss).toBeLessThan(0.02);
  });

  it("with requireText only picks layouts that have a caption area", () => {
    const p = bestPageFor(land(2), { requireText: true })!;
    expect(getLayout(p.layoutId).text).toBeDefined();
  });

  it("uses the remembered focal point only when the photo and frame shapes differ a lot", () => {
    const focus = () => ({ x: 20, y: 50, zoom: 1 });
    const [wide] = autoLayout([ph("w", 6000, 2000)], { style: "big", focus });
    expect(wide!.slots[0]!.crop).toEqual({ x: 20, y: 50, zoom: 1 });
    const [same] = autoLayout([ph("s", 4400, 3600)], { style: "big", focus });
    expect(same!.slots[0]!.crop).toEqual({ x: 50, y: 50, zoom: 1 });
  });

  it("returns nothing for no photos", () => {
    expect(autoLayout([])).toEqual([]);
  });
});
