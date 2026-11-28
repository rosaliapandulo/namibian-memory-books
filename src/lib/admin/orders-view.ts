/** Searching, filtering, sorting and counting orders for the admin screens. Pure, so it is easy to test. */
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";

export interface OrderLike {
  order_number: string;
  recipient_name: string;
  email?: string | null;
  status: string;
  created_at: string;
}

export type StatusFilter = OrderStatus | "all";
export type SortDir = "newest" | "oldest";

export function matchesSearch(o: OrderLike, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return o.order_number.toLowerCase().includes(q) || o.recipient_name.toLowerCase().includes(q) || (o.email ?? "").toLowerCase().includes(q);
}

export function viewOrders<T extends OrderLike>(orders: T[], opts: { query: string; status: StatusFilter; sort: SortDir }): T[] {
  const rows = orders.filter((o) => (opts.status === "all" || o.status === opts.status) && matchesSearch(o, opts.query));
  const dir = opts.sort === "newest" ? -1 : 1;
  return [...rows].sort((a, b) => dir * (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()));
}

/** Counts per status for the filter chips. Search is applied, the status filter is not. */
export function statusCounts(orders: OrderLike[], query = ""): Record<StatusFilter, number> {
  const counts = Object.fromEntries([["all", 0], ...ORDER_STATUSES.map((s) => [s, 0])]) as Record<StatusFilter, number>;
  for (const o of orders) {
    if (!matchesSearch(o, query)) continue;
    counts.all += 1;
    if (o.status in counts) counts[o.status as OrderStatus] += 1;
  }
  return counts;
}

export interface OrderSummary { awaitingPayment: number; proofReceived: number; inPrint: number; onItsWay: number; total: number }

export function summariseOrders(orders: OrderLike[]): OrderSummary {
  const n = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  return { awaitingPayment: n("awaiting_payment"), proofReceived: n("payment_submitted"), inPrint: n("in_production"), onItsWay: n("shipped"), total: orders.length };
}
