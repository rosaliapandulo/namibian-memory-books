import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PRICES_CONFIRMED, orderTotals, DELIVERY_OPTIONS, NAMIBIA_REGIONS, printedPagesFor } from "@/lib/catalog";
import { isBookKind, kindForPages, resolveKind } from "@/lib/book/trims";
import { logServerError } from "@/lib/server-log";
import { isAvailablePaymentMethod } from "@/lib/payments/methods";
import { discountRows, parseDiscountNote } from "@/lib/shop/discount-note";
import { buildFinishingNote, countFinishingBooks, parseFinishingNote } from "@/lib/shop/finishing-note";
import type { OrderEmailKind } from "@/lib/notifications/templates";
import { buildTrackingNote, newTrackingToken, parseTrackingToken, trackingUrl } from "@/lib/order-proofs/tracking-note";

/** The kind of book a saved project is, read from its design (a children's book has 12 to 32 pages). */
const kindOfProject = (p: { size: string; page_count: number; design: unknown }) => {
  const d = p.design as { sizeId?: string; kind?: unknown } | null;
  return isBookKind(d?.kind) ? resolveKind(d?.sizeId ?? p.size, d?.kind) : kindForPages(d?.sizeId ?? p.size, p.page_count);
};

const placeOrderInput = z
  .object({
    deliveryMethod: z.enum(DELIVERY_OPTIONS.map((d) => d.id) as [string, ...string[]]),
    paymentMethod: z.string(),
    recipientName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(7).max(30),
    addressLine1: z.string().trim().max(200).optional().default(""),
    addressLine2: z.string().trim().max(200).optional().default(""),
    town: z.string().trim().max(100).optional().default(""),
    region: z.string().trim().max(60).optional().default(""),
    postalCode: z.string().trim().max(20).optional().default(""),
    notes: z.string().trim().max(1000).optional().default(""),
    coupon: z.string().trim().max(40).optional().default(""),
    giftCardCode: z.string().trim().max(40).optional().default(""),
  })
  .superRefine((v, ctx) => {
    if (v.deliveryMethod === "courier") {
      if (v.addressLine1.length < 3)
        ctx.addIssue({ code: "custom", path: ["addressLine1"], message: "Street address is required" });
      if (v.town.length < 2) ctx.addIssue({ code: "custom", path: ["town"], message: "Town is required" });
      if (!(NAMIBIA_REGIONS as readonly string[]).includes(v.region))
        ctx.addIssue({ code: "custom", path: ["region"], message: "Choose a region from the list" });
    }
  });

export const placeOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => placeOrderInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId, claims } = context;
    if (!isAvailablePaymentMethod(data.paymentMethod)) {
      throw new Error("That payment method isn't available yet.");
    }

    // Read the cart as the signed-in user (RLS limits this to their own rows).
    const { data: cart, error: cartError } = await supabase
      .from("cart_items")
      .select("id, quantity, project_id, projects(*)")
      .eq("user_id", userId);
    if (cartError) throw new Error(cartError.message);
    if (!cart || cart.length === 0) throw new Error("Your cart is empty.");

    const projects = cart.map((c) => {
      const p = c.projects;
      if (!p || p.user_id !== userId) throw new Error("A book in your cart is no longer available.");
      if (p.status !== "draft") throw new Error(`"${p.title}" has already been ordered.`);
      // page_count is editable by its owner, so never price below what the design actually needs.
      const designed = (p.design as { pages?: unknown[] } | null)?.pages?.length ?? 0;
      const needed = printedPagesFor(designed, kindOfProject(p));
      if (needed === null) throw new Error(`"${p.title}" has more pages than we can print.`);
      if (p.page_count < needed) throw new Error(`"${p.title}" needs ${needed} printed pages. Open it and add it to your cart again.`);
      return { cartId: c.id, quantity: c.quantity, project: p };
    });

    const totals = orderTotals(
      projects.map(({ project, quantity }) => ({
        size: project.size,
        cover: project.cover_type,
        pages: project.page_count,
        quantity,
        kind: kindOfProject(project),
      })),
      data.deliveryMethod,
    );

    // When the admin has set prices, the total comes from the shared server price document and the coupon and
    // gift card are checked again here. With no prices set this stays null and the totals above (zero) are kept.
    const { getShopStore } = await import("@/lib/shop/runtime.server");
    const { priceOrder, redeemOrderDiscounts, OrderPricingError } = await import("@/lib/shop/order-pricing.server");
    const shop = getShopStore();
    // Books that asked for the finishing service (saved with the book by the order dialog). The fee is never taken from the browser.
    const finishingBooks = countFinishingBooks(projects.map(({ project }) => project.design));
    let priced: Awaited<ReturnType<typeof priceOrder>> = null;
    try {
      priced = await priceOrder(
        shop,
        projects.map(({ project, quantity }) => ({ size: project.size, cover: project.cover_type, pages: project.page_count, quantity, kind: kindOfProject(project) })),
        data.deliveryMethod,
        { coupon: data.coupon, giftCardCode: data.giftCardCode, finishingBooks },
      );
    } catch (error) {
      if (error instanceof OrderPricingError) throw new Error(error.message);
      throw error;
    }
    // The tracking token is the secret behind the public /track link (src/lib/order-proofs/tracking-note.ts).
    // With no prices set the request is still recorded, as a plain "yes", so the shop can send a quote.
    const finishingNote = priced ? priced.finishingNote : buildFinishingNote({ books: finishingBooks, cents: null });
    const orderNotes = [data.notes, priced?.note, finishingNote, buildTrackingNote(newTrackingToken())].filter(Boolean).join("\n");

    const projectIds = projects.map((p) => p.project.id);
    const { data: images, error: imgError } = await supabase
      .from("project_images")
      .select("id, project_id, storage_path, preview_path, file_name, width, height")
      .in("project_id", projectIds);
    if (imgError) throw new Error(imgError.message);

    const email = typeof claims.email === "string" ? claims.email : "";
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        user_id: userId,
        payment_method: data.paymentMethod,
        subtotal_cents: priced ? priced.pricing.subtotalCents : totals.subtotalCents,
        delivery_cents: priced ? priced.pricing.deliveryCents : totals.deliveryCents,
        total_cents: priced ? priced.pricing.totalCents : totals.totalCents,
        delivery_method: data.deliveryMethod,
        recipient_name: data.recipientName,
        email,
        phone: data.phone,
        address_line1: data.addressLine1 || null,
        address_line2: data.addressLine2 || null,
        town: data.town || null,
        region: data.region || null,
        postal_code: data.postalCode || null,
        customer_notes: orderNotes || null,
      })
      .select("id, order_number")
      .single();
    if (orderError || !order) throw new Error(orderError?.message ?? "Could not create order");

    const items = projects.map(({ project, quantity }, i) => ({
      order_id: order.id,
      project_id: project.id,
      title: project.title,
      occasion: project.occasion,
      template_id: project.template_id,
      size: project.size,
      cover_type: project.cover_type,
      page_count: project.page_count,
      quantity,
      unit_price_cents: priced ? (priced.unitCents[i] ?? 0) : (totals.items[i]?.unitPriceCents ?? (() => { throw new Error("Missing book price."); })()),
      line_total_cents: priced ? (priced.unitCents[i] ?? 0) * quantity : (totals.items[i]?.lineTotalCents ?? (() => { throw new Error("Missing book total."); })()),
      design_snapshot: project.design,
      images: (images ?? []).filter((img) => img.project_id === project.id),
    }));
    const { error: itemsError } = await supabaseAdmin.from("order_items").insert(items);
    if (itemsError) {
      await supabaseAdmin.from("orders").delete().eq("id", order.id);
      throw new Error(itemsError.message);
    }

    // Lock the ordered designs so the printed version matches what was paid for. These steps are not
    // one database transaction (that needs an RPC from Lovable), so on failure undo the order and items
    // and restore the projects, leaving the cart intact for a clean retry instead of a double order.
    const rollback = async () => {
      await supabaseAdmin.from("order_items").delete().eq("order_id", order.id);
      await supabaseAdmin.from("orders").delete().eq("id", order.id);
      await supabaseAdmin.from("projects").update({ status: "draft" }).in("id", projectIds);
    };
    const { error: lockError } = await supabaseAdmin.from("projects").update({ status: "ordered" }).in("id", projectIds);
    if (lockError) { await rollback(); throw new Error(`Could not place the order: ${lockError.message}`); }
    const { error: cartClearError } = await supabaseAdmin.from("cart_items").delete().eq("user_id", userId);
    if (cartClearError) { await rollback(); throw new Error(`Could not place the order: ${cartClearError.message}`); }

    // Count the coupon use and take the gift card amount (atomic on the server); if either ran out meanwhile, undo the order.
    if (priced) {
      try { await redeemOrderDiscounts(shop, priced, order.id); }
      catch (error) { await rollback(); throw new Error(error instanceof OrderPricingError ? error.message : "Could not apply the discount. Please try again."); }
    }

    // Remember delivery details for next time.
    await supabase
      .from("profiles")
      .update({ full_name: data.recipientName, phone: data.phone })
      .eq("id", userId);

    // Confirmation email; never blocks or fails the order.
    await emailOrder("order_placed", order.id);

    return { orderId: order.id, orderNumber: order.order_number };
  });

export const submitPaymentProof = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        orderId: z.string().uuid(),
        proofPath: z.string().min(5).max(400),
        reference: z.string().trim().max(120).optional().default(""),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: order, error } = await supabase
      .from("orders")
      .select("id, user_id, status, payment_status")
      .eq("id", data.orderId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!order || order.user_id !== userId) throw new Error("Order not found");
    if (!data.proofPath.startsWith(`${userId}/${order.id}/`)) throw new Error("Invalid file");
    if (order.payment_status === "verified") throw new Error("This order is already paid.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: updError } = await supabaseAdmin
      .from("orders")
      .update({
        payment_proof_path: data.proofPath,
        payment_reference: data.reference || null,
        payment_status: "submitted",
        status: order.status === "awaiting_payment" ? "payment_submitted" : order.status,
      })
      .eq("id", order.id);
    if (updError) throw new Error(updError.message);
    await emailOrder("payment_proof_received", order.id);
    return { ok: true };
  });

/** Administrators only: emails the customer about a new order status (when email is set up). */
export const notifyOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ orderId: z.string().uuid(), status: z.string().max(40) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || !isAdmin) throw new Error("Only administrators can do this.");
    const { STATUS_EMAIL } = await import("@/lib/notifications/templates");
    const kind = STATUS_EMAIL[data.status];
    if (!kind) return { sent: false as const, reason: "This status has no email." };
    return emailOrder(kind, data.orderId);
  });

/** Emails the customer about an order. Always resolves: a missing or failing email service never breaks the order flow. */
async function emailOrder(kind: OrderEmailKind, orderId: string): Promise<{ sent: true } | { sent: false; reason: string }> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("orders")
      .select("order_number, email, recipient_name, total_cents, delivery_method, customer_notes, order_items(title, size, cover_type, page_count, quantity)")
      .eq("id", orderId)
      .maybeSingle();
    if (!order) return { sent: false, reason: "Order not found." };
    const [{ renderOrderEmail }, { sendEmail }, { CONTACT }] = await Promise.all([
      import("@/lib/notifications/templates"),
      import("@/lib/notifications/mailer.server"),
      import("@/lib/business"),
    ]);
    const site = process.env["SITE_URL"]?.replace(/\/$/, "");
    const email = renderOrderEmail(kind, {
      orderNumber: order.order_number,
      recipientName: order.recipient_name,
      totalCents: PRICES_CONFIRMED ? order.total_cents : null,
      discounts: discountRows(parseDiscountNote(order.customer_notes)),
      finishing: parseFinishingNote(order.customer_notes),
      deliveryMethod: order.delivery_method,
      items: order.order_items.map((i) => ({ title: i.title, size: i.size, cover: i.cover_type, pages: i.page_count, quantity: i.quantity })),
      ordersUrl: site ? `${site}/orders` : undefined,
      trackingUrl: trackingUrl(site, order.order_number, parseTrackingToken(order.customer_notes)),
      contactLine: CONTACT.configured ? ["Contact us:", CONTACT.email, CONTACT.phone, CONTACT.whatsapp && `WhatsApp ${CONTACT.whatsapp}`].filter(Boolean).join(" ") : undefined,
    });
    return await sendEmail(order.email, email, process.env, { context: `order ${order.order_number}` });
  } catch (error) {
    logServerError("email", new Error(`Email could not be prepared for order ${orderId}: ${error instanceof Error ? error.message : String(error)}`));
    return { sent: false, reason: "The email could not be prepared." };
  }
}
