import { describe, expect, it, vi } from "vitest";
import { EMPTY_PRICE_SETTINGS, FINISHING_MAX_CENTS } from "./pricing-model";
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

describe("finishing price migration", () => {
  const read = (finishingCents: unknown) => migratePriceSettings({ version: SETTINGS_VERSION, settings: { finishingCents } }).finishingCents;
  it("keeps a whole, non-negative amount within the limit", () => {
    expect(read(25000)).toBe(25000);
    expect(read(0)).toBe(0);
  });
  it("drops anything else, which means the service is not offered", () => {
    for (const v of [-1, 12.5, "250", null, Number.NaN, Infinity, FINISHING_MAX_CENTS + 1]) expect(read(v)).toBeUndefined();
    expect(migratePriceSettings({ version: SETTINGS_VERSION, settings: {} })).not.toHaveProperty("finishingCents");
  });
});

describe("price store load status", () => {
  it("starts loading, becomes ready after a good read, and keeps the saved prices", async () => {
    let release: (v: unknown) => void = () => {};
    const adapter = { read: () => new Promise<unknown>((r) => { release = r; }), write: async () => {} };
    const store = createPriceStore(adapter);
    expect(store.getStatus()).toBe("loading");
    const loading = store.load();
    expect(store.getStatus()).toBe("loading");
    release({ version: SETTINGS_VERSION, settings: { sizes: { a: { baseCents: 1000 } } } });
    await loading;
    expect(store.getStatus()).toBe("ready");
    expect(store.getSnapshot().sizes["a"]?.baseCents).toBe(1000);
  });
  it("a failed first read is 'failed', not 'ready with no prices', and a retry can recover", async () => {
    let fail = true;
    const adapter = { read: async () => { if (fail) throw new Error("down"); return { version: SETTINGS_VERSION, settings: { sizes: { a: { baseCents: 5 } } } }; }, write: vi.fn(async () => {}) };
    const store = createPriceStore(adapter);
    await store.load();
    expect(store.getStatus()).toBe("failed");
    fail = false;
    await store.load();
    expect(store.getStatus()).toBe("ready");
    expect(store.getSnapshot().sizes["a"]?.baseCents).toBe(5);
  });
  it("a later failed background read keeps the prices already loaded", async () => {
    let fail = false;
    const adapter = { read: async () => { if (fail) throw new Error("down"); return { version: SETTINGS_VERSION, settings: { sizes: { a: { baseCents: 5 } } } }; }, write: async () => {} };
    const store = createPriceStore(adapter);
    await store.load();
    fail = true;
    await store.load();
    expect(store.getStatus()).toBe("ready");
    expect(store.getSnapshot().sizes["a"]?.baseCents).toBe(5);
  });
  it("passes the allowEmpty flag from an update to the adapter write", async () => {
    const write = vi.fn(async () => {});
    const store = createPriceStore({ read: async () => undefined, write });
    await store.update(() => EMPTY_PRICE_SETTINGS, { allowEmpty: true });
    expect(write).toHaveBeenCalledWith(expect.anything(), { allowEmpty: true });
    await store.update(() => EMPTY_PRICE_SETTINGS);
    expect(write).toHaveBeenLastCalledWith(expect.anything(), undefined);
  });
});
