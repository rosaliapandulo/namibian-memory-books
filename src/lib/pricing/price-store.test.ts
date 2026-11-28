import { describe, expect, it, vi } from "vitest";
import { EMPTY_PRICE_SETTINGS } from "./pricing-model";
import { createPriceStore, memoryAdapter, migratePriceSettings, SETTINGS_VERSION } from "./price-store";

describe("price settings migration", () => {
  it("falls back to no prices for missing or damaged data", () => {
    expect(migratePriceSettings(undefined)).toEqual(EMPTY_PRICE_SETTINGS);
    expect(migratePriceSettings("junk")).toEqual(EMPTY_PRICE_SETTINGS);
    expect(migratePriceSettings({ version: 1, settings: { sizes: 5 } })).toEqual(EMPTY_PRICE_SETTINGS);
  });
  it("keeps valid entries and drops invalid ones", () => {
    const s = migratePriceSettings({
      version: SETTINGS_VERSION,
      settings: {
        sizes: { a: { baseCents: 1000 }, b: { baseCents: -5 } },
        covers: { c: { surchargeCents: 0 } },
        delivery: { courier: 100, bad: "x" },
        bulkTiers: [{ minQuantity: 5, percent: 10 }, { minQuantity: 0, percent: 200 }],
        coupons: [{ code: "ok", kind: "percent", value: 10, active: true }, { code: "", kind: "percent", value: 1, active: true }],
        giftCardAmountsCents: [5000, -1],
      },
    });
    expect(s.sizes).toEqual({ a: { baseCents: 1000 } });
    expect(s.delivery).toEqual({ courier: 100 });
    expect(s.bulkTiers).toEqual([{ minQuantity: 5, percent: 10 }]);
    expect(s.coupons.map((c) => c.code)).toEqual(["OK"]);
    expect(s.giftCardAmountsCents).toEqual([5000]);
  });
});

describe("price store", () => {
  it("starts empty, loads what was saved, and tells subscribers about changes", async () => {
    const adapter = memoryAdapter();
    const store = createPriceStore(adapter);
    expect(store.getSnapshot()).toEqual(EMPTY_PRICE_SETTINGS);
    const seen = vi.fn();
    store.subscribe(seen);
    await store.update((s) => ({ ...s, delivery: { courier: 120 } }));
    expect(store.getSnapshot().delivery).toEqual({ courier: 120 });
    expect(seen).toHaveBeenCalled();

    const again = createPriceStore(adapter);
    await again.load();
    expect(again.getSnapshot().delivery).toEqual({ courier: 120 });
  });
  it("keeps working in memory when the browser refuses to store it", async () => {
    const failing = { read: async () => undefined, write: async () => { throw new Error("no space"); } };
    const store = createPriceStore(failing);
    const result = await store.update((s) => ({ ...s, delivery: { courier: 1 } }));
    expect(result.saved).toBe(false);
    expect(store.getSnapshot().delivery).toEqual({ courier: 1 });
  });
});
