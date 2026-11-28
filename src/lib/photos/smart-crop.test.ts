import { beforeEach, describe, expect, it, vi } from "vitest";
import { boxToCrop, clearSmartCropCache, cropLoss, downscaledSize, needsSmartCrop, suggestCrop, type SmartCropDeps } from "./smart-crop";

const file = new Blob(["x"]);
const stub = (box = { x: 0, y: 0, width: 100, height: 100 }) => {
  const deps: SmartCropDeps = {
    smallCopy: vi.fn(async (_f: Blob, size: { width: number; height: number }, max: number) => ({ image: {} as CanvasImageSource, ...downscaledSize(size, max) })),
    bestBox: vi.fn(async () => box),
  };
  return deps;
};

beforeEach(() => clearSmartCropCache());

describe("smart crop", () => {
  it("measures how much a frame cuts away and when the shapes differ a lot", () => {
    expect(cropLoss(1.5, 1.5)).toBe(0);
    expect(cropLoss(1.5, 0.75)).toBeCloseTo(0.5, 5);
    expect(needsSmartCrop(1.5, 1.4)).toBe(false);
    expect(needsSmartCrop(1.5, 0.75)).toBe(true);
    expect(needsSmartCrop(0, 1)).toBe(false);
  });

  it("downscales to at most 256 px on the long side and never up", () => {
    expect(downscaledSize({ width: 4000, height: 3000 })).toEqual({ width: 256, height: 192 });
    expect(downscaledSize({ width: 3000, height: 4000 })).toEqual({ width: 192, height: 256 });
    expect(downscaledSize({ width: 100, height: 50 })).toEqual({ width: 100, height: 50 });
  });

  it("turns a best box into the crop position that centres it (wide photo, square frame)", () => {
    const wide = { width: 200, height: 100 };
    expect(boxToCrop({ x: 100, y: 0, width: 100, height: 100 }, wide, 1)).toEqual({ x: 100, y: 50, zoom: 1 });
    expect(boxToCrop({ x: 0, y: 0, width: 100, height: 100 }, wide, 1)).toEqual({ x: 0, y: 50, zoom: 1 });
    expect(boxToCrop({ x: 50, y: 0, width: 100, height: 100 }, wide, 1)).toEqual({ x: 50, y: 50, zoom: 1 });
    expect(boxToCrop({ x: 75, y: 0, width: 100, height: 100 }, wide, 1)).toEqual({ x: 75, y: 50, zoom: 1 });
  });

  it("slides the vertical position for a tall photo in a square frame", () => {
    const tall = { width: 100, height: 200 };
    expect(boxToCrop({ x: 0, y: 0, width: 100, height: 100 }, tall, 1)).toEqual({ x: 50, y: 0, zoom: 1 });
    expect(boxToCrop({ x: 0, y: 100, width: 100, height: 100 }, tall, 1)).toEqual({ x: 50, y: 100, zoom: 1 });
  });

  it("returns the existing crop format and never changes zoom", async () => {
    // 4000 x 3000 copy is 256 x 192; a frame of aspect 0.5 shows 96 px of width; box on the right edge.
    const deps = stub({ x: 160, y: 0, width: 96, height: 192 });
    const crop = await suggestCrop({ id: "a", file, width: 4000, height: 3000 }, 0.5, { deps });
    expect(crop).toEqual({ x: 100, y: 50, zoom: 1 });
  });

  it("works on the small copy only and runs once per photo and frame shape", async () => {
    const deps = stub();
    await suggestCrop({ id: "a", file, width: 4000, height: 3000 }, 0.5, { deps });
    await suggestCrop({ id: "a", file, width: 4000, height: 3000 }, 0.5, { deps });
    expect(deps.smallCopy).toHaveBeenCalledTimes(1);
    expect(deps.smallCopy).toHaveBeenCalledWith(file, expect.anything(), 256);
    await suggestCrop({ id: "a", file, width: 4000, height: 3000 }, 3, { deps });
    expect(deps.smallCopy).toHaveBeenCalledTimes(2);
  });

  it("does nothing when the photo already fits the frame", async () => {
    const deps = stub();
    expect(await suggestCrop({ id: "b", file, width: 4000, height: 3000 }, 1.3, { deps })).toBeNull();
    expect(deps.smallCopy).not.toHaveBeenCalled();
  });

  it("can be aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    const deps = stub();
    expect(await suggestCrop({ id: "c", file, width: 4000, height: 3000 }, 0.5, { deps, signal: controller.signal })).toBeNull();
    expect(deps.smallCopy).not.toHaveBeenCalled();
    const slow: SmartCropDeps = { smallCopy: () => new Promise(() => {}), bestBox: async () => null };
    const c2 = new AbortController();
    const pending = suggestCrop({ id: "d", file, width: 4000, height: 3000 }, 0.5, { deps: slow, signal: c2.signal });
    c2.abort();
    expect(await pending).toBeNull();
  });

  it("gives null when the copy or the search fails", async () => {
    const bad: SmartCropDeps = { smallCopy: async () => null, bestBox: async () => null };
    expect(await suggestCrop({ id: "e", file, width: 4000, height: 3000 }, 0.5, { deps: bad })).toBeNull();
    const boom: SmartCropDeps = { smallCopy: async () => { throw new Error("x"); }, bestBox: async () => null };
    expect(await suggestCrop({ id: "f", file, width: 4000, height: 3000 }, 0.5, { deps: boom })).toBeNull();
  });
});
