/**
 * Finds an order from the order number and the tracking token in its notes (src/lib/order-proofs/tracking-note.ts).
 * The orders table is managed elsewhere, so this only reads and updates existing columns, with the service key,
 * on the server. Nothing the browser sends can name an order without also holding its token.
 *
 * Preview mode (sign-in off, dev server or demo build): preview orders live in the visitor's own browser, so the
 * server cannot look them up. It then accepts any well-formed PREVIEW- order number with a well-formed token.
 * Real order numbers are never accepted this way.
 */
import { previewModeOn } from "@/lib/shop/admin.server";
import type { OrderLookup } from "./api.server";
import { isOrderRef, isTrackingToken, parseTrackingToken, sameToken } from "./tracking-note";
import { parseFinishingNote } from "@/lib/shop/finishing-note";

export interface TrackedOrder {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalCents: number;
  deliveryMethod: string;
  createdAt: string;
  /** The customer asked for the finishing service. */
  finishing: boolean;
}

export const isPreviewRef = (ref: string) => /^PREVIEW-\d{3,12}$/.test(ref);

/** True when the notes of the stored order carry this token. */
export function tokenMatches(notes: string | null | undefined, token: string): boolean {
  const stored = parseTrackingToken(notes);
  return !!stored && isTrackingToken(token) && sameToken(stored, token);
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export async function loadTrackedOrder(orderRef: string, token: string): Promise<TrackedOrder | null> {
  if (!isOrderRef(orderRef) || !isTrackingToken(token)) return null;
  const db = await admin();
  const { data, error } = await db
    .from("orders")
    .select("order_number, status, payment_status, total_cents, delivery_method, created_at, customer_notes")
    .eq("order_number", orderRef)
    .maybeSingle();
  if (error) throw new Error("Order lookup unavailable");
  if (!data || !tokenMatches(data.customer_notes, token)) return null;
  return { orderNumber: data.order_number, status: data.status, paymentStatus: data.payment_status, totalCents: data.total_cents, deliveryMethod: data.delivery_method, createdAt: data.created_at, finishing: parseFinishingNote(data.customer_notes) !== null };
}

export const orderLookup: OrderLookup = {
  async verify(orderRef, token) {
    if (!isOrderRef(orderRef) || !isTrackingToken(token)) return false;
    if (previewModeOn()) return isPreviewRef(orderRef);
    try { return (await loadTrackedOrder(orderRef, token)) !== null; } catch { return false; }
  },
};

/** After a proof arrives: the order moves to "Proof of payment received" so the admin sees it waiting. Preview orders are updated in the browser instead. */
export async function markProofReceived(orderRef: string): Promise<void> {
  if (isPreviewRef(orderRef)) return;
  const db = await admin();
  await db.from("orders").update({ status: "payment_submitted", payment_status: "submitted" }).eq("order_number", orderRef).eq("status", "awaiting_payment");
}
