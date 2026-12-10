import { describe, expect, it } from "vitest";
import { cropFromRect, rectFromCrop } from "./photo-crop";

describe("non-destructive photo crop", () => {
  it("opens an existing object-fit cover crop at the exact source edges", () => {
    expect(rectFromCrop({ x: 75, y: 20, zoom: 2 }, { width: 1500, height: 1000 }, 1))
      .toEqual({ x: 750, y: 100, width: 500, height: 500 });
  });
  it("trims and moves only the visible area, even past the old zoom slider limit", () => {
    const size = { width: 1200, height: 1600 };
    const selection = { x: 100, y: 600, width: 250, height: 125 };
    const crop = cropFromRect(selection, size, 2);
    expect(crop.zoom).toBe(4.8);
    const roundTrip = rectFromCrop(crop, size, 2);
    expect(roundTrip.x).toBeCloseTo(selection.x);
    expect(roundTrip.y).toBeCloseTo(selection.y);
    expect(roundTrip.width).toBeCloseTo(selection.width);
    expect(roundTrip.height).toBeCloseTo(selection.height);
  });
  it("keeps a portrait frame filled when the source is wider than the frame", () => {
    const size = { width: 2000, height: 1000 };
    const selection = { x: 1300, y: 0, width: 500, height: 1000 };
    const crop = cropFromRect(selection, size, 0.5);
    expect(crop.zoom).toBe(1);
    expect(crop.y).toBe(50);
    expect(rectFromCrop(crop, size, 0.5)).toEqual(selection);
  });
});
