/**
 * Browser side of POST /api/shop/coupons/check and /api/shop/gift-cards/check.
 * Answers in plain words for the cart: applied, refused (with the reason), too many tries, or cannot check now.
 * Never throws, so a down server never blocks an order: the customer can order without the code.
 */
export type CheckResult =
  | { kind: "ok"; code: string; cents: number }
  | { kind: "refused"; reason: string }
  | { kind: "busy"; message: string }
  | { kind: "offline"; message: string };

export const BUSY_MESSAGE = "Too many tries. Please wait a minute and try again.";
export const OFFLINE_MESSAGE = "We cannot check this code right now. You can still place your order without it.";

async function post(url: string, payload: Record<string, unknown>, code: string, field: "discountCents" | "usedCents", fetchImpl: typeof fetch): Promise<CheckResult> {
  try {
    const res = await fetchImpl(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    if (res.status === 429) return { kind: "busy", message: BUSY_MESSAGE };
    if (!res.ok) return { kind: "offline", message: OFFLINE_MESSAGE };
    const body: unknown = await res.json();
    if (!body || typeof body !== "object") return { kind: "offline", message: OFFLINE_MESSAGE };
    const b = body as Record<string, unknown>;
    if (b["ok"] === true && typeof b[field] === "number") return { kind: "ok", code: typeof b["code"] === "string" ? b["code"] : code, cents: b[field] as number };
    if (b["ok"] === false && typeof b["reason"] === "string") return { kind: "refused", reason: b["reason"] };
    return { kind: "offline", message: OFFLINE_MESSAGE };
  } catch {
    return { kind: "offline", message: OFFLINE_MESSAGE };
  }
}

export function checkCoupon(input: string, amountCents: number, fetchImpl: typeof fetch = fetch): Promise<CheckResult> {
  const code = input.trim().toUpperCase();
  if (!code) return Promise.resolve({ kind: "refused", reason: "Type a code first." });
  return post("/api/shop/coupons/check", { code, amountCents }, code, "discountCents", fetchImpl);
}

export function checkGiftCard(input: string, dueCents: number, fetchImpl: typeof fetch = fetch): Promise<CheckResult> {
  const code = input.trim().toUpperCase();
  if (!code) return Promise.resolve({ kind: "refused", reason: "Type a code first." });
  if (dueCents <= 0) return Promise.resolve({ kind: "refused", reason: "There is nothing left to pay, so a gift card is not needed." });
  return post("/api/shop/gift-cards/check", { code, dueCents }, code, "usedCents", fetchImpl);
}
