import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { ProofDropzone } from "@/components/site/ProofDropzone";
import { PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { CONTACT, ORDER_DEADLINES } from "@/lib/business";
import { EFT_DETAILS } from "@/lib/payments/methods";
import { moneyLabel } from "@/lib/pricing/price-display";
import { findPreviewOrder, markPreviewProofReceived } from "@/lib/order-proofs/preview-orders";
import { getTrackedOrder } from "@/lib/order-proofs/track.functions";
import { isOrderRef, isTrackingToken } from "@/lib/order-proofs/tracking-note";
import { parseFinishingNote } from "@/lib/shop/finishing-note";
import { headline, nextStepLine, timelineFor } from "@/lib/order-proofs/timeline";

export const Route = createFileRoute("/track")({
  validateSearch: (search: Record<string, unknown>): { order?: string; t?: string } => {
    const order = search["order"], t = search["t"];
    return { ...(typeof order === "string" && isOrderRef(order) ? { order } : {}), ...(typeof t === "string" && isTrackingToken(t) ? { t } : {}) };
  },
  head: () => ({
    meta: [
      { title: "Track your order | Goodness Bindery" },
      { name: "description", content: "See where your order is and send your proof of payment." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TrackRoute,
});

function TrackRoute() {
  const { order, t } = Route.useSearch();
  return <TrackPage order={order} token={t} />;
}

interface Tracked { orderNumber: string; status: string; totalCents: number; /** The customer asked for the finishing service. */ finishing?: boolean }
type Loaded = { state: "loading" } | { state: "missing" } | { state: "error" } | { state: "ready"; order: Tracked };

async function loadOrder(order: string, token: string): Promise<Tracked | null> {
  if (AUTH_BYPASS && order.startsWith("PREVIEW-")) {
    const o = findPreviewOrder(order, token);
    return o ? { orderNumber: o.order_number, status: o.status, totalCents: o.total_cents, finishing: parseFinishingNote(o.customer_notes) !== null } : null;
  }
  const o = await getTrackedOrder({ data: { order, token } });
  return o ? { orderNumber: o.orderNumber, status: o.status, totalCents: o.totalCents, finishing: o.finishing } : null;
}

const dayLabel = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-NA", { day: "numeric", month: "long", year: "numeric" }); };

export function TrackPage({ order, token, load = loadOrder }: { order: string | undefined; token: string | undefined; load?: typeof loadOrder }) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  const requestVersion = useRef(0);

  const refresh = useCallback(() => {
    const version = ++requestVersion.current;
    if (!order || !token) { setLoaded({ state: "missing" }); return; }
    load(order, token).then((o) => { if (version === requestVersion.current) setLoaded(o ? { state: "ready", order: o } : { state: "missing" }); }).catch(() => { if (version === requestVersion.current) setLoaded((l) => (l.state === "ready" ? l : { state: "error" })); });
  }, [order, token, load]);

  useEffect(() => {
    setLoaded({ state: "loading" });
    refresh();
    const again = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", again);
    window.addEventListener("focus", again);
    return () => { requestVersion.current++; document.removeEventListener("visibilitychange", again); window.removeEventListener("focus", again); };
  }, [refresh]);

  return (
    <section className={`${PAGE_NARROW} ${PAGE_PAD}`} aria-labelledby="track-heading">
      {loaded.state === "loading" && <Loader2 className="h-6 w-6 animate-spin motion-reduce:animate-none" aria-label="Loading" />}
      {loaded.state === "error" && (
        <div>
          <h1 id="track-heading" className="text-4xl">We could not load your order</h1>
          <p className="mt-4 max-w-md text-muted-foreground">Please check your connection and try again.</p>
          <button type="button" className="mt-5 min-h-11 rounded-md border border-input px-4" onClick={() => { setLoaded({ state: "loading" }); refresh(); }}>Try again</button>
          <Contact />
        </div>
      )}
      {loaded.state === "missing" && (
        <div>
          <h1 id="track-heading" className="text-4xl">We could not find this order</h1>
          <p className="mt-4 max-w-md text-muted-foreground">Please use the link from your order confirmation or email. If it still does not work, contact us.</p>
          <Contact />
          <p className="mt-6"><Link to="/orders" className="inline-flex min-h-11 items-center underline underline-offset-4">Go to My orders</Link></p>
        </div>
      )}
      {loaded.state === "ready" && order && token && <Ready order={loaded.order} token={token} onUploaded={() => { if (AUTH_BYPASS) markPreviewProofReceived(loaded.order.orderNumber); refresh(); }} />}
    </section>
  );
}

function Ready({ order, token, onUploaded }: { order: Tracked; token: string; onUploaded: () => void }) {
  const { steps } = timelineFor(order.status);
  const payable = order.totalCents > 0;
  const canPay = order.status === "awaiting_payment" || order.status === "payment_submitted";
  const due = canPay && payable;
  return (
    <div>
      <h1 id="track-heading" className="text-4xl md:text-5xl">Order {order.orderNumber}</h1>
      <p className="mt-3 text-lg"><span className="sr-only">{headline(order.status)}. </span>{nextStepLine(order.status, payable)}</p>
      {order.finishing && <p className="mt-2 text-sm text-muted-foreground" data-testid="track-finishing">Finishing service: yes</p>}

      <ol className="mt-8 space-y-1" aria-label="Order progress">
        {steps.map((s) => (
          <li key={s.status} aria-current={s.state === "current" ? "step" : undefined} className={`flex min-h-11 items-center gap-3 border-l-2 pl-4 ${s.state === "current" ? "border-primary font-medium" : s.state === "done" ? "border-foreground/60" : "border-border text-muted-foreground"}`}>
            <span aria-hidden className={`h-3 w-3 shrink-0 rounded-full border ${s.state === "done" ? "border-foreground bg-foreground" : s.state === "current" ? "border-primary bg-primary" : "border-foreground/40"}`} />
            <span>{s.label}</span>
            <span className="sr-only">{s.state === "done" ? ", done" : s.state === "current" ? ", now" : ", to come"}</span>
          </li>
        ))}
      </ol>

      {due && (
        <div className="mt-8 rounded-[4px] border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Still to pay by EFT</p>
          <p className="font-display text-3xl">{moneyLabel(order.totalCents)}</p>
          {order.status === "awaiting_payment" && (EFT_DETAILS.configured ? (
            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Account name</dt><dd>{EFT_DETAILS.accountName}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Bank</dt><dd>{EFT_DETAILS.bank}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Account number</dt><dd>{EFT_DETAILS.accountNumber}</dd></div>
              {EFT_DETAILS.branchCode && <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Branch code</dt><dd>{EFT_DETAILS.branchCode}</dd></div>}
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Reference</dt><dd className="font-medium">{order.orderNumber}</dd></div>
            </dl>
          ) : (
            <p className="mt-3 text-sm">Our bank details arrive on the next screen or by email. Please wait for them before you pay, and use {order.orderNumber} as your payment reference.</p>
          ))}
        </div>
      )}
      {canPay && !payable && order.status === "awaiting_payment" && <p className="mt-6 text-sm">There is nothing to pay yet. We will send you a quote.</p>}

      {canPay && (
        <div className="mt-8">
          <h2 className="text-2xl">Upload your proof of payment</h2>
          <div className="mt-4"><ProofDropzone order={order.orderNumber} token={token} onUploaded={onUploaded} /></div>
        </div>
      )}

      {ORDER_DEADLINES.length > 0 && (
        <div className="mt-8 text-sm">
          <h2 className="font-display text-lg font-medium">Delivery dates</h2>
          <ul className="mt-1 space-y-1">{ORDER_DEADLINES.map((d) => <li key={d.label}>{d.label}: order by {dayLabel(d.orderBy)} ({d.service})</li>)}</ul>
        </div>
      )}
      <Contact />
    </div>
  );
}

function Contact() {
  if (!CONTACT.configured) return null;
  return (
    <div className="mt-10 border-t border-border pt-6 text-sm">
      <h2 className="font-display text-lg font-medium">Questions about your order?</h2>
      <ul className="mt-1">
        <li><a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-11 items-center underline underline-offset-4">{CONTACT.email}</a></li>
        <li><a href={`tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center underline underline-offset-4">{CONTACT.phone}</a></li>
        {CONTACT.whatsapp && <li><a href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}`} className="inline-flex min-h-11 items-center underline underline-offset-4">WhatsApp {CONTACT.whatsapp}</a></li>}
      </ul>
    </div>
  );
}
