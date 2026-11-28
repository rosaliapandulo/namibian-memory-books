import { describe, expect, it } from "vitest";
import { SAMPLE_PHOTO_URLS, loadSamplePhotos } from "./sample-photo-files";

const okFetch = (async (url: string) => new Response(new Blob([`bytes of ${url}`], { type: "image/jpeg" }))) as unknown as typeof fetch;

describe("loadSamplePhotos", () => {
  it("turns the sample pictures into image files named after the picture", async () => {
    const files = await loadSamplePhotos(okFetch);
    expect(files).toHaveLength(SAMPLE_PHOTO_URLS.length);
    expect(files[0]!.name).toBe("dunes.jpg");
    for (const f of files) expect(f.type).toMatch(/^image\//);
  });
  it("skips a picture that cannot be fetched and still returns the others", async () => {
    let n = 0;
    const flaky = (async (url: string) => (n++ === 1 ? new Response("no", { status: 404 }) : new Response(new Blob(["x"], { type: "image/jpeg" })))) as unknown as typeof fetch;
    expect(await loadSamplePhotos(flaky)).toHaveLength(SAMPLE_PHOTO_URLS.length - 1);
  });
  it("returns nothing when the network is down", async () => {
    const down = (async () => { throw new Error("offline"); }) as unknown as typeof fetch;
    expect(await loadSamplePhotos(down)).toEqual([]);
  });
});
