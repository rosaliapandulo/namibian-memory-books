/**
 * Preview-mode orders (sign-in off) live in this browser's storage, not in the database, so the tracking page and
 * the admin read and change them here. Real orders go through the server instead. Pure over a Storage-like object so it can be tested.
 */
import { parseTrackingToken } from "./tracking-note";

const ORDERS_KEY = "nmb-preview-orders"; // same key as src/lib/dev-auth.ts

export interface PreviewOrderLike {
  id: string; order_number: string; status: string; payment_status: string; total_cents: number; delivery_method: string;
  created_at: string; customer_notes: string | null; [key: string]: unknown;
}
type Store = Pick<Storage, "getItem" | "setItem">;

const defaultStore = (): Store | null => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };

export function readOrders(store: Store | null = defaultStore()): PreviewOrderLike[] {
  try { const v = JSON.parse(store?.getItem(ORDERS_KEY) ?? "[]"); return Array.isArray(v) ? (v as PreviewOrderLike[]) : []; } catch { return []; }
}
function writeOrders(list: PreviewOrderLike[], store: Store | null): void {
  try { store?.setItem(ORDERS_KEY, JSON.stringify(list)); } catch { /* storage blocked */ }
}

/** The preview order with this number whose notes carry this token, or null. */
export function findPreviewOrder(ref: string, token: string, store: Store | null = defaultStore()): PreviewOrderLike | null {
  return readOrders(store).find((o) => o.order_number === ref && parseTrackingToken(o.customer_notes) === token) ?? null;
}

/** A proof arrived: the order waits for the admin as "Proof of payment received" (mirrors markProofReceived on the server). */
export function markPreviewProofReceived(ref: string, store: Store | null = defaultStore()): void {
  const list = readOrders(store);
  let changed = false;
  for (const o of list) if (o.order_number === ref && o.status === "awaiting_payment") { o.status = "payment_submitted"; o.payment_status = "submitted"; changed = true; }
  if (changed) writeOrders(list, store);
}

/** The administrator changes a preview order (Move to next status, payment). */
export function updatePreviewOrder(id: string, patch: Record<string, unknown>, store: Store | null = defaultStore()): void {
  writeOrders(readOrders(store).map((o) => (o.id === id ? { ...o, ...patch } : o)), store);
}

/** Removes every preview order whose number starts with the prefix (test clean-up). */
export function removePreviewOrders(prefix: string, store: Store | null = defaultStore()): number {
  const list = readOrders(store);
  const keep = list.filter((o) => !o.order_number.startsWith(prefix));
  writeOrders(keep, store);
  return list.length - keep.length;
}
