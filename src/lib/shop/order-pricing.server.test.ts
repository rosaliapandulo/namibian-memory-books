import { describe, expect, it } from "vitest";
import { createFileShopStore } from "./store.server";
import { OrderPricingError, priceOrder, redeemOrderDiscounts } from "./order-pricing.server";

const prices = { sizes: { a5: { baseCents: 45000, extraPer10PagesCents: 0 } }, covers: { soft: { surchargeCents: 0 } }, delivery: { collect: 0, courier: 5000 }, bulkTiers: [], giftCardAmountsCents: [] };
const lines = [{ size: "a5", cover: "soft", pages: 20, quantity: 2 }];

describe("priceOrder", () => {
  it("returns null while no prices are set (zero totals stay as today)", async () => {
    const s = createFileShopStore({ dir: null });
    expect(await priceOrder(s, lines, "collect")).toBeNull();
  });

  it("prices from the server document with coupon and gift card, then redeems once", async () => {
    const s = createFileShopStore({ dir: null });
    await s.setPrices(prices, "a");
    await s.saveCoupon({ code: "TEN", kind: "percent", value: 10, active: true, maxUses: 1 });
    await s.createGiftCard("NMB-AAAA", 10000, "a");
    const p = (await priceOrder(s, lines, "courier", { coupon: "ten", giftCardCode: "nmb-aaaa" }))!;
    // 90000 - 9000 coupon + 5000 delivery = 86000, minus 10000 card
    expect(p.pricing).toMatchObject({ subtotalCents: 90000, couponDiscountCents: 9000, deliveryCents: 5000, giftCardCents: 10000, totalCents: 76000 });
    expect(p.unitCents).toEqual([45000]);
    expect(p.note).toContain("TEN");
    await redeemOrderDiscounts(s, p, "order-1");
    expect((await s.getGiftCard("NMB-AAAA"))?.balanceCents).toBe(0);
    expect((await s.getCoupon("TEN"))?.uses).toBe(1);
    await expect(priceOrder(s, lines, "courier", { coupon: "TEN" })).rejects.toBeInstanceOf(OrderPricingError);
  });

  it("rejects an unknown coupon or gift card instead of ignoring it", async () => {
    const s = createFileShopStore({ dir: null });
    await s.setPrices(prices, "a");
    await expect(priceOrder(s, lines, "collect", { coupon: "NOPE" })).rejects.toThrow(/not recognised/);
    await expect(priceOrder(s, lines, "collect", { giftCardCode: "NMB-NONE" })).rejects.toThrow(/not valid/);
  });

  it("fails the redemption when another order took the balance first", async () => {
    const s = createFileShopStore({ dir: null });
    await s.setPrices(prices, "a");
    await s.createGiftCard("NMB-BBBB", 10000, "a");
    const p = (await priceOrder(s, lines, "collect", { giftCardCode: "NMB-BBBB" }))!;
    await s.redeemGiftCard("NMB-BBBB", 9000, "other");
    await expect(redeemOrderDiscounts(s, p, "mine")).rejects.toThrow(/too low/);
  });

  it("adds the finishing fee from the server price, never from the browser", async () => {
    const s = createFileShopStore({ dir: null });
    await s.setPrices({ ...prices, finishingCents: 25000 }, "a");
    const p = (await priceOrder(s, [{ ...lines[0]!, quantity: 3 }], "collect", { finishingBooks: 1 }))!;
    expect(p.pricing).toMatchObject({ subtotalCents: 135000, finishingCents: 25000, totalCents: 160000 });
    expect(p.note).toBe("");
    expect(p.finishingNote).toBe("[Finishing: yes, 1 book, 25000 cents]");
    const none = (await priceOrder(s, lines, "collect"))!;
    expect(none.pricing.finishingCents).toBe(0);
    expect(none.finishingNote).toBe("");
  });

  it("with no finishing price the request is kept as a quote and nothing is added", async () => {
    const s = createFileShopStore({ dir: null });
    await s.setPrices(prices, "a");
    const p = (await priceOrder(s, lines, "collect", { finishingBooks: 1 }))!;
    expect(p.pricing.finishingCents).toBe(0);
    expect(p.pricing.totalCents).toBe(90000);
    expect(p.finishingNote).toBe("[Finishing: yes]");
  });

  it("when no prices are set at all the order stays a quote and the caller writes the plain request", async () => {
    const s = createFileShopStore({ dir: null });
    expect(await priceOrder(s, lines, "collect", { finishingBooks: 1 })).toBeNull();
  });
});
