import { describe, expect, it, vi } from "vitest";
import { createPriceStore, memoryAdapter, SETTINGS_VERSION } from "./price-store";
import { createServerBackedAdapter } from "./server-price-adapter";

const remote = { sizes: { a5: { baseCents: 45000 } }, covers: { soft: { surchargeCents: 0 } }, delivery: { collect: 0 }, bulkTiers: [], giftCardAmountsCents: [] };
const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

/** A tiny fake server for the routes the adapter uses. */
function fakeServer(opts: { prices?: unknown; down?: boolean } = {}) {
  const calls: string[] = [];
  let prices = opts.prices ?? null;
  const fn = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    calls.push(`${method} ${url}`);
    if (opts.down) throw new TypeError("offline");
    if (url === "/api/shop/prices" && method === "GET") return ok({ settings: prices });
    if (url === "/api/shop/prices" && method === "PUT") { prices = JSON.parse(String(init?.body)).settings; return ok({ ok: true }); }
    if (url === "/api/shop/coupons" && method === "GET") return ok({ coupons: [{ code: "OLD" }] });
    if (url === "/api/shop/gift-cards" && method === "GET") return ok({ giftCards: [] });
    return ok({ ok: true });
  });
  return { fn: fn as unknown as typeof fetch, calls, getPrices: () => prices };
}

describe("server-backed price adapter", () => {
  it("a visitor with nothing stored sees the admin's prices from the server", async () => {
    const s = fakeServer({ prices: remote });
    const store = createPriceStore(createServerBackedAdapter(memoryAdapter(), { fetchFn: s.fn, getToken: async () => null }));
    await store.load();
    expect(store.getSnapshot().sizes["a5"]?.baseCents).toBe(45000);
    expect(store.getShared()).toBe(true);
  });

  it("keeps the local copy when the server is down, and says it is not shared", async () => {
    const s = fakeServer({ down: true });
    const local = memoryAdapter();
    await local.write({ version: SETTINGS_VERSION, settings: remote });
    const adapter = createServerBackedAdapter(local, { fetchFn: s.fn, getToken: async () => null });
    const store = createPriceStore(adapter);
    await store.load();
    expect(store.getSnapshot().sizes["a5"]?.baseCents).toBe(45000);
    const r = await store.update((cur) => ({ ...cur, delivery: { collect: 100 } }));
    expect(r.saved).toBe(true);
    expect(store.getShared()).toBe(false);
    expect(store.getSnapshot().delivery).toEqual({ collect: 100 });
  });

  it("saving PUTs the prices with the admin's token and syncs coupons and gift cards", async () => {
    const s = fakeServer({ prices: remote });
    const adapter = createServerBackedAdapter(memoryAdapter(), { fetchFn: s.fn, getToken: async () => "a.b.c" });
    const store = createPriceStore(adapter);
    await store.load();
    const r = await store.update((cur) => ({ ...cur, coupons: [{ code: "SPRING", kind: "percent", value: 10, active: true }], giftCards: [{ code: "NMB-AAAA", balanceCents: 20000 }] }));
    expect(r).toEqual({ saved: true });
    expect(store.getShared()).toBe(true);
    expect(s.calls).toContain("PUT /api/shop/prices");
    expect(s.calls).toContain("DELETE /api/shop/coupons?code=OLD");
    expect(s.calls).toContain("PUT /api/shop/coupons");
    expect(s.calls).toContain("POST /api/shop/gift-cards");
    // the public document sent to the server never carries coupons or cards
    expect(JSON.stringify(s.getPrices())).not.toMatch(/SPRING|NMB-AAAA/);
    const put = (s.fn as unknown as ReturnType<typeof vi.fn>).mock.calls.find((c) => c[1]?.method === "PUT" && c[0] === "/api/shop/prices")!;
    expect((put[1] as RequestInit).headers).toMatchObject({ authorization: "Bearer a.b.c" });
  });

  it("a failed server save (not an admin) falls back to this browser only", async () => {
    const fn = (async (_u: string, init?: RequestInit) => (init?.method === "PUT" ? new Response("{}", { status: 403 }) : ok({ settings: null }))) as unknown as typeof fetch;
    const store = createPriceStore(createServerBackedAdapter(memoryAdapter(), { fetchFn: fn, getToken: async () => null }));
    await store.load();
    const r = await store.update((cur) => ({ ...cur, delivery: { collect: 1 } }));
    expect(r.saved).toBe(true);
    expect(store.getShared()).toBe(false);
  });

  it("shares the finishing price with every visitor, and a cleared price clears it again", async () => {
    const s = fakeServer({ prices: { ...remote, finishingCents: 25000 } });
    const store = createPriceStore(createServerBackedAdapter(memoryAdapter(), { fetchFn: s.fn, getToken: async () => "a.b.c" }));
    await store.load();
    expect(store.getSnapshot().finishingCents).toBe(25000);
    const { finishingCents: _gone, ...rest } = store.getSnapshot();
    await store.update(() => rest);
    expect((s.getPrices() as Record<string, unknown>)["finishingCents"]).toBeUndefined();
    await store.update((cur) => ({ ...cur, finishingCents: 30000 }));
    expect((s.getPrices() as Record<string, unknown>)["finishingCents"]).toBe(30000);
  });
  it("a first read with nothing stored and the server down is a failed load, not empty prices", async () => {
    const s = fakeServer({ down: true });
    const store = createPriceStore(createServerBackedAdapter(memoryAdapter(), { fetchFn: s.fn, getToken: async () => null }));
    await store.load();
    expect(store.getStatus()).toBe("failed");
  });

  it("a server that answers with no published prices is a good, empty load", async () => {
    const s = fakeServer({ prices: null });
    const store = createPriceStore(createServerBackedAdapter(memoryAdapter(), { fetchFn: s.fn, getToken: async () => null }));
    await store.load();
    expect(store.getStatus()).toBe("ready");
  });

  it("sends allowEmpty with the PUT only when the update asks for it", async () => {
    const s = fakeServer({ prices: remote });
    const store = createPriceStore(createServerBackedAdapter(memoryAdapter(), { fetchFn: s.fn, getToken: async () => "a.b.c" }));
    await store.load();
    const bodies = () => (s.fn as unknown as ReturnType<typeof vi.fn>).mock.calls.filter((c) => c[1]?.method === "PUT" && c[0] === "/api/shop/prices").map((c) => JSON.parse(String((c[1] as RequestInit).body)));
    await store.update((cur) => ({ ...cur, delivery: { collect: 5 } }));
    expect(bodies()[0]).not.toHaveProperty("allowEmpty");
    await store.update(() => ({ ...store.getSnapshot(), sizes: {}, covers: {}, delivery: {} }), { allowEmpty: true });
    expect(bodies()[1].allowEmpty).toBe(true);
  });
});
