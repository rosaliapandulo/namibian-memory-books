import { describe, expect, it } from "vitest";
import { clampPhotoFrame, coverPhotoFrame, migrateStudio, photoOutsideSafeArea, resizePhotoFrame, updateStudioSlot, placeStudioPhoto } from "./studio";

describe("independent photo transformations", () => {
  it("crop adjustment and reset preserve the photo frame and neighbouring slots", () => {
    let d = migrateStudio({ title: "Family", order: ["a", "b"], layouts: [2] });
    const page = d.pages[0]; if (!page) throw new Error("Missing page");
    const frame = { x: 12, y: 18, w: 32, h: 48, rotation: 15, layer: 4, border: "thin" as const };
    d = updateStudioSlot(d, page.id, 0, { frame });
    const adjusted = updateStudioSlot(d, page.id, 0, { crop: { x: 30, y: 70, zoom: 2 } });
    expect(adjusted.pages[0]?.slots[0]?.frame).toEqual(frame);
    expect(adjusted.pages[0]?.slots[1]).toEqual(d.pages[0]?.slots[1]);
    const reset = updateStudioSlot(adjusted, page.id, 0, { crop: { x: 50, y: 50, zoom: 1 } });
    expect(reset.pages[0]?.slots[0]?.frame).toEqual(frame);
    expect(reset.pages[0]?.slots[0]?.crop).toEqual({ x: 50, y: 50, zoom: 1 });
    expect(JSON.parse(JSON.stringify(adjusted)).pages[0].slots[0].crop).toEqual({ x: 30, y: 70, zoom: 2 });
  });
  it("preserves legacy cover and page geometry when no overrides exist", () => {
    const d = migrateStudio({ title: "Family", order: ["a", "b", "c"], layouts: [1, 2] });
    expect(d.front.photoFrame).toBeUndefined();
    expect(d.pages[0]?.slots[0]?.frame).toBeUndefined();
    expect(coverPhotoFrame("editorial")).toEqual({ x: 10, y: 8, w: 80, h: 58, rotation: 0 });
  });
  it("moves and rotates only the selected photograph on the specified page", () => {
    const d = migrateStudio({ title: "Family", order: ["a", "b", "c"], layouts: [1, 2] });
    const page = d.pages[1];
    if (!page) throw new Error("Missing page");
    const frame = { x: 20, y: 20, w: 30, h: 40, rotation: 15, layer: 3 };
    const next = updateStudioSlot(d, page.id, 1, { frame, crop: { x: 30, y: 70, zoom: 2 } });
    expect(next.pages[1]?.slots[1]?.frame).toEqual(frame);
    expect(next.pages[1]?.slots[0]).toEqual(page.slots[0]);
    expect(next.pages[0]).toEqual(d.pages[0]);
    expect(next.front).toEqual(d.front);
    expect(JSON.parse(JSON.stringify(next))).toEqual(next);
  });
  it("corner resizing maintains the frame aspect ratio", () => {
    const r = resizePhotoFrame({ x: 20, y: 20, w: 40, h: 20, rotation: 0 }, 1.5);
    expect(r.w).toBe(60); expect(r.h).toBe(30); expect(r.w / r.h).toBe(2);
  });
  it("rotated frame corners remain inside page boundaries", () => {
    const f = clampPhotoFrame({ x: 90, y: -20, w: 80, h: 80, rotation: 45 });
    const half = (f.w + f.h) / Math.sqrt(2) / 2;
    expect(f.x + f.w / 2 - half).toBeGreaterThanOrEqual(-0.00001);
    expect(f.x + f.w / 2 + half).toBeLessThanOrEqual(100.00001);
    expect(f.y + f.h / 2 - half).toBeGreaterThanOrEqual(-0.00001);
    expect(f.y + f.h / 2 + half).toBeLessThanOrEqual(100.00001);
  });
  it("warns when a photo crosses the existing 5% safe area", () => {
    expect(photoOutsideSafeArea({ x: 0, y: 0, w: 100, h: 100, rotation: 0 })).toBe(true);
    expect(photoOutsideSafeArea({ x: 6, y: 6, w: 88, h: 88, rotation: 0 })).toBe(false);
  });
  it("replacing a photograph preserves the destination frame", () => {
    let d = migrateStudio({ title: "Family", order: ["a", "b"], layouts: [2] });
    const p = d.pages[0]; if (!p) throw new Error("Missing page");
    const frame = { x: 10, y: 20, w: 30, h: 40, rotation: 12 };
    d = updateStudioSlot(d, p.id, 0, { frame });
    const next = placeStudioPhoto(d, "b", p.id, 0);
    expect(next.pages[0]?.slots[0]?.frame).toEqual(frame);
    expect(next.pages[0]?.slots[0]?.imageId).toBe("b");
  });
});