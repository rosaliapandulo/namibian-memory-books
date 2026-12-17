import { DatabaseSync } from "node:sqlite";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleBookAssets } from "./asset-library.server";
import type { LibraryAsset } from "./asset-library";

const runtime = vi.hoisted(() => ({ db: null as unknown, admin: true }));
vi.mock("@/lib/shop/runtime.server", () => ({ getShopEnv: () => ({ nmb_shop: runtime.db }) }));
vi.mock("@/lib/shop/admin.server", () => ({ supabaseAdminCheck: async () => ({ ok: runtime.admin }) }));

// A synthetic PNG signature suffices for the server's MIME sniffing test.
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 42]);
const jpeg = new Uint8Array([255, 216, 255, 42]);
const request = (query: string, method = "GET", body?: Uint8Array<ArrayBuffer>) =>
  handleBookAssets(new Request("http://localhost/api/book-assets?" + query, { method, body: body ?? null }));
let db: DatabaseSync | undefined;
beforeEach(() => { runtime.admin = true; });
afterEach(() => { db?.close(); db = undefined; runtime.db = null; vi.restoreAllMocks(); });

describe.each(["local files", "D1 SQL"])("asset library on %s", (backend) => {
  beforeEach(async () => {
    if (backend === "local files") {
      const temp = await mkdtemp(path.join(tmpdir(), "bindery-asset-test-"));
      vi.spyOn(process, "cwd").mockReturnValue(temp);
    } else {
      db = new DatabaseSync(":memory:");
      db.exec("CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT); CREATE TABLE book_assets (id TEXT PRIMARY KEY, title TEXT, kind TEXT, mime TEXT, data TEXT, archived INTEGER DEFAULT 0);");
      runtime.db = { prepare(sql: string) {
        const statement = db!.prepare(sql);
        const bind = (...args: (string | number | null)[]) => ({
          run: () => statement.run(...args), first: () => statement.get(...args),
          all: () => ({ results: statement.all(...args) }),
        });
        return { bind, ...bind() };
      } };
    }
  });

  it("creates, replaces, renames, archives, removes and restores an upload while keeping its original", async () => {
    const created = await request("title=TEST+DATA&kind=image", "POST", png);
    expect(created.status).toBe(201);
    const { id } = await created.json() as LibraryAsset;
    const q = "id=" + id;
    expect((await request(q, "PATCH", jpeg)).status).toBe(204);
    await Promise.all([request(q + "&title=New+name", "PATCH"), request(q + "&archived=true", "PATCH")]);
    const [row] = await (await request("view=admin")).json() as LibraryAsset[];
    expect(row).toMatchObject({ title: "New name", mime: "image/jpeg", archived: true });
    expect(new Uint8Array(await (await request(q)).arrayBuffer())).toEqual(png);
    expect(new Uint8Array(await (await request(q + "&revision=" + row!.revision)).arrayBuffer())).toEqual(jpeg);
    expect(await (await request("view=picker")).json()).toEqual([]);
    await request(q + "&archived=false", "PATCH");
    expect((await request(q + "&scope=library", "DELETE")).status).toBe(204);
    expect(await (await request("view=picker")).json()).toEqual([]);
    await request(q + "&removed=false", "PATCH");
    expect(await (await request("view=picker")).json()).toMatchObject([{ id, removed: false, archived: false }]);
  });

  it.each(["photo-dunes", "theme-family", "art-dunes"])("supports management of the built-in %s", async id => {
    const q = "id=" + id;
    runtime.admin = false;
    expect((await request(q + "&scope=library", "DELETE")).status).toBe(403);
    runtime.admin = true;
    expect((await request(q + "&title=TEST+DATA&archived=false", "PATCH")).status).toBe(204);
    expect((await request(q, "PATCH", jpeg)).status).toBe(204);
    const [row] = await (await request("view=picker")).json() as LibraryAsset[];
    expect(row).toMatchObject({ id, title: "TEST DATA", archived: false });
    expect((await request(q + "&revision=" + row!.revision)).headers.get("content-type")).toBe("image/jpeg");
    await request(q + "&scope=library", "DELETE");
    expect(await (await request("view=picker")).json()).toMatchObject([{ id, removed: true }]);
    expect(await (await request("")).json()).toEqual([]);
    expect((await request(q, "PATCH", new Uint8Array([0]))).status).toBe(415);
  });
});
