import { File as NodeFile } from "node:buffer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SESSION_TTL_MS } from "./session";
import { PHOTO_MAX_BYTES, createFileStore } from "./store.server";
import { handleCreateSession, handleGetPhoto, handleListPhotos, handleUploadPhoto } from "./api.server";

const JPEG = [0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2];
const WEBP = [0x52, 0x49, 0x46, 0x46, 9, 9, 9, 9, 0x57, 0x45, 0x42, 0x50, 1];
const GIF = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 2, 3, 4];

function rig() {
  const clock = { now: 1_000_000 };
  const store = createFileStore({ dir: null, now: () => clock.now });
  const deps = { store, now: () => clock.now };
  return { clock, store, deps };
}
afterEach(() => { vi.unstubAllGlobals(); });
const CODE = "ABCD2345";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = (r: Response) => r.json() as Promise<any>;
const create = (deps: ReturnType<typeof rig>["deps"], code = CODE) =>
  handleCreateSession(new Request("http://x/api/phone-upload/sessions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }), deps);
const rawUpload = (deps: ReturnType<typeof rig>["deps"], bytes: number[] | Uint8Array, headers: Record<string, string> = {}, code = CODE) =>
  handleUploadPhoto(new Request(`http://x/api/phone-upload/${code}/photos`, { method: "POST", headers: { "content-type": "image/jpeg", ...headers }, body: new Uint8Array(bytes) }), code, deps);

describe("create session", () => {
  it("creates a session that lasts 15 minutes", async () => {
    const { deps } = rig();
    const res = await create(deps);
    expect(res.status).toBe(201);
    expect(await json(res)).toMatchObject({ code: CODE, expiresAt: 1_000_000 + SESSION_TTL_MS });
  });
  it("refuses a code that is not 8 unambiguous characters", async () => {
    const { deps } = rig();
    for (const code of ["short", "ABCD234O", "abcd2345", "ABCD23456", "", 5 as unknown as string]) {
      expect((await create(deps, code)).status).toBe(400);
    }
  });
  it("refuses a body that is not JSON", async () => {
    const { deps } = rig();
    const res = await handleCreateSession(new Request("http://x/", { method: "POST", body: "nope" }), deps);
    expect(res.status).toBe(400);
  });
});

describe("upload photo", () => {
  it("accepts a raw JPEG, PNG and WebP and lists them", async () => {
    const { deps } = rig(); await create(deps);
    for (const bytes of [JPEG, PNG, WEBP]) expect((await rawUpload(deps, bytes)).status).toBe(201);
    const list = await json(await handleListPhotos(new Request(`http://x/api/phone-upload/${CODE}/photos?since=0`), CODE, deps));
    expect((list.photos as { mime: string }[]).map((p) => p.mime)).toEqual(["image/jpeg", "image/png", "image/webp"]);
  });

  it("decides the type from the bytes, not the header", async () => {
    const { deps } = rig(); await create(deps);
    const res = await rawUpload(deps, PNG, { "content-type": "image/jpeg" });
    expect(res.status).toBe(201);
    expect((await json(res)).photo).toMatchObject({ mime: "image/png" });
  });

  it("rejects other file types with 415", async () => {
    const { deps } = rig(); await create(deps);
    expect((await rawUpload(deps, GIF)).status).toBe(415);
    expect((await rawUpload(deps, [0x3c, 0x73, 0x76, 0x67, 1, 2, 3, 4, 5, 6, 7, 8])).status).toBe(415);
  });

  it("rejects an empty body with 400", async () => {
    const { deps } = rig(); await create(deps);
    expect((await rawUpload(deps, [])).status).toBe(400);
  });

  it("rejects more than 8 MB with 413, by header and by actual size", async () => {
    const { deps } = rig(); await create(deps);
    const big = new Uint8Array(PHOTO_MAX_BYTES + 1); big.set(JPEG);
    expect((await rawUpload(deps, big)).status).toBe(413);
    expect((await rawUpload(deps, JPEG, { "content-length": String(PHOTO_MAX_BYTES * 2) })).status).toBe(413);
  });

  it("returns 404 for unknown or malformed codes and 410 once expired", async () => {
    const { deps, clock } = rig(); await create(deps);
    expect((await rawUpload(deps, JPEG, {}, "ZZZZZZZZ")).status).toBe(404);
    expect((await rawUpload(deps, JPEG, {}, "bad")).status).toBe(404);
    clock.now += SESSION_TTL_MS;
    const res = await rawUpload(deps, JPEG);
    expect(res.status).toBe(410);
    expect(await json(res)).toMatchObject({ error: "expired" });
  });

  it("stops after 40 photos with 429", async () => {
    const { deps } = rig(); await create(deps);
    for (let i = 0; i < 40; i++) expect((await rawUpload(deps, JPEG)).status).toBe(201);
    expect((await rawUpload(deps, JPEG)).status).toBe(429);
  });

  it("never uses the filename it was given for anything but a cleaned label", async () => {
    const { deps } = rig(); await create(deps);
    const res = await rawUpload(deps, JPEG, { "x-file-name": encodeURIComponent("..\\..\\etc/passwd\u0000.jpg") });
    expect((await json(res)).photo).toMatchObject({ name: "passwd.jpg" });
  });

  it("accepts multipart form data with a file field", async () => {
    vi.stubGlobal("File", NodeFile); // the jsdom test environment replaces File with one the server runtime would not use
    const { deps } = rig(); await create(deps);
    const boundary = "xBOUNDARYx";
    const head = `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="holiday.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`;
    const tail = `\r\n--${boundary}--\r\n`;
    const body = new Uint8Array([...new TextEncoder().encode(head), ...JPEG, ...new TextEncoder().encode(tail)]);
    const res = await handleUploadPhoto(
      new Request(`http://x/api/phone-upload/${CODE}/photos`, { method: "POST", headers: { "content-type": `multipart/form-data; boundary=${boundary}` }, body }),
      CODE, deps,
    );
    expect(res.status).toBe(201);
    expect((await json(res)).photo).toMatchObject({ name: "holiday.jpg", size: JPEG.length });
  });
});

describe("list and fetch", () => {
  it("lists only photos after ?since and treats a bad value as 0", async () => {
    const { deps } = rig(); await create(deps);
    const a = (await json(await rawUpload(deps, JPEG))).photo as { id: number };
    await rawUpload(deps, PNG);
    const list = async (q: string) => (await json(await handleListPhotos(new Request(`http://x/p${q}`), CODE, deps))).photos as { id: number }[];
    expect(await list(`?since=${a.id}`)).toHaveLength(1);
    expect(await list("?since=abc")).toHaveLength(2);
    expect(await list("")).toHaveLength(2);
  });

  it("returns 404 / 410 when listing an unknown or expired code", async () => {
    const { deps, clock } = rig(); await create(deps);
    expect((await handleListPhotos(new Request("http://x/p"), "ZZZZZZZZ", deps)).status).toBe(404);
    clock.now += SESSION_TTL_MS;
    expect((await handleListPhotos(new Request("http://x/p"), CODE, deps)).status).toBe(410);
  });

  it("serves the bytes with the stored type and safe headers", async () => {
    const { deps } = rig(); await create(deps);
    const id = ((await json(await rawUpload(deps, PNG))).photo as { id: number }).id;
    const res = await handleGetPhoto(CODE, String(id), deps);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("cache-control")).toContain("private");
    expect(Array.from(new Uint8Array(await res.arrayBuffer()))).toEqual(PNG);
  });

  it("returns 404 for another code's photo id or a non-number", async () => {
    const { deps } = rig(); await create(deps); await create(deps, "BBBBBBBB");
    const id = ((await json(await rawUpload(deps, JPEG))).photo as { id: number }).id;
    expect((await handleGetPhoto("BBBBBBBB", String(id), deps)).status).toBe(404);
    expect((await handleGetPhoto(CODE, "x", deps)).status).toBe(404);
  });
});
