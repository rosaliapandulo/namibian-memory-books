import { ArrowRight, ClipboardList, CreditCard, ListChecks, PackageCheck, Printer, Tag, Truck, type LucideIcon } from "lucide-react";
import type { OrderRow } from "@/lib/account-data";
import { ORDER_DEADLINES } from "@/lib/business";
import { launchChecklist } from "@/lib/launch-readiness";
import { usePricesShown } from "@/lib/pricing/price-store";
import { useNewSuggestionCount } from "@/lib/suggestions/admin-client";
import { summariseOrders, type StatusFilter } from "@/lib/admin/orders-view";
import { EmptyState, focusRing } from "./admin-ui";

interface Props {
  orders: OrderRow[] | undefined;
  loading: boolean;
  failed: boolean;
  onGo: (section: "orders" | "prices" | "launch" | "suggestions", status?: StatusFilter) => void;
}

interface Todo {
  id: string;
  title: string;
  detail: string;
  action: string;
  icon: LucideIcon;
  go: () => void;
}

function Stat({ label, value, note, icon: Icon, onClick }: { label: string; value: string; note: string; icon: LucideIcon; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`group min-w-0 rounded-[4px] border border-border bg-card p-4 text-left hover:border-foreground/45 hover:bg-muted/50 ${focusRing}`}>
      <span className="flex items-center justify-between gap-2 text-muted-foreground">
        <Icon className="size-4 shrink-0" aria-hidden />
        <ArrowRight className="size-3.5 shrink-0 group-hover:text-foreground" aria-hidden />
      </span>
      <span className="mt-3 block font-display text-4xl font-medium leading-none [font-variant-numeric:lining-nums_tabular-nums]">{value}</span>
      <span className="mt-2 block text-sm font-medium leading-snug">{label}</span>
      <span className="mt-1 block text-xs leading-snug text-muted-foreground">{note}</span>
    </button>
  );
}

export default function OverviewPanel({ orders, loading, failed, onGo }: Props) {
  const shown = usePricesShown();
  const newSuggestions = useNewSuggestionCount();
  const items = launchChecklist();
  const done = items.filter((i) => i.done).length;
  const s = summariseOrders(orders ?? []);
  const paid = (orders ?? []).filter((o) => o.status === "paid").length;
  const have = !loading && !failed && orders !== undefined;
  const n = (v: number) => (have ? String(v) : "—");
  const note = (available: string) => have ? available : loading ? "Loading orders" : "Orders not loaded";
  const plural = (v: number, one: string, many: string) => `${v} ${v === 1 ? one : many}`;

  const todo: Todo[] = [];
  if (have && s.proofReceived > 0) todo.push({ id: "proof", title: "Verify payments", detail: `${plural(s.proofReceived, "order has", "orders have")} payment proof waiting to be checked.`, action: "Check payments", icon: CreditCard, go: () => onGo("orders", "payment_submitted") });
  if (have && paid > 0) todo.push({ id: "paid", title: "Send paid orders to print", detail: `${plural(paid, "paid order is", "paid orders are")} ready to go to print.`, action: "Open paid orders", icon: Printer, go: () => onGo("orders", "paid") });
  if (!shown) todo.push({ id: "prices", title: "Set shop prices", detail: "The shop is not showing prices to customers.", action: "Set prices", icon: Tag, go: () => onGo("prices") });
  if (ORDER_DEADLINES.length === 0) todo.push({ id: "deadlines", title: "Set seasonal deadlines", detail: "Last-order dates for busy seasons are empty.", action: "See the launch list", icon: ListChecks, go: () => onGo("launch") });

  return (
    <section className="space-y-7" aria-labelledby="overview-heading">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-[4px] border border-primary/30 bg-primary px-6 py-5 text-primary-foreground max-[560px]:px-4">
        <div>
          <p className="text-[0.625rem] font-medium uppercase tracking-[0.19em]">Goodness Bindery · Studio desk</p>
          <h2 id="overview-heading" className="mt-1.5 font-display text-4xl font-medium leading-none">Overview</h2>
          <p className="mt-2 max-w-lg text-sm">Start with what needs you. Then see where orders stand.</p>
        </div>
        <button type="button" onClick={() => onGo("orders", "all")} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[4px] border border-primary-foreground/65 px-3 text-sm font-medium hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground">
          View all orders <ArrowRight className="size-4" aria-hidden />
        </button>
      </header>

      <section aria-labelledby="overview-queue" className="rounded-[4px] border border-border bg-card px-5 py-4 max-[560px]:px-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="overview-queue" className="font-display text-2xl font-medium">What needs you today</h3>
          {todo.length > 0 && <span className="rounded-[4px] border border-border bg-muted px-2 py-1 text-xs text-muted-foreground">{plural(todo.length, "item", "items")}</span>}
        </div>
        {failed && <p role="status" className="mt-3 rounded-[4px] border border-border bg-muted/60 px-3 py-2 text-sm text-muted-foreground">Order data could not be loaded. Payment and print tasks may be missing.</p>}
        {todo.length === 0 ? (
          <div className="mt-3"><EmptyState title={have ? "Nothing needs you right now" : "Order tasks are not available yet"}>{have ? "New orders and open tasks will show up here." : "Payment and print tasks will appear when orders are available."}</EmptyState></div>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {todo.map(({ id, title, detail, action, icon: Icon, go }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3">
                <div className="flex min-w-0 flex-[1_1_15rem] items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-[4px] border border-border bg-muted"><Icon className="size-4" aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{detail}</p>
                  </div>
                </div>
                <button type="button" onClick={go} className={`inline-flex min-h-11 items-center gap-2 rounded-[4px] px-2 text-sm font-medium underline-offset-4 hover:underline ${focusRing}`}>{action}<ArrowRight className="size-4" aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="overview-orders" className="space-y-3">
        <div>
          <h3 id="overview-orders" className="font-display text-2xl font-medium">Order pipeline</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Choose a stage to open those orders.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 min-[1100px]:grid-cols-4">
          <Stat label="Awaiting payment" value={n(s.awaitingPayment)} note={note("Waiting for the customer")} icon={ClipboardList} onClick={() => onGo("orders", "awaiting_payment")} />
          <Stat label="Proof received" value={n(s.proofReceived)} note={note("Ready for you to check")} icon={CreditCard} onClick={() => onGo("orders", "payment_submitted")} />
          <Stat label="In print" value={n(s.inPrint)} note={note("At the print partner")} icon={PackageCheck} onClick={() => onGo("orders", "in_production")} />
          <Stat label="On their way" value={n(s.onItsWay)} note={note("Shipped, not yet delivered")} icon={Truck} onClick={() => onGo("orders", "shipped")} />
        </div>
      </section>

      <section aria-labelledby="overview-shop" className="space-y-3">
        <h3 id="overview-shop" className="font-display text-2xl font-medium">Shop readiness</h3>
        <div className="grid grid-cols-1 gap-3 min-[580px]:grid-cols-3">
          <button type="button" onClick={() => onGo("prices")} className={`rounded-[4px] border border-border bg-card p-4 text-left hover:bg-muted/50 ${focusRing}`}>
            <span className="block text-sm font-medium">Prices</span>
            <span className="mt-1 block text-xs text-muted-foreground">{shown ? "Customers can see prices" : "No prices shown"}</span>
          </button>
          <button type="button" onClick={() => onGo("suggestions")} className={`rounded-[4px] border border-border bg-card p-4 text-left hover:bg-muted/50 ${focusRing}`}>
            <span className="block text-sm font-medium">Customer suggestions</span>
            <span className="mt-1 block text-xs text-muted-foreground">{newSuggestions === null ? "Count unavailable" : `${newSuggestions} new`}</span>
          </button>
          <div className="rounded-[4px] border border-border bg-card p-4">
            <button type="button" onClick={() => onGo("launch")} className={`rounded-[4px] text-left text-sm font-medium underline-offset-4 hover:underline ${focusRing}`}>Launch checklist <span className="font-normal text-muted-foreground">· {done} of {items.length}</span></button>
            <div role="progressbar" aria-label="Launch checklist progress" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done} className="mt-2 h-1.5 overflow-hidden rounded-[2px] bg-muted">
              <div className="h-full bg-primary" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}
