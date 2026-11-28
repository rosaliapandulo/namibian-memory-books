import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  PROOFS_PER_ORDER, PROOF_MAX_BYTES, cleanNote, cleanProofName, createD1Store, createFileStore, createRuntimeStore,
  type D1Like, type ProofStore, type R2Like,
} from "./store.server";

/** A D1 look-alike over node:sqlite so the real SQL in cloudflare/order-proofs.sql is exercised. */
function fakeD1(): D1Like {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(path.resolve(__dirname, "../../../cloudflare/order-proofs.sql"), "utf8"));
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
function fakeR2(): R2Like & { keys(): string[] } {
  const map = new Map<string, Uint8Array>();
  return {
    async put(key, value) { map.set(key, value.slice()); },
    async get(key) { const v = map.get(key); return v ? { arrayBuffer: async () => v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength) as ArrayBuffer } : null; },
    async delete(keys) { for (const k of Array.isArray(keys) ? keys : [keys]) map.delete(k); },
    keys: () => [...map.keys()],
  };
}

const dirs: string[] = [];
const tmp = () => { const d = mkdtempSync(path.join(tmpdir(), "op-")); dirs.push(d); return d; };
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });

const makers: Record<string, () => { store: ProofStore; keys?: () => string[] }> = {
  "file store": () => ({ store: createFileStore({ dir: tmp() }) }),
  "memory store": () => ({ store: createFileStore({ dir: null }) }),
  "D1 + R2 store": () => { const r2 = fakeR2(); return { store: createD1Store(fakeD1(), { bucket: r2 }), keys: r2.keys }; },
};
const bytes = (n = 4) => new Uint8Array(Array.from({ length: n }, (_, i) => i + 1));
const REF = "NMB-1042";

describe.each(Object.keys(makers))("ProofStore contract: %s", (kind) => {
  it("stores a proof with its bytes and lists it as received", async () => {
    const { store } = makers[kind]!();
    const added = await store.add(REF, bytes(5), "slip.jpg", "image/jpeg");
    if (!added.ok) throw new Error("expected ok");
    expect(added.proof).toMatchObject({ orderRef: REF, fileName: "slip.jpg", mime: "image/jpeg", size: 5, status: "received", note: "" });
    expect(await store.list(REF)).toHaveLength(1);
    expect(await store.list("NMB-9999")).toHaveLength(0);
    expect(Array.from((await store.readFile(added.proof.id))!)).toEqual(Array.from(bytes(5)));
    expect((await store.get(added.proof.id))?.orderRef).toBe(REF);
  });

  it("keeps the customer's file name as a label only", async () => {
    const { store, keys } = makers[kind]!();
    const added = await store.add(REF, bytes(), "..\\..\\evil<script>.pdf", "application/pdf");
    if (!added.ok) throw new Error("expected ok");
    expect(added.proof.fileName).toBe("evilscript.pdf");
    if (keys) for (const k of keys()) expect(k).toMatch(/^NMB-1042\/[0-9a-f-]{36}\.pdf$/);
  });

  it("changes the status with a note and says null for an unknown id", async () => {
    const { store } = makers[kind]!();
    const added = await store.add(REF, bytes(), "a.png", "image/png");
    if (!added.ok) throw new Error("expected ok");
    const changed = await store.setStatus(added.proof.id, "rejected", "  Amount does not match  ");
    expect(changed).toMatchObject({ status: "rejected", note: "Amount does not match" });
    expect((await store.list(REF))[0]).toMatchObject({ status: "rejected" });
    expect(await store.setStatus(9999, "checked", "")).toBeNull();
  });

  it("refuses files over the limit and orders over the proof cap", async () => {
    const { store } = makers[kind]!();
    expect(await store.add(REF, new Uint8Array(PROOF_MAX_BYTES + 1), "big.jpg", "image/jpeg")).toEqual({ ok: false, reason: "too-large" });
    for (let i = 0; i < PROOFS_PER_ORDER; i++) expect((await store.add(REF, bytes(), "a.jpg", "image/jpeg")).ok).toBe(true);
    expect(await store.add(REF, bytes(), "a.jpg", "image/jpeg")).toEqual({ ok: false, reason: "limit" });
    expect((await store.add("NMB-2000", bytes(), "a.jpg", "image/jpeg")).ok).toBe(true);
  }, 30_000);

  it("deletes everything for one order and leaves others", async () => {
    const { store, keys } = makers[kind]!();
    const a = await store.add(REF, bytes(), "a.jpg", "image/jpeg");
    await store.add(REF, bytes(), "b.jpg", "image/jpeg");
    await store.add("NMB-2000", bytes(), "c.jpg", "image/jpeg");
    expect(await store.deleteForOrder(REF)).toBe(2);
    expect(await store.list(REF)).toEqual([]);
    if (a.ok) expect(await store.readFile(a.proof.id)).toBeNull();
    expect(await store.list("NMB-2000")).toHaveLength(1);
    if (keys) expect(keys()).toHaveLength(1);
  });
});

describe("file store on disk", () => {
  it("keeps the files under the folder and remembers them after a restart", async () => {
    const dir = tmp();
    const first = createFileStore({ dir });
    const added = await first.add(REF, bytes(3), "slip.png", "image/png");
    if (!added.ok) throw new Error("expected ok");
    const files = readdirSync(path.join(dir, REF));
    expect(files).toHaveLength(1);
    expect(files[0]).toMatch(/^[0-9a-f-]{36}\.png$/);
    const second = createFileStore({ dir });
    expect((await second.list(REF))[0]).toMatchObject({ id: added.proof.id, fileName: "slip.png" });
    expect(Array.from((await second.readFile(added.proof.id))!)).toEqual([1, 2, 3]);
    const next = await second.add(REF, bytes(), "b.png", "image/png");
    expect(next.ok && next.proof.id).toBe(added.proof.id + 1);
    await second.deleteForOrder(REF);
    expect(existsSync(path.join(dir, REF))).toBe(false);
  });
});

describe("D1 store without a bucket", () => {
  it("says unavailable instead of storing nothing", async () => {
    expect(await createD1Store(fakeD1()).add(REF, bytes(), "a.jpg", "image/jpeg")).toEqual({ ok: false, reason: "unavailable" });
  });
  it("the database refuses a status or type the table does not know", async () => {
    const db = fakeD1();
    await expect(db.prepare("INSERT INTO order_proofs (order_ref, created_at, file_name, mime, size, storage_key, status) VALUES (?, 1, 'a', 'image/gif', 1, 'k', 'received')").bind(REF).run()).rejects.toThrow();
    await expect(db.prepare("INSERT INTO order_proofs (order_ref, created_at, file_name, mime, size, storage_key, status) VALUES (?, 1, 'a', 'image/png', 1, 'k', 'paid')").bind(REF).run()).rejects.toThrow();
  });
});

describe("helpers", () => {
  it("cleans names and notes", () => {
    expect(cleanProofName("C:\\x\\a:b.jpg")).toBe("ab.jpg");
    expect(cleanProofName("   ")).toBe("proof");
    expect(cleanNote("a\u0000b".padEnd(400, "x")).length).toBe(300);
  });
  it("chooses D1 when the binding is there and the file store otherwise", async () => {
    expect(createRuntimeStore({ nmb_shop: fakeD1() })).toBeTruthy();
    const s = createRuntimeStore(null, { dir: null });
    expect((await s.add(REF, bytes(), "a.jpg", "image/jpeg")).ok).toBe(true);
  });
});
