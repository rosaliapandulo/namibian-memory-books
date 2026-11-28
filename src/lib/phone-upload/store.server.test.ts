import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SESSION_TTL_MS } from "./session";
import {
  PHOTO_MAX_BYTES, PHOTO_RETENTION_MS, createD1Store, createFileStore, createRuntimeStore,
  type D1Like, type PhoneUploadStore,
} from "./store.server";

/** A D1 look-alike over node:sqlite so the real SQL in cloudflare/phone-upload.sql is exercised. */
function fakeD1(): D1Like {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(path.resolve(__dirname, "../../../cloudflare/phone-upload.sql"), "utf8"));
  const stmt = (sql: string, args: unknown[] = []): ReturnType<D1Like["prepare"]> => ({
    bind: (...a: unknown[]) => stmt(sql, a),
    async run() {
      const r = db.prepare(sql).run(...(args as never[]));
      return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
    },
    async first<T>() { return ((db.prepare(sql).get(...(args as never[])) as T | undefined) ?? null) as T | null; },
    async all<T>() { return { results: db.prepare(sql).all(...(args as never[])) as T[] }; },
  });
  return { prepare: (sql: string) => stmt(sql) } as D1Like;
}

const dirs: string[] = [];
const tmp = () => { const d = mkdtempSync(path.join(tmpdir(), "pu-")); dirs.push(d); return d; };
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });

interface Rig { store: PhoneUploadStore; clock: { now: number } }
const makers: Record<string, () => Rig> = {
  "file store": () => { const clock = { now: 1_000_000 }; return { clock, store: createFileStore({ dir: tmp(), now: () => clock.now }) }; },
  "memory store": () => { const clock = { now: 1_000_000 }; return { clock, store: createFileStore({ dir: null, now: () => clock.now }) }; },
  "D1 store": () => { const clock = { now: 1_000_000 }; return { clock, store: createD1Store(fakeD1(), { now: () => clock.now }) }; },
};
const bytes = (n = 4) => new Uint8Array(Array.from({ length: n }, (_, i) => i + 1));

describe.each(Object.keys(makers))("PhoneUploadStore contract: %s", (kind) => {
  const make = () => makers[kind]!();
  const open = async (r: Rig, code = "ABCD2345") => { await r.store.createSession(code, r.clock.now + SESSION_TTL_MS); return code; };

  it("stores a photo and lists it with its bytes", async () => {
    const r = make(); const code = await open(r);
    const added = await r.store.addPhoto(code, bytes(5), "a.jpg", "image/jpeg");
    expect(added.ok).toBe(true);
    const listed = await r.store.listPhotos(code, 0);
    if (!listed.ok) throw new Error("expected ok");
    expect(listed.photos).toHaveLength(1);
    expect(listed.photos[0]).toMatchObject({ name: "a.jpg", mime: "image/jpeg", size: 5 });
    const got = await r.store.getPhoto(code, listed.photos[0]!.id);
    expect(Array.from(got!.bytes)).toEqual(Array.from(bytes(5)));
    expect(got!.mime).toBe("image/jpeg");
  });

  it("lists only photos after the given id, in order", async () => {
    const r = make(); const code = await open(r);
    await r.store.addPhoto(code, bytes(), "1.jpg", "image/jpeg");
    await r.store.addPhoto(code, bytes(), "2.jpg", "image/png");
    const all = await r.store.listPhotos(code, 0);
    if (!all.ok) throw new Error("expected ok");
    expect(all.photos.map((p) => p.name)).toEqual(["1.jpg", "2.jpg"]);
    const later = await r.store.listPhotos(code, all.photos[0]!.id);
    expect(later.ok && later.photos.map((p) => p.name)).toEqual(["2.jpg"]);
  });

  it("keeps codes apart and does not serve a photo under another code", async () => {
    const r = make(); const a = await open(r, "AAAAAAAA"); const b = await open(r, "BBBBBBBB");
    await r.store.addPhoto(a, bytes(), "a.jpg", "image/jpeg");
    const listB = await r.store.listPhotos(b, 0);
    expect(listB.ok && listB.photos).toHaveLength(0);
    const listA = await r.store.listPhotos(a, 0);
    if (!listA.ok) throw new Error("expected ok");
    expect(await r.store.getPhoto(b, listA.photos[0]!.id)).toBeNull();
  });

  it("reports unknown and expired codes", async () => {
    const r = make(); const code = await open(r);
    expect(await r.store.addPhoto("NOSUCHCD", bytes(), "a.jpg", "image/jpeg")).toEqual({ ok: false, reason: "no-session" });
    expect(await r.store.listPhotos("NOSUCHCD", 0)).toEqual({ ok: false, reason: "no-session" });
    r.clock.now += SESSION_TTL_MS;
    expect(await r.store.addPhoto(code, bytes(), "a.jpg", "image/jpeg")).toEqual({ ok: false, reason: "expired" });
    expect(await r.store.listPhotos(code, 0)).toEqual({ ok: false, reason: "expired" });
  });

  it("stops at 40 photos per code", async () => {
    const r = make(); const code = await open(r);
    for (let i = 0; i < 40; i++) expect((await r.store.addPhoto(code, bytes(1), `${i}.jpg`, "image/jpeg")).ok).toBe(true);
    expect(await r.store.addPhoto(code, bytes(1), "x.jpg", "image/jpeg")).toEqual({ ok: false, reason: "limit" });
  });

  it("refuses a photo over 8 MB", async () => {
    const r = make(); const code = await open(r);
    expect(await r.store.addPhoto(code, new Uint8Array(PHOTO_MAX_BYTES + 1), "big.jpg", "image/jpeg")).toEqual({ ok: false, reason: "too-large" });
  });

  it("createSession does not replace a live session", async () => {
    const r = make(); const code = await open(r);
    await r.store.addPhoto(code, bytes(), "a.jpg", "image/jpeg");
    r.clock.now += 1000;
    await r.store.createSession(code, r.clock.now + SESSION_TTL_MS);
    const listed = await r.store.listPhotos(code, 0);
    expect(listed.ok && listed.photos).toHaveLength(1);
  });

  it("expire() removes photos after 24 hours and old sessions", async () => {
    const r = make(); const code = await open(r);
    await r.store.addPhoto(code, bytes(), "a.jpg", "image/jpeg");
    r.clock.now += SESSION_TTL_MS;
    await r.store.expire();
    expect(await r.store.listPhotos(code, 0)).toEqual({ ok: false, reason: "expired" });
    r.clock.now += PHOTO_RETENTION_MS;
    await r.store.expire();
    expect(await r.store.listPhotos(code, 0)).toEqual({ ok: false, reason: "no-session" });
    expect(await r.store.getPhoto(code, 1)).toBeNull();
  });
});

describe("file store on disk", () => {
  it("names files itself (never from the upload) and deletes them on expire", async () => {
    const dir = tmp(); const clock = { now: 1_000_000 };
    const store = createFileStore({ dir, now: () => clock.now });
    await store.createSession("ABCD2345", clock.now + SESSION_TTL_MS);
    await store.addPhoto("ABCD2345", bytes(), "../../evil.jpg", "image/jpeg");
    const files = readdirSync(path.join(dir, "ABCD2345"));
    expect(files).toHaveLength(1);
    expect(files[0]).toMatch(/^\d+\.jpg$/);
    clock.now += PHOTO_RETENTION_MS + SESSION_TTL_MS;
    await store.expire();
    expect(existsSync(path.join(dir, "ABCD2345"))).toBe(false);
  });
});

describe("createRuntimeStore", () => {
  it("uses D1 when the nmb_shop binding is present", async () => {
    const store = createRuntimeStore({ nmb_shop: fakeD1() });
    await store.createSession("ABCD2345", Date.now() + SESSION_TTL_MS);
    const added = await store.addPhoto("ABCD2345", bytes(), "a.jpg", "image/jpeg");
    expect(added.ok).toBe(true);
  });
  it("falls back to the file store without a binding", () => {
    expect(createRuntimeStore(undefined, { dir: null })).toBeTruthy();
  });
});
