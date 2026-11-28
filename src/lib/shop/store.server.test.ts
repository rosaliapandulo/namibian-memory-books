import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createD1ShopStore, createFileShopStore, createRuntimeShopStore, type D1Like, type D1Statement, type ShopStore } from "./store.server";

/** A D1 look-alike over node:sqlite so the real SQL in cloudflare/schema.sql is exercised. batch() is one transaction. */
export function fakeD1(): D1Like {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(path.resolve(__dirname, "../../../cloudflare/schema.sql"), "utf8"));
  type S = D1Statement & { sql: string; args: unknown[] };
  const stmt = (sql: string, args: unknown[] = []): S => ({
    sql, args,
    bind: (...a: unknown[]) => stmt(sql, a),
    async run() { const r = db.prepare(sql).run(...(args as never[])); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
    async first<T>() { return ((db.prepare(sql).get(...(args as never[])) as T | undefined) ?? null) as T | null; },
    async all<T>() { return { results: db.prepare(sql).all(...(args as never[])) as T[] }; },
  });
  return {
    prepare: (sql: string) => stmt(sql),
    async batch(list) {
      db.exec("BEGIN");
      try {
        const out: Array<{ meta: { changes?: number } }> = [];
        for (const s of list as S[]) { const r = db.prepare(s.sql).run(...(s.args as never[])); out.push({ meta: { changes: Number(r.changes) } }); }
        db.exec("COMMIT");
        return out;
      } catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  };
}

const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });
const makers: Record<string, () => ShopStore> = {
  "file store": () => { const d = mkdtempSync(path.join(tmpdir(), "shop-")); dirs.push(d); return createFileShopStore({ dir: d }); },
  "memory store": () => createFileShopStore({ dir: null }),
  "D1 store": () => createD1ShopStore(fakeD1()),
};
const prices = { sizes: { a5: { baseCents: 45000 } }, covers: { soft: { surchargeCents: 0 } }, delivery: { collect: 0 }, bulkTiers: [], giftCardAmountsCents: [10000] };

describe.each(Object.keys(makers))("ShopStore contract: %s", (kind) => {
  const make = () => makers[kind]!();

  it("starts without prices, then returns what the admin saved", async () => {
    const s = make();
    expect(await s.getPrices()).toBeNull();
    await s.setPrices(prices, "admin");
    await s.setPrices({ ...prices, delivery: { collect: 100 } }, "admin");
    expect((await s.getPrices())?.settings.delivery).toEqual({ collect: 100 });
  });

  it("saves coupons upper-case and keeps the use counter when edited", async () => {
    const s = make();
    await s.saveCoupon({ code: " spring ", kind: "percent", value: 10, active: true, maxUses: 2 });
    expect(await s.redeemCoupon("spring", "o1")).toEqual({ ok: true });
    await s.saveCoupon({ code: "SPRING", kind: "percent", value: 15, active: true, maxUses: 2 });
    const c = await s.getCoupon("Spring");
    expect(c).toMatchObject({ code: "SPRING", value: 15, uses: 1, maxUses: 2 });
    await s.deleteCoupon("SPRING");
    expect(await s.getCoupon("SPRING")).toBeNull();
  });

  it("never lets a coupon pass max_uses, and counts one order once", async () => {
    const s = make();
    await s.saveCoupon({ code: "TWICE", kind: "fixed", value: 500, active: true, maxUses: 2 });
    expect(await s.redeemCoupon("TWICE", "o1")).toEqual({ ok: true });
    expect(await s.redeemCoupon("TWICE", "o1")).toEqual({ ok: true }); // same order again: no second use
    expect(await s.redeemCoupon("TWICE", "o2")).toEqual({ ok: true });
    expect((await s.redeemCoupon("TWICE", "o3")).ok).toBe(false);
    expect((await s.getCoupon("TWICE"))?.uses).toBe(2);
    expect((await s.redeemCoupon("NOPE", "o1")).ok).toBe(false);
  });

  it("stays within max_uses under simultaneous redemptions", async () => {
    const s = make();
    await s.saveCoupon({ code: "ONE", kind: "fixed", value: 500, active: true, maxUses: 1 });
    const results = await Promise.all(["a", "b", "c", "d"].map((o) => s.redeemCoupon("ONE", o)));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect((await s.getCoupon("ONE"))?.uses).toBe(1);
  });

  it("issues a gift card with a ledger row and redeems through the ledger", async () => {
    const s = make();
    expect(await s.createGiftCard("nmb-aaaa", 20000, "admin")).toEqual({ ok: true });
    expect((await s.createGiftCard("NMB-AAAA", 5, "admin")).ok).toBe(false);
    expect((await s.createGiftCard("NMB-BAD", 0, "admin")).ok).toBe(false);
    expect(await s.redeemGiftCard("NMB-AAAA", 15000, "o1")).toEqual({ ok: true, usedCents: 15000, remainingCents: 5000 });
    expect((await s.getGiftCard("NMB-AAAA"))?.balanceCents).toBe(5000);
    const rows = await s.ledger("NMB-AAAA");
    expect(rows.map((r) => r.changeCents)).toEqual([20000, -15000]);
    expect(rows.reduce((n, r) => n + r.changeCents, 0)).toBe(5000);
  });

  it("cannot take a balance below zero, even in parallel", async () => {
    const s = make();
    await s.createGiftCard("NMB-CCCC", 10000, "admin");
    const results = await Promise.all(["a", "b", "c"].map((o) => s.redeemGiftCard("NMB-CCCC", 6000, o)));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect((await s.getGiftCard("NMB-CCCC"))?.balanceCents).toBe(4000);
    expect((await s.ledger("NMB-CCCC")).length).toBe(2);
  });

  it("does not charge the same order twice and refuses a disabled card", async () => {
    const s = make();
    await s.createGiftCard("NMB-DDDD", 10000, "admin");
    await s.redeemGiftCard("NMB-DDDD", 3000, "o1");
    expect(await s.redeemGiftCard("NMB-DDDD", 3000, "o1")).toMatchObject({ ok: true, usedCents: 0 });
    expect((await s.getGiftCard("NMB-DDDD"))?.balanceCents).toBe(7000);
    await s.setGiftCardActive("NMB-DDDD", false);
    expect((await s.redeemGiftCard("NMB-DDDD", 100, "o2")).ok).toBe(false);
    expect((await s.redeemGiftCard("NMB-NONE", 100, "o2")).ok).toBe(false);
  });
});

describe("file store persistence and runtime choice", () => {
  it("keeps data across a restart", async () => {
    const d = mkdtempSync(path.join(tmpdir(), "shop-")); dirs.push(d);
    await createFileShopStore({ dir: d }).setPrices(prices, "admin");
    expect((await createFileShopStore({ dir: d }).getPrices())?.settings.sizes).toEqual({ a5: { baseCents: 45000 } });
  });

  it("uses D1 when the nmb_shop binding is present, otherwise files", async () => {
    const store = createRuntimeShopStore({ nmb_shop: fakeD1() });
    await store.setPrices(prices, "admin");
    expect(await store.getPrices()).not.toBeNull();
    expect(await createRuntimeShopStore(null, { dir: null }).getPrices()).toBeNull();
  });
});
