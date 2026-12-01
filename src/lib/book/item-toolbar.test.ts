import { describe, expect, it } from "vitest";
import { placeToolbar } from "./item-toolbar";

const area = { left: 0, top: 0, width: 800, height: 600 };
const bar = { width: 200, height: 48 };

describe("placeToolbar", () => {
  it("goes below the item, centred, clear of the corner handles", () => {
    const p = placeToolbar({ item: { left: 300, top: 100, width: 200, height: 100 }, bar, area, gapBelow: 28, gapAbove: 28 });
    expect(p).toEqual({ left: 300, top: 228, side: "below" });
  });

  it("flips above when there is no room below", () => {
    const p = placeToolbar({ item: { left: 300, top: 480, width: 200, height: 100 }, bar, area, gapBelow: 28, gapAbove: 28 });
    expect(p?.side).toBe("above");
    expect(p?.top).toBe(480 - 28 - 48);
  });

  it("uses the bigger gap above for the turn handle of a photo", () => {
    const p = placeToolbar({ item: { left: 300, top: 480, width: 200, height: 100 }, bar, area, gapBelow: 28, gapAbove: 56 });
    expect(p?.top).toBe(480 - 56 - 48);
  });

  it("stays inside the area at the left and right edges", () => {
    const left = placeToolbar({ item: { left: 0, top: 100, width: 40, height: 40 }, bar, area, gapBelow: 28, gapAbove: 28 });
    expect(left?.left).toBe(4);
    const right = placeToolbar({ item: { left: 760, top: 100, width: 40, height: 40 }, bar, area, gapBelow: 28, gapAbove: 28 });
    expect(right?.left).toBe(800 - 200 - 4);
  });

  it("sits just inside the item when neither side has room", () => {
    const tall = { left: 0, top: 0, width: 800, height: 120 };
    const p = placeToolbar({ item: { left: 100, top: 10, width: 400, height: 100 }, bar, area: tall, gapBelow: 28, gapAbove: 28 });
    expect(p?.side).toBe("over");
    expect(p!.top).toBeGreaterThanOrEqual(4);
    expect(p!.top + 48).toBeLessThanOrEqual(120 - 4);
  });

  it("stays above a bottom sheet (the area ends where the sheet starts)", () => {
    const sheetArea = { left: 0, top: 0, width: 390, height: 300 };
    const p = placeToolbar({ item: { left: 100, top: 150, width: 100, height: 100 }, bar, area: sheetArea, gapBelow: 40, gapAbove: 40 });
    expect(p!.top + 48).toBeLessThanOrEqual(300 - 4);
  });

  it("is hidden when the item is scrolled out of the area", () => {
    expect(placeToolbar({ item: { left: 300, top: 700, width: 100, height: 100 }, bar, area, gapBelow: 28, gapAbove: 28 })).toBeNull();
  });
});
