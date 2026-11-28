import { ArrowRight } from "lucide-react";
import type { OrderRow } from "@/lib/account-data";
import { ORDER_DEADLINES } from "@/lib/business";
import { launchChecklist } from "@/lib/launch-readiness";
import { usePricesShown } from "@/lib/pricing/price-store";
import { useNewSuggestionCount } from "@/lib/suggestions/admin-client";
import { summariseOrders, type StatusFilter } from "@/lib/admin/orders-view";
import { EmptyState, PanelHeader, focusRing } from "./admin-ui";

interface Props {
  orders: OrderRow[] | undefined;
  loading: boolean;
  failed: boolean;
  onGo: (section: "orders" | "prices" | "launch" | "suggestions", status?: StatusFilter) => void;
}

interface Todo { id: string; text: string; action: string; go: () => void }

function Stat({ label, value, note, onClick }: { label: string; value: string; note?: string; onClick?: () => void }) {
  const body = (
    <>
      <span className="block text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
      <span className="mt-2 block font-display text-4xl font-medium leading-none [font-variant-numeric:lining-nums_tabular-nums]">{value}</span>
      {note && <span className="mt-2 block text-xs text-muted-foreground">{note}</span>}
    </>
  );
  const cls = "block min-h-[7.5rem] rounded-[4px] border border-border bg-card p-4 text-left";
  return onClick ? <button type="button" onClick={onClick} className={`${cls} w-full hover:bg-muted/50 ${focusRing}`}>{body}</button> : <div className={cls}>{body}</div>;
}

export default function OverviewPanel({ orders, loading, failed, onGo }: Props) {
  const shown = usePricesShown();
  const newSuggestions = useNewSuggestionCount();
  const items = launchChecklist();
  const done = items.filter((i) => i.done).length;
  const s = summariseOrders(orders ?? []);
  const paid = (orders ?? []).filter((o) => o.status === "paid").length;
  const have = !loading && !failed && orders !== undefined;
  const n = (v: number) => (have ? String(v) : "–");
  const plural = (v: number, one: string, many: string) => `${v} ${v === 1 ? one : many}`;

  const todo: Todo[] = [];
  if (have && s.proofReceived > 0) todo.push({ id: "proof", text: `${plural(s.proofReceived, "order has", "orders have")} proof of payment waiting to be checked.`, action: "Check payments", go: () => onGo("orders", "payment_submitted") });
  if (have && paid > 0) todo.push({ id: "paid", text: `${plural(paid, "paid order is", "paid orders are")} ready to go to print.`, action: "Open paid orders", go: () => onGo("orders", "paid") });
  if (!shown) todo.push({ id: "prices", text: "No prices are set, so the shop shows no prices to customers.", action: "Set prices", go: () => onGo("prices") });
  if (ORDER_DEADLINES.length === 0) todo.push({ id: "deadlines", text: "Last-order dates for busy seasons are empty.", action: "See the launch list", go: () => onGo("launch") });

  return (
    <section className="space-y-8" aria-labelledby="overview-heading">
      <PanelHeader id="overview-heading" title="Overview" intro="Where things stand today, and what needs you." />

      <div className="grid grid-cols-3 gap-4 max-[1100px]:grid-cols-2">
        <Stat label="Awaiting payment" value={n(s.awaitingPayment)} note={have ? "Waiting for the customer" : "Orders not loaded"} onClick={() => onGo("orders", "awaiting_payment")} />
        <Stat label="Proof received" value={n(s.proofReceived)} note={have ? "Ready for you to check" : "Orders not loaded"} onClick={() => onGo("orders", "payment_submitted")} />
        <Stat label="In print" value={n(s.inPrint)} note={have ? "At the print partner" : "Orders not loaded"} onClick={() => onGo("orders", "in_production")} />
        <Stat label="On their way" value={n(s.onItsWay)} note={have ? "Shipped, not yet delivered" : "Orders not loaded"} onClick={() => onGo("orders", "shipped")} />
        <Stat label="New suggestions" value={newSuggestions === null ? "–" : String(newSuggestions)} note="Customers say what is missing" onClick={() => onGo("suggestions")} />
        <Stat label="Prices set" value={shown ? "Yes" : "No"} note={shown ? "Customers see prices" : "Customers see no prices"} onClick={() => onGo("prices")} />
        <div className="min-h-[7.5rem] rounded-[4px] border border-border bg-card p-4">
          <span className="block text-xs font-medium uppercase tracking-wide text-muted-foreground">Launch checklist</span>
          <span className="mt-2 block font-display text-4xl font-medium leading-none [font-variant-numeric:lining-nums_tabular-nums]">{done} of {items.length}</span>
          <div role="progressbar" aria-label="Launch checklist progress" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done} className="mt-3 h-2 overflow-hidden rounded-[2px] bg-muted">
            <div className="h-full bg-primary" style={{ width: `${(done / items.length) * 100}%` }} />
          </div>
          <span className="mt-2 block text-xs text-muted-foreground">{done} done</span>
        </div>
      </div>

      {failed && <p className="rounded-[4px] border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">Order numbers could not be loaded, so they show as a dash. In preview mode there are no orders to load.</p>}

      <div className="rounded-[4px] border border-border bg-card p-6 max-[820px]:p-4">
        <h3 className="font-display text-2xl font-medium">What needs you today</h3>
        {todo.length === 0 ? (
          <div className="mt-4"><EmptyState title="Nothing needs you right now">New orders and open tasks will show up here.</EmptyState></div>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {todo.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span className="max-w-xl">{t.text}</span>
                <button type="button" onClick={t.go} className={`inline-flex min-h-11 items-center gap-2 rounded-[4px] border border-foreground/55 px-4 font-medium hover:bg-muted ${focusRing}`}>{t.action}<ArrowRight className="h-4 w-4" aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
