// TEMPORARY DEV-ONLY SIGN-IN BYPASS. Remove before launch (see docs/photobubble-gap-list.md).
//
// Turned on only when BOTH are true:
//   1. the app runs in Vite dev mode, or was built with `vite build --mode demo` for a local client
//      demo (a normal production build uses mode "production", so this is always false there), and
//   2. a git-ignored env file (`.env.local` or `.env.demo.local`, never committed) sets VITE_DISABLE_AUTH=true.
//
// While on, the app acts as if a local "preview" visitor is signed in, and the cart is kept in
// this browser's localStorage. Nothing is written to Supabase; auth code and policies are untouched.
import type { User } from "@supabase/supabase-js";
import { buildDiscountNote, type OrderDiscounts } from "@/lib/shop/discount-note";
import { buildFinishingNote } from "@/lib/shop/finishing-note";
import { buildTrackingNote, newTrackingToken } from "@/lib/order-proofs/tracking-note";
import type { LinenConfig } from "@/lib/book/linen";

export const AUTH_BYPASS: boolean =
  (import.meta.env.DEV || import.meta.env.MODE === "demo") && import.meta.env["VITE_DISABLE_AUTH"] === "true";

export const PREVIEW_USER = {
  id: "00000000-0000-0000-0000-000000000000",
  email: "preview@localhost",
  aud: "authenticated",
  app_metadata: {},
  user_metadata: { name: "Preview" },
  created_at: new Date(0).toISOString(),
} as unknown as User;

const CART_KEY = "nmb-preview-cart";

export type PreviewCartItem = {
  id: string;
  quantity: number;
  project_id: string;
  projects: {
    id: string; title: string; occasion: string | null; template_id: string | null; size: string;
    cover_type: string; page_count: number; status: string; design: unknown; updated_at: string;
  };
};

export function readPreviewCart(): PreviewCartItem[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as PreviewCartItem[];
  } catch {
    return [];
  }
}

function writePreviewCart(items: PreviewCartItem[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* storage full or blocked: preview cart simply doesn't persist */
  }
}

export function addPreviewCartItem(p: { title: string; size: string; cover: string; pages: number; quantity?: number; finish?: string; linen?: LinenConfig; finishingService?: boolean; templateId?: string | null; occasion?: string | null }) {
  const id = crypto.randomUUID();
  const designPatch = {
    ...(p.finish && p.cover !== "linen" ? { finish: p.finish } : {}),
    ...(p.linen && p.cover === "linen" ? { linen: p.linen } : {}),
    ...(p.finishingService ? { finishingService: true } : {}),
  };
  writePreviewCart([
    ...readPreviewCart(),
    {
      id, quantity: p.quantity ?? 1, project_id: id,
      // The design itself stays in the browser draft; photos are never uploaded in preview mode.
      projects: { id, title: p.title || "Untitled book", occasion: p.occasion ?? null, template_id: p.templateId ?? null, size: p.size, cover_type: p.cover, page_count: p.pages, status: "draft", design: Object.keys(designPatch).length > 0 ? designPatch : null, updated_at: new Date().toISOString() },
    },
  ]);
}

/** Puts a row that was set aside ("save for later") back in the preview cart. */
export function restorePreviewCartItem(item: PreviewCartItem) {
  const cart = readPreviewCart();
  if (cart.some((i) => i.id === item.id)) return;
  writePreviewCart([...cart, item]);
}

export function setPreviewQuantity(id: string, quantity: number) {
  writePreviewCart(readPreviewCart().map((i) => (i.id === id ? { ...i, quantity } : i)));
}

export function removePreviewItem(id: string) {
  writePreviewCart(readPreviewCart().filter((i) => i.id !== id));
}

// ---- Preview-mode orders (same shape as the orders query), kept in this browser only ----
const ORDERS_KEY = "nmb-preview-orders";

export function readPreviewOrders(): unknown[] {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]") as unknown[];
  } catch {
    return [];
  }
}

export function placePreviewOrder(o: {
  deliveryMethod: string; recipientName: string; phone: string; subtotalCents: number; deliveryCents: number; totalCents: number;
  /** Recorded as the same notes line the server writes, so the orders list reads preview and real orders alike. Nothing is redeemed. */
  discounts?: OrderDiscounts;
  /** Courier address, kept so the admin order shows where it goes. */
  address?: { line1: string; line2: string; town: string; region: string; postalCode: string };
  /** Books that asked for the finishing service, with the fee (null while the shop has no price). Recorded as the same notes line the server writes. */
  finishing?: { books: number; cents: number | null };
  lines: { title: string; size: string; cover: string; pages: number; quantity: number; lineTotalCents: number }[];
}) {
  const id = crypto.randomUUID();
  const orderNumber = `PREVIEW-${String(Date.now()).slice(-6)}`;
  const trackingToken = newTrackingToken();
  const order = {
    id, order_number: orderNumber, status: "awaiting_payment", payment_status: "pending", payment_method: "eft",
    total_cents: o.totalCents, subtotal_cents: o.subtotalCents, delivery_cents: o.deliveryCents, delivery_method: o.deliveryMethod,
    recipient_name: o.recipientName, email: PREVIEW_USER.email ?? "", phone: o.phone, address_line1: o.address?.line1 ?? null, address_line2: o.address?.line2 || null, town: o.address?.town ?? null, region: o.address?.region ?? null, postal_code: o.address?.postalCode || null, created_at: new Date().toISOString(),
    customer_notes: [o.discounts ? buildDiscountNote(o.discounts) : "", o.finishing ? buildFinishingNote(o.finishing) : "", buildTrackingNote(trackingToken)].filter(Boolean).join("\n") || null,
    order_items: o.lines.map((l) => ({ id: crypto.randomUUID(), title: l.title, size: l.size, cover_type: l.cover, page_count: l.pages, quantity: l.quantity, line_total_cents: l.lineTotalCents })),
  };
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...readPreviewOrders()]));
    localStorage.removeItem(CART_KEY);
  } catch {
    /* storage blocked */
  }
  return { orderId: id, orderNumber, trackingToken };
}
