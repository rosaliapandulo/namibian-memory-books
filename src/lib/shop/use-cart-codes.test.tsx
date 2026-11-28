import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useCartCodes } from "./use-cart-codes";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

afterEach(() => vi.unstubAllGlobals());

describe("useCartCodes", () => {
  it("applies a coupon, then asks again when the amount changes", async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const { amountCents } = JSON.parse(String(init?.body)) as { amountCents: number };
      return json(200, { ok: true, code: "TEN", discountCents: Math.round(amountCents / 10) });
    });
    vi.stubGlobal("fetch", fetchMock);
    const { result, rerender } = renderHook(({ amount }) => useCartCodes(amount, 5000, true), { initialProps: { amount: 10000 } });
    await act(async () => { await result.current.applyCoupon("ten"); });
    expect(result.current.coupon).toMatchObject({ code: "TEN", cents: 1000 });
    rerender({ amount: 20000 });
    await waitFor(() => expect(result.current.coupon.cents).toBe(2000));
  });

  it("works the gift card out on what is left after the coupon and delivery", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      const b = JSON.parse(String(init?.body)) as { amountCents?: number; dueCents?: number };
      return url.includes("coupons") ? json(200, { ok: true, code: "TEN", discountCents: 1000 }) : json(200, { ok: true, usedCents: Math.min(3000, b.dueCents ?? 0), remainingCents: 0 });
    }));
    const { result } = renderHook(() => useCartCodes(10000, 5000, true));
    await act(async () => { await result.current.applyCoupon("ten"); });
    expect(result.current.giftDue).toBe(14000);
    await act(async () => { await result.current.applyGift("gc"); });
    expect(result.current.gift).toMatchObject({ code: "GC", cents: 3000 });
  });

  it("keeps the code off and says why when refused, offline, or too many tries", async () => {
    const { result } = renderHook(() => useCartCodes(10000, 0, true));
    vi.stubGlobal("fetch", vi.fn(async () => json(200, { ok: false, reason: "That code has expired." })));
    await act(async () => { await result.current.applyCoupon("old"); });
    expect(result.current.coupon).toMatchObject({ code: "", message: "That code has expired." });
    vi.stubGlobal("fetch", vi.fn(async () => json(429, {})));
    await act(async () => { await result.current.applyCoupon("old"); });
    expect(result.current.coupon.message).toBe("Too many tries. Please wait a minute and try again.");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
    await act(async () => { await result.current.applyCoupon("old"); });
    expect(result.current.coupon).toMatchObject({ code: "", cents: 0 });
    expect(result.current.coupon.message).toContain("still place your order without it");
  });

  it("takes a code off", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json(200, { ok: true, code: "TEN", discountCents: 1000 })));
    const { result } = renderHook(() => useCartCodes(10000, 0, true));
    await act(async () => { await result.current.applyCoupon("ten"); });
    act(() => result.current.removeCoupon());
    expect(result.current.coupon.code).toBe("");
  });
});
