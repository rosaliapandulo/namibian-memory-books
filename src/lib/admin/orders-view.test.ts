import { describe, expect, it } from "vitest";
import { statusCounts, summariseOrders, viewOrders, type OrderLike } from "./orders-view";

const o = (n: string, name: string, status: string, day: number): OrderLike => ({ order_number: n, recipient_name: name, email: `${name.toLowerCase()}@x.na`, status, created_at: `2026-03-${String(day).padStart(2, "0")}T10:00:00Z` });
const data = [o("NMB-1", "Anna", "awaiting_payment", 1), o("NMB-2", "Ben", "payment_submitted", 3), o("NMB-3", "Anneke", "shipped", 2)];

describe("orders view", () => {
  it("searches order number and name, case-insensitively", () => {
    expect(viewOrders(data, { query: "ann", status: "all", sort: "newest" }).map((x) => x.order_number)).toEqual(["NMB-3", "NMB-1"]);
    expect(viewOrders(data, { query: "nmb-2", status: "all", sort: "newest" })).toHaveLength(1);
  });
  it("filters by status and sorts by date", () => {
    expect(viewOrders(data, { query: "", status: "shipped", sort: "newest" })).toHaveLength(1);
    expect(viewOrders(data, { query: "", status: "all", sort: "oldest" }).map((x) => x.order_number)).toEqual(["NMB-1", "NMB-3", "NMB-2"]);
  });
  it("counts per status and respects search", () => {
    expect(statusCounts(data).all).toBe(3);
    expect(statusCounts(data).shipped).toBe(1);
    expect(statusCounts(data, "ben")).toMatchObject({ all: 1, payment_submitted: 1, shipped: 0 });
  });
  it("summarises", () => {
    expect(summariseOrders(data)).toEqual({ awaitingPayment: 1, proofReceived: 1, inPrint: 0, onItsWay: 1, total: 3 });
  });
});
