import { useEffect, useState } from "react";

const pending = [
  { id: "DEMO-120", name: "Linen Hardcover", action: "Check print file" },
  { id: "DEMO-121", name: "Photo Hardcover", action: "Check cover proof" },
] as const;
const catalogQueue = {
  templates: [{ name: "First Little Things", action: "Review the draft layout" }],
  assets: [{ name: "Coastal cover photo", action: "Confirm asset usage before retiring it" }],
} as const;
const storageKey = "goodness-bindery:design-review:overview:v1";
type Area = "orders" | "templates" | "assets" | "activity";
type Action = { id: string; name: string; at: string; by: "Demo reviewer" };
const control = "inline-flex min-h-11 items-center rounded-md border border-border px-3 py-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2";

export default function DesignReviewOverview({ onOpen }: { onOpen: (panel: "templates" | "assets") => void }) {
  const [area, setArea] = useState<Area | null>(null);
  const [actions, setActions] = useState<Action[]>([]);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(raw)) setActions(raw.filter((a): a is Action =>
        a != null && pending.some((p) => p.id === a.id) && typeof a.at === "string" && a.by === "Demo reviewer"));
    } catch { /* this session still works without storage */ }
  }, []);
  const openOrders = pending.filter((p) => !actions.some((a) => a.id === p.id));
  const counts = [
    { id: "orders", title: "Orders to review", count: openOrders.length, detail: "awaiting a print-file check" },
    { id: "templates", title: "Unpublished templates", count: catalogQueue.templates.length, detail: "draft ready for review" },
    { id: "assets", title: "Asset follow-up", count: catalogQueue.assets.length, detail: "usage check to complete" },
  ] as const;
  function review(order: (typeof pending)[number]) {
    const next = [{ id: order.id, name: order.name, at: new Date().toISOString(), by: "Demo reviewer" as const }, ...actions.filter((a) => a.id !== order.id)];
    setActions(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setNotice("Demo order marked reviewed."); }
    catch { setNotice("Marked reviewed for this session. Browser storage is unavailable."); }
  }
  return <div className="grid gap-5 lg:grid-cols-[12rem_1fr]">
    <nav aria-label="Demo admin navigation" className="flex flex-wrap gap-2 rounded-xl bg-secondary p-3 lg:flex-col">
      <button type="button" className={control} onClick={() => setArea(null)} aria-pressed={!area}>Overview</button>
      <button type="button" className={control} onClick={() => setArea("orders")} aria-pressed={area === "orders"}>Orders</button>
      <button type="button" className={control} onClick={() => onOpen("templates")}>Template Studio</button>
      <button type="button" className={control} onClick={() => onOpen("assets")}>Asset Library</button>
      <button type="button" className={control} onClick={() => setArea("activity")} aria-pressed={area === "activity"}>Activity log</button>
    </nav>
    <div className="space-y-5">
      <header className="flex flex-wrap justify-between gap-3">
        <div><h3 className="text-3xl">Needs attention</h3><p className="mt-1 text-sm text-muted-foreground">Example queues only. These are not live counts.</p></div>
        <button className={control} type="button" onClick={() => setArea("activity")}>View activity log</button>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        {counts.map((entry) => <button type="button" key={entry.id} aria-pressed={area === entry.id} onClick={() => setArea(entry.id)} className="rounded-xl border border-border bg-secondary p-4 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2">
          <strong className="font-display text-xl">{entry.title}</strong>
          <span className="mt-2 block text-sm text-muted-foreground">{entry.count} {entry.detail}</span>
          <span className="mt-3 block text-sm underline underline-offset-4">Open queue</span>
        </button>)}
      </div>
      {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
      {area === "orders" && <section aria-label="Orders to review" className="space-y-3">
        <h3 className="text-2xl">Orders to review ({openOrders.length})</h3>
        {openOrders.length ? openOrders.map((entry) => <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-2">
          <p><strong>{entry.id}</strong> · {entry.name}<span className="block text-sm text-muted-foreground">{entry.action}</span></p>
          <button type="button" className={control} onClick={() => review(entry)}>Mark reviewed</button>
        </div>) : <p>No sample orders are waiting.</p>}
      </section>}
      {(area === "templates" || area === "assets") && <section className="space-y-3">
        <h3 className="text-2xl">{area === "templates" ? "Unpublished templates" : "Asset follow-up"}</h3>
        {catalogQueue[area].map((entry) => <div className="border-t border-border pt-3" key={entry.name}><strong>{entry.name}</strong><p className="text-sm text-muted-foreground">{entry.action}</p></div>)}
        <button type="button" className={control} onClick={() => onOpen(area)}>{area === "templates" ? "Open Template Studio" : "Open Asset Library"}</button>
      </section>}
      {(!area || area === "activity") && <section className="space-y-3">
        <h3 className="text-2xl">{area ? "Activity log" : "Recent review activity"}</h3>
        {actions.length ? <ul className="divide-y divide-border border-t border-border">{actions.map((event) => <li key={event.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><strong>{event.id} · {event.name}</strong><span>Reviewed by {event.by}</span><time dateTime={event.at}>{new Date(event.at).toLocaleString()}</time></li>)}</ul> : <p className="text-sm text-muted-foreground">No demo review actions have been recorded in this browser.</p>}
      </section>}
    </div>
  </div>;
}
