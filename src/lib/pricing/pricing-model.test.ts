import { describe, expect, it } from "vitest";
import {
  EMPTY_PRICE_SETTINGS,
  applyCoupon,
  applyGiftCard,
  bulkDiscountPercent,
  cartPricing,
  hasAnyPrice,
  lineUnitCents,
  newGiftCardCode,
  type PriceSettings,
} from "./pricing-model";

const priced: PriceSettings = {
  ...EMPTY_PRICE_SETTINGS,
  sizes: { "square-20": { baseCents: 45000, extraPer10PagesCents: 2000 } },
  covers: { softcover: { surchargeCents: 0 }, hardcover: { surchargeCents: 15000 } },
  delivery: { courier: 12000, collect: 0 },
  bulkTiers: [{ minQuantity: 5, percent: 10 }, { minQuantity: 10, percent: 15 }],
  coupons: [
    { code: "WELCOME10", kind: "percent", value: 10, active: true },
    { code: "N$50", kind: "fixed", value: 5000, active: true },
    { code: "OLD", kind: "percent", value: 50, active: false },
    { code: "SOON", kind: "percent", value: 20, active: true, startsAt: "2999-01-01" },
  ],
};
const line = { size: "square-20", cover: "hardcover", pages: 30, quantity: 1 };

describe("admin-entered prices", () => {
  it("shows no price anywhere until the admin has entered one", () => {
    expect(hasAnyPrice(EMPTY_PRICE_SETTINGS)).toBe(false);
    expect(lineUnitCents(EMPTY_PRICE_SETTINGS, line)).toBeNull();
    expect(cartPricing(EMPTY_PRICE_SETTINGS, [line], "courier").complete).toBe(false);
  });
  it("prices a line from the admin's size, extra pages and cover", () => {
    expect(hasAnyPrice(priced)).toBe(true);
    // 450 + 1 extra block of 10 pages (20 -> 30) * 20 + 150 hardcover
    expect(lineUnitCents(priced, line)).toBe(45000 + 2000 + 15000);
  });
  it("stays hidden when one part of the price is missing", () => {
    expect(lineUnitCents(priced, { ...line, cover: "linen" })).toBeNull();
  });
});

describe("bulk discounts", () => {
  it("uses the highest tier reached", () => {
    expect(bulkDiscountPercent(priced.bulkTiers, 1)).toBe(0);
    expect(bulkDiscountPercent(priced.bulkTiers, 5)).toBe(10);
    expect(bulkDiscountPercent(priced.bulkTiers, 12)).toBe(15);
  });
});

describe("coupons", () => {
  const now = new Date("2026-11-28");
  it("takes a percentage or a fixed amount off, never below zero", () => {
    expect(applyCoupon(priced.coupons, "welcome10", 100000, now)).toEqual({ ok: true, discountCents: 10000, code: "WELCOME10" });
    expect(applyCoupon(priced.coupons, "N$50", 3000, now)).toEqual({ ok: true, discountCents: 3000, code: "N$50" });
  });
  it("rejects unknown, switched-off and not-yet-started codes with a reason", () => {
    expect(applyCoupon(priced.coupons, "nope", 1000, now)).toMatchObject({ ok: false });
    expect(applyCoupon(priced.coupons, "OLD", 1000, now)).toMatchObject({ ok: false });
    expect(applyCoupon(priced.coupons, "SOON", 1000, now)).toMatchObject({ ok: false });
  });
});

describe("gift cards", () => {
  it("makes readable codes", () => {
    expect(newGiftCardCode(() => 0.5)).toMatch(/^NMB-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });
  it("pays up to the balance and reports what is left", () => {
    expect(applyGiftCard({ code: "X", balanceCents: 5000 }, 3000)).toEqual({ usedCents: 3000, remainingCents: 2000 });
    expect(applyGiftCard({ code: "X", balanceCents: 5000 }, 9000)).toEqual({ usedCents: 5000, remainingCents: 0 });
  });
});

describe("cart pricing", () => {
  it("adds bulk discount, coupon, delivery and gift card in a fixed order", () => {
    const six = { ...line, quantity: 6 };
    const r = cartPricing(priced, [six], "courier", { coupon: "WELCOME10", giftCard: { code: "G", balanceCents: 10000 } }, new Date("2026-11-28"));
    const subtotal = 62000 * 6;
    const bulk = Math.round(subtotal * 0.1);
    const coupon = Math.round((subtotal - bulk) * 0.1);
    expect(r.complete).toBe(true);
    expect(r).toMatchObject({ subtotalCents: subtotal, bulkDiscountCents: bulk, couponDiscountCents: coupon, deliveryCents: 12000 });
    expect(r.giftCardCents).toBe(10000);
    expect(r.totalCents).toBe(subtotal - bulk - coupon + 12000 - 10000);
  });
});
