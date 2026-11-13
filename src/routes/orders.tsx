import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountGate, StatusPill } from "@/components/site/AccountGate";
import { useMyOrders } from "@/lib/account-data";
import { getCover, getSize, priceLabel } from "@/lib/catalog";
import { PAYMENT_STATUS_LABEL, statusLabel, statusTone } from "@/lib/order-status";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "My orders — Namibian Memory Books" },
      { name: "description", content: "Your photo-book orders." },
      { property: "og:title", content: "My orders — Namibian Memory Books" },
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
  const orders = useMyOrders();
  return (
    <section className="container-page py-12 md:py-16">
      <h1 className="text-4xl md:text-5xl">My orders</h1>
      {orders.isLoading && (
        <Loader2
          className="mt-10 h-6 w-6 animate-spin text-muted-foreground"
          aria-label="Loading"
        />
      )}
      {orders.error && <p className="mt-6 text-destructive">Could not load your orders.</p>}
      {orders.data?.length === 0 && (
        <div className="mt-6">
          <p className="text-muted-foreground">You haven't placed an order yet.</p>
          <Button asChild className="mt-6">
            <Link to="/occasions">Start your book</Link>
          </Button>
        </div>
      )}
      <ul className="mt-10 space-y-5">
        {orders.data?.map((o) => (
          <li key={o.id} className="rounded-lg border border-border bg-card p-6">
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
                  <span>{priceLabel(it.line_total_cents)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">
                {PAYMENT_STATUS_LABEL[o.payment_status] ?? o.payment_status}
              </span>
              <span className="font-medium">Total {priceLabel(o.total_cents)}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
