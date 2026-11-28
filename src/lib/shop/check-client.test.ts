import { describe, expect, it } from "vitest";
import { checkCoupon, checkGiftCard } from "./check-client";

const reply = (status: number, body: unknown): typeof fetch => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
const broken: typeof fetch = (async () => { throw new TypeError("Failed to fetch"); }) as typeof fetch;

describe("coupon and gift card checks", () => {
  it("returns the discount the server worked out", async () => {
    expect(await checkCoupon("spring", 10000, reply(200, { ok: true, code: "SPRING", discountCents: 1000 }))).toEqual({ kind: "ok", code: "SPRING", cents: 1000 });
    expect(await checkGiftCard("nmb-1", 5000, reply(200, { ok: true, usedCents: 3000, remainingCents: 0 }))).toEqual({ kind: "ok", code: "NMB-1", cents: 3000 });
  });

  it("passes on the reason when refused", async () => {
    expect(await checkCoupon("x", 100, reply(200, { ok: false, reason: "That code has expired." }))).toEqual({ kind: "refused", reason: "That code has expired." });
    expect(await checkGiftCard("x", 100, reply(200, { ok: false, reason: "That gift card is not valid." }))).toEqual({ kind: "refused", reason: "That gift card is not valid." });
  });

  it("says wait a minute on 429", async () => {
    const r = await checkCoupon("x", 100, reply(429, { error: "rate-limited" }));
    expect(r).toEqual({ kind: "busy", message: "Too many tries. Please wait a minute and try again." });
  });

  it("says it cannot check now when offline or the server fails", async () => {
    const message = "We cannot check this code right now. You can still place your order without it.";
    expect(await checkCoupon("x", 100, broken)).toEqual({ kind: "offline", message });
    expect(await checkGiftCard("x", 100, reply(500, {}))).toEqual({ kind: "offline", message });
    expect(await checkCoupon("x", 100, reply(200, "nonsense"))).toEqual({ kind: "offline", message });
  });

  it("does not call the server for an empty code or nothing to pay", async () => {
    let called = false;
    const spy: typeof fetch = (async () => { called = true; return new Response("{}"); }) as typeof fetch;
    expect(await checkCoupon("  ", 100, spy)).toEqual({ kind: "refused", reason: "Type a code first." });
    expect(await checkGiftCard("A", 0, spy)).toEqual({ kind: "refused", reason: "There is nothing left to pay, so a gift card is not needed." });
    expect(called).toBe(false);
  });
});
