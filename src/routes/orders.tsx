import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { AccountGate, OrderSteps, PageHeading, StatusPill } from "@/components/site/AccountGate";
import { EmptyState } from "@/components/site/BooksList";
import { CARD, PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";
import { useMyOrders } from "@/lib/account-data";
import { getCover, getSize } from "@/lib/catalog";
import { usePricesShown } from "@/lib/pricing/price-store";
import { moneyLabel } from "@/lib/pricing/price-display";
import { discountRows, parseDiscountNote } from "@/lib/shop/discount-note";
import { finishingRow, parseFinishingNote } from "@/lib/shop/finishing-note";
import { parseTrackingToken, trackingPath } from "@/lib/order-proofs/tracking-note";
import { PAYMENT_STATUS_LABEL, statusLabel, statusTone } from "@/lib/order-status";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "My orders | Goodness Bindery" },
      { name: "description", content: "Your photo-book orders." },
      { property: "og:title", content: "My orders | Goodness Bindery" },
      { property: "og:description", content: "Your photo-book orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <AccountGate title="My orders">
      <OrdersPage />
    </AccountGate>
  ),
});

function OrdersPage() {
  const pricesShown = usePricesShown();
  const orders = useMyOrders();
  return (
    <section className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
      <PageHeading eyebrow="Your account" title="My orders" intro="Follow each book from payment to delivery." />
      {orders.isLoading && (
        <Loader2
          className="mt-10 h-6 w-6 animate-spin text-muted-foreground"
          aria-label="Loading"
        />
      )}
      {orders.error && <p role="alert" className="mt-6 text-destructive">Could not load your orders.</p>}
      {orders.data?.length === 0 && (
        <div className="mt-10">
          <EmptyState
            title="No orders yet"
            body="When you order a book you can follow it here, from payment to delivery."
            action={{ to: "/occasions", label: "Start your book" }}
          />
        </div>
      )}
      <ul className="mt-10 space-y-4">
        {orders.data?.map((o) => (
          <li key={o.id} className={`${CARD} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-2xl">{o.order_number}</p>
                <p className="text-sm text-muted-foreground">
                  Placed{" "}
                  {new Date(o.created_at).toLocaleDateString("en-NA", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              <StatusPill tone={statusTone(o.status)}>{statusLabel(o.status)}</StatusPill>
            </div>
            <div className="mt-4"><OrderSteps status={o.status} /></div>
            <ul className="mt-4 divide-y divide-border text-sm">
              {o.order_items.map((it) => (
                <li key={it.id} className="flex justify-between gap-4 py-2">
                  <span>
                    {it.quantity} × {it.title}
                    <span className="block text-muted-foreground">
                      {getSize(it.size)?.name ?? it.size} ·{" "}
                      {getCover(it.cover_type)?.name ?? it.cover_type} · {it.page_count} pages
                    </span>
                  </span>
                  {pricesShown && <span>{moneyLabel(it.line_total_cents)}</span>}
                </li>
              ))}
            </ul>
            {pricesShown && (() => {
              const rows = discountRows(parseDiscountNote(o.customer_notes));
              const fin = finishingRow(parseFinishingNote(o.customer_notes));
              return rows.length > 0 || fin ? (
                <dl className="mt-2 space-y-1 border-t border-border pt-3 text-sm">
                  {rows.map((r) => (
                    <div key={r.label} className="flex justify-between gap-4">
                      <dt className="min-w-0 break-words text-muted-foreground">{r.label}</dt>
                      <dd className="shrink-0">- {moneyLabel(r.cents)}</dd>
                    </div>
                  ))}
                  {fin && (
                    <div className="flex justify-between gap-4">
                      <dt className="min-w-0 break-words text-muted-foreground">{fin.label}</dt>
                      <dd className="shrink-0">{moneyLabel(fin.cents)}</dd>
                    </div>
                  )}
                </dl>
              ) : null;
            })()}
            {parseFinishingNote(o.customer_notes) && <p className="mt-3 text-sm" data-testid="orders-finishing">Finishing service: yes. We will contact you to confirm.</p>}
            <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">
                {PAYMENT_STATUS_LABEL[o.payment_status] ?? o.payment_status}
              </span>
              {pricesShown && <span className="font-medium">Total {moneyLabel(o.total_cents)}</span>}
            </div>
            {(() => {
              const token = parseTrackingToken(o.customer_notes);
              if (!token) return null;
              const needsProof = o.status === "awaiting_payment" || o.status === "payment_submitted";
              return (
                <a href={trackingPath(o.order_number, token)} className="mt-3 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                  {needsProof ? "Track this order and send proof of payment" : "Track this order"}
                </a>
              );
            })()}
          </li>
        ))}
      </ul>
    </section>
  );
}
