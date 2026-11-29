import { describe, expect, it } from "vitest";
import { findPreviewOrder, markPreviewProofReceived, readOrders, removePreviewOrders, updatePreviewOrder } from "./preview-orders";

function memory(initial: unknown[]) {
  const data = new Map<string, string>([["nmb-preview-orders", JSON.stringify(initial)]]);
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}
const order = (n: string, extra: Record<string, unknown> = {}) => ({ id: `id-${n}`, order_number: `PREVIEW-${n}`, status: "awaiting_payment", payment_status: "pending", total_cents: 100, delivery_method: "collect", created_at: "2026-01-01", customer_notes: "[Tracking: ABCDEFGH2345]", ...extra });

describe("preview orders", () => {
  it("finds an order only with the right number and token", () => {
    const s = memory([order("111111"), order("222222", { customer_notes: "[Tracking: MNPQRSTU6789]" })]);
    expect(findPreviewOrder("PREVIEW-111111", "ABCDEFGH2345", s)?.id).toBe("id-111111");
    expect(findPreviewOrder("PREVIEW-111111", "MNPQRSTU6789", s)).toBeNull();
    expect(findPreviewOrder("PREVIEW-999999", "ABCDEFGH2345", s)).toBeNull();
  });
  it("moves a waiting order to proof received, and leaves a paid one alone", () => {
    const s = memory([order("111111"), order("222222", { status: "paid" })]);
    markPreviewProofReceived("PREVIEW-111111", s); markPreviewProofReceived("PREVIEW-222222", s);
    const [a, b] = readOrders(s);
    expect(a).toMatchObject({ status: "payment_submitted", payment_status: "submitted" });
    expect(b!.status).toBe("paid");
  });
  it("updates one order and removes by prefix", () => {
    const s = memory([order("111111"), order("222222")]);
    updatePreviewOrder("id-222222", { status: "paid" }, s);
    expect(readOrders(s).map((o) => o.status)).toEqual(["awaiting_payment", "paid"]);
    expect(removePreviewOrders("PREVIEW-", s)).toBe(2);
    expect(readOrders(s)).toEqual([]);
  });
  it("copes with broken storage", () => {
    expect(readOrders({ getItem: () => "{nope", setItem: () => {} })).toEqual([]);
    expect(readOrders(null)).toEqual([]);
  });
});

describe("placePreviewOrder", () => {
  it("writes a tracking line the tracking page can find, next to the discount line", async () => {
    const { placePreviewOrder } = await import("@/lib/dev-auth");
    localStorage.clear();
    const placed = placePreviewOrder({ deliveryMethod: "collect", recipientName: "Test", phone: "0811234567", subtotalCents: 1000, deliveryCents: 0, totalCents: 900, discounts: { bulkCents: 100 }, lines: [] });
    expect(placed.trackingToken).toMatch(/^[A-HJ-NP-Z2-9]{12}$/);
    const found = findPreviewOrder(placed.orderNumber, placed.trackingToken);
    expect(found?.customer_notes).toContain("[Discounts applied: bulk discount 100 cents]");
    expect(removePreviewOrders("PREVIEW-")).toBe(1);
  });

  it("records the finishing request in the notes and the tracking page can read it", async () => {
    const { placePreviewOrder } = await import("@/lib/dev-auth");
    const { parseFinishingNote } = await import("@/lib/shop/finishing-note");
    localStorage.clear();
    const placed = placePreviewOrder({ deliveryMethod: "collect", recipientName: "Test", phone: "0811234567", subtotalCents: 1000, deliveryCents: 0, totalCents: 1500, finishing: { books: 1, cents: 500 }, lines: [] });
    const found = findPreviewOrder(placed.orderNumber, placed.trackingToken);
    expect(parseFinishingNote(found?.customer_notes)).toEqual({ books: 1, cents: 500 });
    expect(found?.customer_notes).toContain("[Tracking: ");
    removePreviewOrders("PREVIEW-");
  });

  it("keeps the delivery address so the admin order does not read 'Courier to' with nothing after it", async () => {
    const { placePreviewOrder } = await import("@/lib/dev-auth");
    localStorage.clear();
    const placed = placePreviewOrder({ deliveryMethod: "courier", recipientName: "Test", phone: "0811234567", subtotalCents: 0, deliveryCents: 0, totalCents: 0, address: { line1: "1 Test Street", line2: "", town: "Windhoek", region: "Khomas", postalCode: "" }, lines: [] });
    const found = findPreviewOrder(placed.orderNumber, placed.trackingToken) as Record<string, unknown>;
    expect(found["address_line1"]).toBe("1 Test Street");
    expect(found["town"]).toBe("Windhoek");
    expect(found["region"]).toBe("Khomas");
    removePreviewOrders("PREVIEW-");
  });
});
