import { describe, expect, it } from "vitest";
import {
  createRateLimiter, handleCouponCheck, handleCoupons, handleGetPrices, handleGiftCardCheck, handleGetHomeSections, handleGiftCards, handlePutHomeSections, handlePutPrices,
  type AdminCheck, type ShopDeps,
} from "./api.server";
import { createFileShopStore } from "./store.server";
import { previewModeOn } from "./admin.server";

const ADMIN: AdminCheck = async (r) => (r.headers.get("x-test-admin") === "yes" ? { ok: true, userId: "admin-1" } : { ok: false });
const rig = (extra: Partial<ShopDeps> = {}): ShopDeps => ({ store: createFileShopStore({ dir: null }), isAdmin: ADMIN, limiter: createRateLimiter(20, 60_000, () => 0), ...extra });
const req = (method: string, body?: unknown, admin = false, url = "http://x/api/shop/y") =>
  new Request(url, { method, headers: { "content-type": "application/json", ...(admin ? { "x-test-admin": "yes" } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
const prices = { sizes: { a5: { baseCents: 45000 } }, covers: { soft: { surchargeCents: 0 } }, delivery: { collect: 0 }, bulkTiers: [], giftCardAmountsCents: [] };

describe("prices", () => {
  it("is public to read, empty before the admin saves", async () => {
    const d = rig();
    expect(await (await handleGetPrices(req("GET"), d)).json()).toEqual({ settings: null, updatedAt: null });
  });

  it("only an admin can save, and the public read never shows coupons or gift cards", async () => {
    const d = rig();
    const body = { settings: { ...prices, coupons: [{ code: "SECRET", kind: "percent", value: 10, active: true }], giftCards: [{ code: "NMB-X", balanceCents: 5 }] } };
    expect((await handlePutPrices(req("PUT", body), d)).status).toBe(403);
    expect((await handlePutPrices(req("PUT", body, true), d)).status).toBe(200);
    const res = await (await handleGetPrices(req("GET"), d)).json();
    expect(res.settings.sizes.a5.baseCents).toBe(45000);
    expect(JSON.stringify(res)).not.toMatch(/SECRET|NMB-X|giftCards/);
    expect((await handlePutPrices(req("PUT", { nope: 1 }, true), d)).status).toBe(400);
  });
});

describe("home page sections", () => {
  it("are all hidden until an admin saves, whatever the public asks", async () => {
    const d = rig();
    expect(await (await handleGetHomeSections(req("GET"), d)).json()).toEqual({ sections: { occasions: false, library: false } });
  });

  it("only an admin can switch one on, and only known sections set to true count", async () => {
    const d = rig();
    expect((await handlePutHomeSections(req("PUT", { sections: { library: true } }), d)).status).toBe(403);
    expect((await handlePutHomeSections(req("PUT", { nope: 1 }, true), d)).status).toBe(400);
    const saved = await handlePutHomeSections(req("PUT", { sections: { library: true, occasions: "yes", other: true } }, true), d);
    expect(saved.status).toBe(200);
    expect(await (await handleGetHomeSections(req("GET"), d)).json()).toEqual({ sections: { occasions: false, library: true } });
    await handlePutHomeSections(req("PUT", { sections: { library: false, occasions: true } }, true), d);
    expect(await (await handleGetHomeSections(req("GET"), d)).json()).toEqual({ sections: { occasions: true, library: false } });
  });
});

describe("prices: accidental wipe guard", () => {
  const empty = { sizes: {}, covers: {}, delivery: {}, bulkTiers: [], giftCardAmountsCents: [] };
  it("refuses an empty document over saved prices unless the Reset action says allowEmpty", async () => {
    const d = rig();
    await handlePutPrices(req("PUT", { settings: prices }, true), d);
    const refused = await handlePutPrices(req("PUT", { settings: empty }, true), d);
    expect(refused.status).toBe(409);
    expect((await refused.json()).error).toBe("would-clear-prices");
    expect((await (await handleGetPrices(req("GET"), d)).json()).settings.sizes.a5.baseCents).toBe(45000);
    expect((await handlePutPrices(req("PUT", { settings: empty, allowEmpty: true }, true), d)).status).toBe(200);
    expect((await (await handleGetPrices(req("GET"), d)).json()).settings.sizes).toEqual({});
  });
  it("still accepts an empty document when nothing is saved yet, and any non-empty one", async () => {
    const d = rig();
    expect((await handlePutPrices(req("PUT", { settings: empty }, true), d)).status).toBe(200);
    expect((await handlePutPrices(req("PUT", { settings: prices }, true), d)).status).toBe(200);
    expect((await handlePutPrices(req("PUT", { settings: { ...prices, sizes: { a5: { baseCents: 1 } } } }, true), d)).status).toBe(200);
  });
});

describe("finishing price", () => {
  it("is saved by an admin, public to read, and bad amounts are dropped", async () => {
    const d = rig();
    await handlePutPrices(req("PUT", { settings: { ...prices, finishingCents: 25000 } }, true), d);
    expect((await (await handleGetPrices(req("GET"), d)).json()).settings.finishingCents).toBe(25000);
    await handlePutPrices(req("PUT", { settings: { ...prices, finishingCents: -5 } }, true), d);
    expect((await (await handleGetPrices(req("GET"), d)).json()).settings).not.toHaveProperty("finishingCents");
    await handlePutPrices(req("PUT", { settings: { ...prices, finishingCents: 99999999999 } }, true), d);
    expect((await (await handleGetPrices(req("GET"), d)).json()).settings).not.toHaveProperty("finishingCents");
  });
});

describe("coupon check", () => {
  const setup = async () => {
    const d = rig();
    await d.store.saveCoupon({ code: "TEN", kind: "percent", value: 10, active: true });
    await d.store.saveCoupon({ code: "OFF", kind: "percent", value: 10, active: false });
    await d.store.saveCoupon({ code: "OLD", kind: "fixed", value: 500, active: true, endsAt: "2020-01-01T00:00:00Z" });
    await d.store.saveCoupon({ code: "ONCE", kind: "fixed", value: 500, active: true, maxUses: 1 });
    await d.store.redeemCoupon("ONCE", "o1");
    return d;
  };
  const check = async (d: ShopDeps, code: string, amountCents = 10000) => (await handleCouponCheck(req("POST", { code, amountCents }), d)).json();

  it("returns the discount, and a reason when it fails", async () => {
    const d = await setup();
    expect(await check(d, " ten ")).toEqual({ ok: true, code: "TEN", discountCents: 1000 });
    expect(await check(d, "NOPE")).toMatchObject({ ok: false, reason: expect.stringContaining("not recognised") });
    expect(await check(d, "OFF")).toMatchObject({ ok: false, reason: expect.stringContaining("no longer active") });
    expect(await check(d, "OLD")).toMatchObject({ ok: false, reason: expect.stringContaining("expired") });
    expect(await check(d, "ONCE")).toMatchObject({ ok: false, reason: expect.stringContaining("used up") });
  });

  it("rejects malformed input", async () => {
    const d = await setup();
    expect((await handleCouponCheck(req("POST", { code: "TEN", amountCents: -5 }), d)).status).toBe(400);
    expect((await handleCouponCheck(req("POST", "oops"), d)).status).toBe(400);
  });

  it("allows 20 checks a minute per caller, then 429, and other callers are unaffected", async () => {
    let t = 0;
    const d = await setup();
    d.limiter = createRateLimiter(20, 60_000, () => t);
    const from = (ip: string) => new Request("http://x", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify({ code: "TEN", amountCents: 100 }) });
    for (let i = 0; i < 20; i++) expect((await handleCouponCheck(from("1.1.1.1"), d)).status).toBe(200);
    expect((await handleCouponCheck(from("1.1.1.1"), d)).status).toBe(429);
    expect((await handleCouponCheck(from("2.2.2.2"), d)).status).toBe(200);
    t = 61_000;
    expect((await handleCouponCheck(from("1.1.1.1"), d)).status).toBe(200);
  });
});

describe("gift card check", () => {
  it("returns how much would be used, and a reason for a bad card", async () => {
    const d = rig();
    await d.store.createGiftCard("NMB-AAAA", 20000, "a");
    expect(await (await handleGiftCardCheck(req("POST", { code: "nmb-aaaa", dueCents: 15000 }), d)).json()).toEqual({ ok: true, usedCents: 15000, remainingCents: 5000 });
    expect(await (await handleGiftCardCheck(req("POST", { code: "nmb-aaaa", dueCents: 50000 }), d)).json()).toEqual({ ok: true, usedCents: 20000, remainingCents: 0 });
    expect(await (await handleGiftCardCheck(req("POST", { code: "NMB-NONE", dueCents: 100 }), d)).json()).toMatchObject({ ok: false });
    await d.store.setGiftCardActive("NMB-AAAA", false);
    expect(await (await handleGiftCardCheck(req("POST", { code: "NMB-AAAA", dueCents: 100 }), d)).json()).toMatchObject({ ok: false });
  });

  it("shares the 20 a minute limit so codes cannot be guessed", async () => {
    const d = rig();
    const r = () => handleGiftCardCheck(req("POST", { code: "NMB-GUESS", dueCents: 1 }), d);
    for (let i = 0; i < 20; i++) expect((await r()).status).toBe(200);
    expect((await r()).status).toBe(429);
  });
});

describe("admin coupons and gift cards", () => {
  it("refuse everything without an admin", async () => {
    const d = rig();
    for (const [h, m, b] of [[handleCoupons, "GET"], [handleCoupons, "PUT", { code: "A", kind: "fixed", value: 1 }], [handleCoupons, "DELETE"], [handleGiftCards, "GET"], [handleGiftCards, "POST", { amountCents: 100 }], [handleGiftCards, "PATCH", { code: "A", active: false }]] as const)
      expect((await h(req(m, b), d)).status).toBe(403);
    expect((await handleCoupons(new Request("http://x", { headers: { "x-role": "admin", authorization: "Bearer a.b.c" } }), d)).status).toBe(403);
  });

  it("create, list, edit and delete coupons", async () => {
    const d = rig();
    expect((await handleCoupons(req("PUT", { code: "spring", kind: "percent", value: 10, maxUses: 5 }, true), d)).status).toBe(200);
    expect((await handleCoupons(req("PUT", { code: "bad", kind: "percent", value: 150 }, true), d)).status).toBe(400);
    expect((await handleCoupons(req("PUT", { code: "bad", kind: "fixed", value: 1.5 }, true), d)).status).toBe(400);
    const list = await (await handleCoupons(req("GET", undefined, true), d)).json();
    expect(list.coupons).toMatchObject([{ code: "SPRING", value: 10, maxUses: 5, uses: 0 }]);
    await handleCoupons(req("DELETE", undefined, true, "http://x/api/shop/coupons?code=SPRING"), d);
    expect((await (await handleCoupons(req("GET", undefined, true), d)).json()).coupons).toEqual([]);
  });

  it("issue a gift card (random code when none is given), read its ledger, disable it", async () => {
    const d = rig();
    const made = await (await handleGiftCards(req("POST", { amountCents: 20000 }, true), d)).json();
    expect(made.code).toMatch(/^NMB-/);
    expect((await handleGiftCards(req("POST", { amountCents: 100, code: made.code }, true), d)).status).toBe(409);
    expect((await handleGiftCards(req("POST", { amountCents: 0 }, true), d)).status).toBe(400);
    const ledger = await (await handleGiftCards(req("GET", undefined, true, `http://x/api/shop/gift-cards?ledger=${made.code}`), d)).json();
    expect(ledger.ledger).toMatchObject([{ changeCents: 20000 }]);
    await handleGiftCards(req("PATCH", { code: made.code, active: false }, true), d);
    expect((await d.store.getGiftCard(made.code))?.active).toBe(false);
  });
});

describe("preview mode", () => {
  it("counts as admin only on the dev switch, never from a client-supplied value", () => {
    expect(previewModeOn({ DEV: true, VITE_DISABLE_AUTH: "true" })).toBe(true);
    expect(previewModeOn({ DEV: false, MODE: "production", VITE_DISABLE_AUTH: "true" })).toBe(false);
    expect(previewModeOn({ DEV: true })).toBe(false);
  });
});
