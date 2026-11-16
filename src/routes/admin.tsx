import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AccountGate, StatusPill } from "@/components/site/AccountGate";
import { useAllOrders, useUpdateOrder, type OrderRow } from "@/lib/account-data";
import { useIsAdmin } from "@/lib/auth";
import { notifyOrderStatus } from "@/lib/orders.functions";
import { LaunchChecklist } from "@/components/site/LaunchChecklist";
import { formatNAD } from "@/lib/catalog";
import {
  ORDER_STATUSES,
  PAYMENT_STATUS_LABEL,
  statusLabel,
  statusTone,
  type OrderStatus,
} from "@/lib/order-status";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administration — Namibian Memory Books" },
      { name: "description", content: "Photo-book administration." },
      { property: "og:title", content: "Administration — Namibian Memory Books" },
      { property: "og:description", content: "Photo-book administration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <AccountGate title="Administration">
      <AdminPage />
    </AccountGate>
  ),
});

function AdminPage() {
  const { isAdmin, loading } = useIsAdmin();
  const orders = useAllOrders(isAdmin);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  if (loading)
    return <Loader2 className="container-page my-24 h-6 w-6 animate-spin" aria-label="Loading" />;
  if (!isAdmin) {
    return (
      <section className="container-page py-16">
        <h1 className="text-4xl">Administration</h1>
        <p className="mt-4 text-muted-foreground">This page is for administrators only.</p>
      </section>
    );
  }

  const rows = (orders.data ?? []).filter((o) => filter === "all" || o.status === filter);
  return (
    <section className="container-page py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl">Orders</h1>
        <label className="text-sm">
          Show{" "}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as OrderStatus | "all")}
            className="ml-1 h-9 rounded-md border border-input bg-background px-2"
          >
            <option value="all">All orders</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <LaunchChecklist />
      {orders.isLoading && <Loader2 className="mt-10 h-6 w-6 animate-spin" aria-label="Loading" />}
      {orders.error && <p className="mt-6 text-destructive">Could not load orders.</p>}
      {orders.data && rows.length === 0 && (
        <p className="mt-8 text-muted-foreground">No orders to show.</p>
      )}
      <ul className="mt-8 space-y-4">
        {rows.map((o) => (
          <AdminOrder key={o.id} order={o} />
        ))}
      </ul>
      <p className="mt-10 text-sm text-muted-foreground">
        Print file opens the book at its printed size; choose Save as PDF. Page sizes and bleed follow an assumed specification until the print partner confirms its own.
      </p>
    </section>
  );
}

function AdminOrder({ order: o }: { order: OrderRow }) {
  const update = useUpdateOrder();
  const [saving, setSaving] = useState(false);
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
  const address = [o.address_line1, o.address_line2, o.town, o.region, o.postal_code]
    .filter(Boolean)
    .join(", ");
  return (
    <li className="rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl">
            {o.order_number} · {formatNAD(o.total_cents)}
          </p>
          <p className="text-sm text-muted-foreground">
            {new Date(o.created_at).toLocaleString("en-NA")} · {o.recipient_name} · {o.email} ·{" "}
            {o.phone}
          </p>
        </div>
        <StatusPill tone={statusTone(o.status)}>{statusLabel(o.status)}</StatusPill>
      </div>
      <p className="mt-3 text-sm">
        {o.delivery_method === "courier" ? `Courier to ${address}` : "Collect in Windhoek"}
      </p>
      <ul className="mt-2 text-sm text-muted-foreground">
        {o.order_items.map((it) => (
          <li key={it.id}>
            {it.quantity} × {it.title} ({it.size}, {it.cover_type}, {it.page_count} pages){" "}
            <a href={`/print?order=${it.id}`} target="_blank" rel="noreferrer" className="underline hover:text-primary">Print file</a>
          </li>
        ))}
      </ul>
      {o.customer_notes && <p className="mt-2 text-sm italic">“{o.customer_notes}”</p>}
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <label>
          Order status{" "}
          <select
            disabled={saving}
            value={o.status}
            onChange={(e) => save({ status: e.target.value as OrderStatus })}
            className="ml-1 h-9 rounded-md border border-input bg-background px-2"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Payment{" "}
          <select
            disabled={saving}
            value={o.payment_status}
            onChange={(e) => save({ payment_status: e.target.value })}
            className="ml-1 h-9 rounded-md border border-input bg-background px-2"
          >
            {Object.entries(PAYMENT_STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
    </li>
  );
}
