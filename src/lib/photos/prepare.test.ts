import { describe, expect, it } from "vitest";
import { correctedSize, readPhotoInfo, swapsAxes, withOrientation, type PrepareDeps } from "./prepare";

type Opts = { orientation?: number | undefined; size?: { width: number; height: number } | null; turns?: boolean };
const deps = (o: Opts): PrepareDeps => ({
  orientation: async () => o.orientation,
  decodedSize: async () => (o.size === undefined ? { width: 4000, height: 3000 } : o.size),
  browserTurns: async () => o.turns ?? true,
});
const file = new Blob(["x"]);

describe("photo preparation", () => {
  it("swaps width and height only for orientations 5 to 8", () => {
    for (const o of [1, 2, 3, 4]) expect(swapsAxes(o)).toBe(false);
    for (const o of [5, 6, 7, 8]) expect(swapsAxes(o)).toBe(true);
    expect(correctedSize({ width: 4000, height: 3000 }, 6)).toEqual({ width: 3000, height: 4000 });
    expect(correctedSize({ width: 4000, height: 3000 }, 3)).toEqual({ width: 4000, height: 3000 });
  });

  it("keeps the size the browser gives when it already turned the picture (no double turn)", async () => {
    const info = await readPhotoInfo(file, deps({ orientation: 6, size: { width: 3000, height: 4000 }, turns: true }));
    expect(info).toEqual({ width: 3000, height: 4000, orientation: 6, upright: true });
  });

  it("corrects the size and says it is not upright when the browser does not turn pictures", async () => {
    const info = await readPhotoInfo(file, deps({ orientation: 8, size: { width: 4000, height: 3000 }, turns: false }));
    expect(info).toEqual({ width: 3000, height: 4000, orientation: 8, upright: false });
  });

  it("treats a photo with no orientation as upright and never asks the browser", async () => {
    let asked = false;
    const d: PrepareDeps = { ...deps({ orientation: undefined }), browserTurns: async () => { asked = true; return false; } };
    expect(await readPhotoInfo(file, d)).toEqual({ width: 4000, height: 3000, orientation: 1, upright: true });
    expect(asked).toBe(false);
  });

  it("returns null when the picture cannot be decoded and copes with an unreadable orientation", async () => {
    expect(await readPhotoInfo(file, deps({ size: null }))).toBeNull();
    const d: PrepareDeps = { ...deps({}), orientation: async () => { throw new Error("bad exif"); } };
    expect((await readPhotoInfo(file, d))?.orientation).toBe(1);
  });

  it("builds a JPEG that the real exifr reads as the given orientation", async () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
    const { orientation } = await import("exifr");
    for (const o of [1, 3, 6, 8]) {
      const bytes = withOrientation(jpeg, o);
      expect(bytes.length).toBe(jpeg.length + 36);
      expect(await orientation(bytes)).toBe(o);
    }
    expect(() => withOrientation(new Uint8Array([1, 2, 3]), 6)).toThrow();
  });
});
