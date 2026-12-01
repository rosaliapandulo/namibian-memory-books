import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { moneyLabel } from "@/lib/pricing/price-display";
import { discountRows, type OrderDiscounts } from "@/lib/shop/discount-note";
import { trackingPath } from "@/lib/order-proofs/tracking-note";
import { finishingRow, type OrderFinishing } from "@/lib/shop/finishing-note";

export interface PlacedOrder {
  orderNumber: string;
  /** What the shop stored. Null when the amounts could not be read back or no prices are set (a quote). */
  amounts: { subtotalCents: number; deliveryCents: number; totalCents: number; discounts: OrderDiscounts | null } | null;
  /** No prices are set, so the shop will reply with a quote. */
  quote: boolean;
  preview: boolean;
  /** The customer asked for the finishing service (cents null while it is only a quote request). */
  finishing?: OrderFinishing | null | undefined;
  /** The secret in the order notes; with the order number it makes the link to the tracking page. */
  trackingToken?: string | null | undefined;
}

/** Shown after an order is placed: what was taken off and what is still to pay by bank transfer (EFT). */
export function OrderPlaced({ order }: { order: PlacedOrder }) {
  const a = order.amounts;
  const rows = a ? discountRows(a.discounts) : [];
  const fin = finishingRow(order.finishing ?? null);
  return (
    <section className="container-page py-12 md:py-16" aria-labelledby="placed-heading">
      <div className="max-w-xl">
        <p className="eyebrow text-xs! text-primary-deep">Order placed</p>
        <h1 id="placed-heading" className="mt-4 text-[clamp(2.5rem,6vw,4rem)] font-medium leading-[1.05]">Order {order.orderNumber} placed</h1>
        <p data-order-status className="mt-4 border-l-2 border-foreground pl-4 font-medium">
          {order.preview ? "This is a preview order. It exists only in this browser." : order.amounts && order.amounts.totalCents > 0 ? "Your order is placed. It is waiting for your payment." : order.quote ? "Your order is placed. We will reply with a quote." : "Your order is placed."}
        </p>
        {a ? (
          <>
            <dl className="mt-8 space-y-2 rounded-[4px] border border-border bg-card p-6 text-sm">
              <Row label="Books" value={moneyLabel(a.subtotalCents)} />
              {rows.map((r) => <Row key={r.label} label={r.label} value={`- ${moneyLabel(r.cents)}`} />)}
              {fin && <Row label={fin.label} value={moneyLabel(fin.cents)} />}
              <Row label="Delivery" value={a.deliveryCents ? moneyLabel(a.deliveryCents) : "Free"} />
              <div className="border-t border-border pt-3">
                <Row label={a.totalCents > 0 ? "Still to pay by EFT" : "Still to pay"} value={moneyLabel(a.totalCents)} strong />
              </div>
            </dl>
            <p className="mt-4 text-muted-foreground">
              {a.totalCents > 0
                ? "Our bank details are on your tracking page or in your email. Your book goes to print once your payment is confirmed."
                : "Your gift card covers the whole order. Nothing more to pay."}
            </p>
          </>
        ) : (
          <p className="mt-4 text-muted-foreground">
            {order.quote ? "We will reply with a quote. You can follow your order in My orders." : "Your order is in. The amounts are in My orders."}
          </p>
        )}
        {a && a.totalCents > 0 && (
          <ol data-next-steps aria-label="What happens next" className="mt-6 space-y-3 border-t border-border pt-5 text-[15px] leading-[1.5]">
            <li><span className="tabular-nums text-muted-foreground">01 </span>Pay the amount above by bank transfer.</li>
            <li><span className="tabular-nums text-muted-foreground">02 </span>Send proof of payment from your tracking page.</li>
            <li><span className="tabular-nums text-muted-foreground">03 </span>Your book goes to print once we confirm your payment.</li>
          </ol>
        )}
        {order.finishing && (
          <p className="mt-4 text-sm" data-testid="placed-finishing">You asked us to finish your book for you. We will contact you to confirm what we will do before we start{order.finishing.cents === null ? ", and to send you the price" : ""}.</p>
        )}
        {order.preview && (
          <p className="mt-4 text-sm text-muted-foreground">Preview mode: this order is saved in this browser only. Nothing was charged, and no gift card or coupon was used up.</p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {order.trackingToken && <Button asChild size="lg"><a href={trackingPath(order.orderNumber, order.trackingToken)}>Track this order and send proof of payment</a></Button>}
          <Button asChild size="lg" variant={order.trackingToken ? "outline" : "default"}><Link to="/orders">See my orders</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/occasions">Start another book</Link></Button>
        </div>
      </div>
    </section>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "font-display text-xl" : ""}`}>
      <dt className="min-w-0 break-words">{label}</dt>
      <dd className="shrink-0">{value}</dd>
    </div>
  );
}
