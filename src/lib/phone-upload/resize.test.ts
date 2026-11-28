import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PHONE_MAX_EDGE_PX } from "./session";
import { resizeForUpload, UPLOAD_JPEG_QUALITY } from "./resize";

const drawImage = vi.fn();
let toBlobArgs: unknown[] = [];
let canvasSize = { width: 0, height: 0 };

beforeEach(() => {
  drawImage.mockClear();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
    canvasSize = { width: this.width, height: this.height };
    return { drawImage } as unknown as CanvasRenderingContext2D;
  } as never);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (cb: BlobCallback, ...rest: unknown[]) {
    toBlobArgs = rest;
    cb(new Blob(["jpeg"], { type: "image/jpeg" }));
  } as never);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const stubBitmap = (width: number, height: number) => {
  const create = vi.fn().mockResolvedValue({ width, height, close: vi.fn() });
  vi.stubGlobal("createImageBitmap", create);
  return create;
};

describe("resizeForUpload", () => {
  it("shrinks a large photo so its longest side is PHONE_MAX_EDGE_PX", async () => {
    stubBitmap(4800, 3600);
    await resizeForUpload(new Blob(["x"], { type: "image/jpeg" }));
    expect(canvasSize).toEqual({ width: PHONE_MAX_EDGE_PX, height: 1800 });
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, PHONE_MAX_EDGE_PX, 1800);
  });

  it("keeps a small photo at its own size and encodes JPEG at 0.85", async () => {
    stubBitmap(800, 600);
    const out = await resizeForUpload(new Blob(["x"], { type: "image/png" }));
    expect(canvasSize).toEqual({ width: 800, height: 600 });
    expect(toBlobArgs).toEqual(["image/jpeg", UPLOAD_JPEG_QUALITY]);
    expect(UPLOAD_JPEG_QUALITY).toBe(0.85);
    expect(out.type).toBe("image/jpeg");
  });

  it("asks the browser to apply the EXIF orientation", async () => {
    const create = stubBitmap(100, 100);
    await resizeForUpload(new Blob(["x"]));
    expect(create).toHaveBeenCalledWith(expect.anything(), { imageOrientation: "from-image" });
  });

  it("explains clearly when a photo cannot be read (HEIC)", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("decode")));
    await expect(resizeForUpload(new File(["x"], "IMG_1.HEIC", { type: "image/heic" }))).rejects.toThrow(/IMG_1\.HEIC.*Most Compatible/);
  });
});
