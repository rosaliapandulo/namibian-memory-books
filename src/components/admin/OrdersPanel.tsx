import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Search } from "lucide-react";
import type { OrderRow } from "@/lib/account-data";
import { formatNAD } from "@/lib/catalog";
import { ORDER_STATUSES, statusLabel, statusTone } from "@/lib/order-status";
import { statusCounts, viewOrders, type SortDir, type StatusFilter } from "@/lib/admin/orders-view";
import { EmptyState, PanelHeader, Pill, fieldCls, orderTone, tableCls, tdCls, thColCls, theadCls, trCls } from "./admin-ui";
import { OrderDrawer } from "./OrderDrawer";

interface Props {
  orders: OrderRow[] | undefined;
  loading: boolean;
  failed: boolean;
  status: StatusFilter;
  onStatus: (s: StatusFilter) => void;
}

const dateOf = (iso: string) => new Date(iso).toLocaleDateString("en-NA", { day: "numeric", month: "short", year: "numeric" });

export function OrdersPanel({ orders, loading, failed, status, onStatus }: Props) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortDir>("newest");
  const [openId, setOpenId] = useState<string | null>(null);
  const all = orders ?? [];
  const rows = viewOrders(all, { query, status, sort });
  const counts = statusCounts(all, query);
  const open = all.find((o) => o.id === openId);
  const chips: StatusFilter[] = ["all", ...ORDER_STATUSES];

  return (
    <section className="space-y-5" aria-labelledby="orders-heading">
      <PanelHeader id="orders-heading" title="Orders" intro="Find an order, see what the customer chose, and move it along. Opening an order shows everything about it." />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input type="search" aria-label="Search orders" placeholder="Order number or customer name" value={query} onChange={(e) => setQuery(e.target.value)} className={`${fieldCls} w-full pl-9`} />
      </div>

      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {chips.map((s) => {
          const active = status === s;
          return (
            <button key={s} type="button" aria-pressed={active} onClick={() => onStatus(s)}
              className={`inline-flex h-11 items-center gap-2 rounded-[4px] border px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] ${active ? "border-foreground bg-foreground text-background" : "border-foreground/55 hover:bg-muted"}`}>
              {s === "all" ? "All orders" : statusLabel(s)}
              <span className={`tabular-nums text-xs ${active ? "text-background/80" : "text-muted-foreground"}`}>{counts[s]}</span>
            </button>
          );
        })}
      </div>

      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {loading ? "Loading orders" : `${rows.length} ${rows.length === 1 ? "order" : "orders"} shown`}
      </p>

      {loading && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground motion-reduce:animate-none" aria-label="Loading" />}
      {failed && (
        <EmptyState title="Orders could not be loaded">
          Check your connection and reload the page. In preview mode there is no order data to load.
        </EmptyState>
      )}
      {!loading && !failed && all.length === 0 && (
        <EmptyState title="No orders yet">When a customer places an order it appears here, newest first.</EmptyState>
      )}
      {!loading && all.length > 0 && rows.length === 0 && (
        <EmptyState title="Nothing matches">Try a different name or number, or choose All orders.</EmptyState>
      )}

      {rows.length > 0 && (
        <div className="rounded-[4px] border border-border bg-card p-4 max-[820px]:p-3">
          <table className={tableCls}>
            <thead className={theadCls}>
              <tr>
                <th scope="col" className={thColCls}>Order</th>
                <th scope="col" className={thColCls}>Customer</th>
                <th scope="col" className={thColCls} aria-sort={sort === "newest" ? "descending" : "ascending"}>
                  <button type="button" onClick={() => setSort(sort === "newest" ? "oldest" : "newest")} className="inline-flex min-h-11 items-center gap-1 uppercase tracking-wide focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ring)]" aria-label={`Date, sorted ${sort}. Change order`}>
                    Date {sort === "newest" ? <ArrowDown className="h-3 w-3" aria-hidden /> : <ArrowUp className="h-3 w-3" aria-hidden />}
                  </button>
                </th>
                <th scope="col" className={`${thColCls} text-right`}>Total</th>
                <th scope="col" className={thColCls}>Status</th>
              </tr>
            </thead>
            <tbody className="max-[820px]:block">
              {rows.map((o) => (
                <tr key={o.id} className={`${trCls} cursor-pointer hover:bg-muted/50`} onClick={() => setOpenId(o.id)}>
                  <th scope="row" className="py-1 pr-4 text-left font-medium max-[820px]:block">
                    <button type="button" onClick={(e) => { e.stopPropagation(); setOpenId(o.id); }} aria-label={`Open order ${o.order_number}`} className="inline-flex min-h-11 items-center font-mono underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--ring)]">{o.order_number}</button>
                  </th>
                  <td data-label="Customer" className={tdCls}>{o.recipient_name}</td>
                  <td data-label="Date" className={`${tdCls} text-muted-foreground`}>{dateOf(o.created_at)}</td>
                  <td data-label="Total" className={`${tdCls} justify-end text-right tabular-nums`}>{o.total_cents ? formatNAD(o.total_cents) : <span className="text-muted-foreground">No prices set</span>}</td>
                  <td data-label="Status" className={tdCls}><Pill tone={orderTone(statusTone(o.status))}>{statusLabel(o.status)}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        The print file opens the book at its printed size; choose Save as PDF. Page sizes and bleed follow an assumed specification until the print partner confirms its own.
      </p>

      {open && <OrderDrawer key={open.id} order={open} onClose={() => setOpenId(null)} />}
    </section>
  );
}
