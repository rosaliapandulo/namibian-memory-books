import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { useUpdateOrder, type OrderRow } from "@/lib/account-data";
import { notifyOrderStatus } from "@/lib/orders.functions";
import { formatNAD } from "@/lib/catalog";
import { ORDER_STATUSES, PAYMENT_STATUS_LABEL, statusLabel, statusTone, type OrderStatus } from "@/lib/order-status";
import { Pill, fieldCls, orderTone, primaryBtn, textBtn } from "./admin-ui";
import { ProofsList } from "./ProofsList";
import { stripTrackingNote } from "@/lib/order-proofs/tracking-note";
import { stripDiscountNote } from "@/lib/shop/discount-note";
import { finishingRow, parseFinishingNote, stripFinishingNote } from "@/lib/shop/finishing-note";

/** The usual next step for an order, so the common action is one button. */
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  awaiting_payment: "payment_submitted",
  payment_submitted: "paid",
  paid: "in_production",
  in_production: "shipped",
  shipped: "delivered",
};

const money = (c: number | null | undefined) => (c ? formatNAD(c) : "No prices set");

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border py-4">
      <h3 className="font-display text-lg font-medium">{title}</h3>
      <div className="mt-2 text-sm">{children}</div>
    </section>
  );
}

export function OrderDrawer({ order: o, onClose }: { order: OrderRow; onClose: () => void }) {
  const update = useUpdateOrder();
  const [saving, setSaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
    if (e.key !== "Tab" || !ref.current) return;
    const f = [...ref.current.querySelectorAll<HTMLElement>("button:not([disabled]), select:not([disabled]), a[href], input:not([disabled])")];
    if (f.length === 0) return;
    const first = f[0]!, last = f[f.length - 1]!;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const save = async (patch: Parameters<typeof update>[1]) => {
    setSaving(true);
    try {
      await update(o.id, patch);
      toast.success(`${o.order_number} updated`);
      if (patch.status) {
        // Tell the customer, when email is set up; the admin sees what happened either way.
        const result = await notifyOrderStatus({ data: { orderId: o.id, status: patch.status } }).catch(() => ({ sent: false as const, reason: "The email could not be sent." }));
        if (result.sent) toast.success(`Email sent to ${o.email}`);
        else if (result.reason !== "This status has no email.") toast.info(`No email sent: ${result.reason}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const address = [o.address_line1, o.address_line2, o.town, o.region, o.postal_code].filter(Boolean).join(", ");
  const next = NEXT_STATUS[o.status as OrderStatus];
  const customerWords = stripFinishingNote(stripDiscountNote(stripTrackingNote(o.customer_notes)));
  const finishing = parseFinishingNote(o.customer_notes);
  const finishingFee = finishingRow(finishing);

  return (
    <div className="fixed inset-0 z-50" onKeyDown={onKey}>
      <div className="absolute inset-0 bg-foreground/30" onClick={onClose} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={`Order ${o.order_number}`} className="absolute inset-y-0 right-0 flex w-full max-w-[34rem] flex-col border-l border-border bg-card">
        <div className="flex items-start justify-between gap-4 px-6 py-5">
          <div>
            <p className="font-display text-2xl font-medium">{o.order_number}</p>
            <p className="mt-1 text-sm text-muted-foreground">Placed {new Date(o.created_at).toLocaleString("en-NA")}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Pill tone={orderTone(statusTone(o.status))}>{statusLabel(o.status)}</Pill>
              {finishing && <Pill tone="info">Finishing requested</Pill>}
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close order" className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-border hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"><X className="h-5 w-5" aria-hidden /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <Section title="Customer">
            <p className="font-medium">{o.recipient_name}</p>
            <p className="text-muted-foreground">{o.email} · {o.phone}</p>
          </Section>
          <Section title="Delivery">
            <p>{o.delivery_method === "courier" ? `Courier to ${address}` : "Collect in Windhoek"}</p>
          </Section>
          {finishing && (
            <Section title="Finishing service">
              <p data-testid="drawer-finishing">The customer asked us to finish {finishing.books === 1 ? "their book" : finishing.books ? `${finishing.books} books` : "their book"}: check the layout, fix spacing and photo placement, tidy the text. Contact them to confirm before you start.{finishingFee ? ` Fee charged: ${formatNAD(finishingFee.cents)}.` : " No fee was set when they ordered, so send them a quote."}</p>
            </Section>
          )}
          <Section title="Items">
            <ul className="space-y-3">
              {o.order_items.map((it) => (
                <li key={it.id} className="flex items-start justify-between gap-3">
                  <span>
                    <span className="block font-medium">{it.quantity} × {it.title}</span>
                    <span className="block text-muted-foreground">{it.size}, {it.cover_type}, {it.page_count} pages</span>
                    <a href={`/print?order=${it.id}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ring)]">Print file for {it.title}</a>
                  </span>
                  <span className="tabular-nums">{money(it.line_total_cents)}</span>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Totals">
            <dl className="space-y-1 tabular-nums">
              <div className="flex justify-between"><dt className="text-muted-foreground">Books</dt><dd>{money(o.subtotal_cents)}</dd></div>
              {finishingFee && <div className="flex justify-between"><dt className="text-muted-foreground">{finishingFee.label}</dt><dd>{formatNAD(finishingFee.cents)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{o.delivery_cents ? formatNAD(o.delivery_cents) : o.total_cents ? "Free" : "No prices set"}</dd></div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-medium"><dt>Total</dt><dd>{money(o.total_cents)}</dd></div>
            </dl>
          </Section>
          <Section title="Proof of payment"><ProofsList orderRef={o.order_number} /></Section>
          {(customerWords || o.admin_notes) && (
            <Section title="Notes">
              {customerWords && <p className="italic">From the customer: “{customerWords}”</p>}
              {o.admin_notes && <p className="mt-1">Yours: {o.admin_notes}</p>}
            </Section>
          )}
          <Section title="Status history">
            <p className="text-muted-foreground">Earlier steps are not recorded yet. It is now {statusLabel(o.status).toLowerCase()}.</p>
          </Section>
          <Section title="Update this order">
            <div className="space-y-3">
              {next && (
                <button type="button" disabled={saving} className={`${primaryBtn} w-full disabled:opacity-50`} onClick={() => void save({ status: next })}>Move to “{statusLabel(next)}”</button>
              )}
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Order status</span>
                <select disabled={saving} value={o.status} onChange={(e) => void save({ status: e.target.value as OrderStatus })} className={`${fieldCls} w-full`}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-muted-foreground">Payment</span>
                <select disabled={saving} value={o.payment_status} onChange={(e) => void save({ payment_status: e.target.value })} className={`${fieldCls} w-full`}>
                  {Object.entries(PAYMENT_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <p className="text-xs text-muted-foreground">Changing the status emails the customer when email is set up.</p>
            </div>
          </Section>
        </div>
        <div className="border-t border-border px-6 py-3 text-right"><button type="button" onClick={onClose} className={textBtn}>Close</button></div>
      </div>
    </div>
  );
}
