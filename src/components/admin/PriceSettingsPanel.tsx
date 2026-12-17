import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { COVERS, DELIVERY_OPTIONS, MAX_QUANTITY } from "@/lib/catalog";
import { PAGE_COUNTS } from "@/lib/book/trims";
import { priceStore, usePriceLoad, usePriceSettings } from "@/lib/pricing/price-store";
import { EMPTY_PRICE_SETTINGS, PRICE_ROWS, type PriceSettings } from "@/lib/pricing/pricing-model";
import { moneyLabel, testPriceSettings } from "@/lib/pricing/price-display";
import { fromDraft, previewFor, toDraft, validateDraft, type Draft } from "@/lib/admin/price-draft";
import { useUnsavedGuard } from "@/lib/admin/unsaved-guard";
import { AdminCard, EmptyState, PanelHeader, Pill, SavedHere, UnitInput, fieldCls, ctaBtn, outlineBtn, primaryBtn, textBtn, tableCls, tdCls, thColCls, thRowCls, theadCls, trCls } from "./admin-ui";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const th = (t: string, right = false) => <th scope="col" className={`${thColCls} ${right ? "text-right" : ""}`}>{t}</th>;
const numCell = (label: string, node: ReactNode) => (
  <td data-label={label} className={`${tdCls} text-right`}><span className="ml-auto">{node}</span></td>
);

/**
 * The form only exists once the saved prices have been read. Before that it would start empty, count as "unsaved",
 * and a click on Save would replace the real saved prices with nothing.
 */
export function PriceSettingsPanel() {
  const { status, retry } = usePriceLoad();
  if (status === "ready") return <PriceForm />;
  return (
    <section className="space-y-6" aria-labelledby="prices-heading">
      <PanelHeader id="prices-heading" title="Prices" intro="Until you set a price, the shop shows no prices at all. Amounts are in Namibian dollars (N$)." aside={<SavedHere />} />
      {status === "failed" ? (
        <div role="alert" className="rounded-[4px] border border-destructive bg-destructive/10 p-4 text-sm">
          <p className="font-medium">We could not load the saved prices.</p>
          <p className="mt-1">Nothing has been changed. Check the connection and try again. You cannot save prices until they have loaded, so the saved ones are never replaced by an empty form.</p>
          <button type="button" className={`${outlineBtn} mt-3`} onClick={retry}>Try again</button>
        </div>
      ) : (
        <div role="status" aria-live="polite" className="rounded-[4px] border border-border bg-card p-4 text-sm text-muted-foreground">Loading saved prices&hellip;</div>
      )}
      {status === "loading" && (
        <div role="region" aria-label="Save prices" className="flex items-center gap-4 rounded-[4px] border border-border bg-card px-5 py-3">
          <button type="button" className={primaryBtn} disabled aria-disabled="true">Save prices</button>
        </div>
      )}
    </section>
  );
}

function PriceForm() {
  const settings = usePriceSettings();
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings));
  const savedKey = JSON.stringify(toDraft(settings));
  const lastSaved = useRef(savedKey);
  // Newer saved prices (for example the server answering after the form opened) replace boxes the admin has not touched.
  useEffect(() => {
    if (lastSaved.current === savedKey) return;
    if (JSON.stringify(draft) === lastSaved.current) { setDraft(toDraft(settings)); setUndo([]); lastKey.current = ""; }
    lastSaved.current = savedKey;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedKey]);
  const [undo, setUndo] = useState<Draft[]>([]);
  const lastKey = useRef("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [saved, setSaved] = useState("");
  const [pick, setPick] = useState<{ size: string; cover: string; pages: number; quantity: number; delivery: string }>({ size: PRICE_ROWS[0]!.id, cover: COVERS[0]!.id, pages: PAGE_COUNTS.photo[0]!, quantity: 1, delivery: DELIVERY_OPTIONS[0]!.id });

  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(settings));
  useUnsavedGuard("prices", dirty);
  const checks = validateDraft(draft);

  /** One change to the form. Typing in the same box keeps a single undo step. */
  const edit = (key: string, next: Draft) => {
    if (key !== lastKey.current) setUndo((u) => [...u.slice(-29), draft]);
    lastKey.current = key;
    setDraft(next);
  };
  const reset = (s: PriceSettings) => { setDraft(toDraft(s)); setUndo([]); lastKey.current = ""; };
  const undoLast = () => {
    const prev = undo[undo.length - 1];
    if (!prev) return;
    setUndo(undo.slice(0, -1));
    setDraft(prev);
    lastKey.current = "";
  };

  const apply = async (change: (s: PriceSettings) => PriceSettings, message: string, options?: { allowEmpty?: boolean }) => {
    const r = await priceStore.update(change, options);
    if (r.saved) toast.success(message);
    else toast.info(`${message} This browser could not keep it, so it is only used until you reload.`);
    setSaved(message);
    return priceStore.getSnapshot();
  };
  const save = async () => reset(await apply((s) => fromDraft(draft, s), "Prices saved."));
  const loadTest = async () => reset(await apply((s) => ({ ...testPriceSettings(), bulkTiers: s.bulkTiers, coupons: s.coupons, giftCardAmountsCents: s.giftCardAmountsCents, ...(s.giftCards ? { giftCards: s.giftCards } : {}) }), "Test prices loaded."));
  const clearAll = async () => { setConfirmClear(false); reset(await apply(() => EMPTY_PRICE_SETTINGS, "All prices cleared. The shop shows no prices now.", { allowEmpty: true })); };

  const setSize = (id: string, key: "base" | "extra", v: string) => edit(`size-${id}-${key}`, { ...draft, sizes: { ...draft.sizes, [id]: { ...draft.sizes[id]!, [key]: v } } });
  const setTier = (i: number, key: "min" | "percent", v: string) => edit(`tier-${i}-${key}`, { ...draft, tiers: draft.tiers.map((x, j) => (j === i ? { ...x, [key]: v } : x)) });

  const asIfSaved = fromDraft(draft, settings);
  // "size" in the sample picker is a price row: a size, or a size's children's book.
  const pickRow = PRICE_ROWS.find((r) => r.id === pick.size) ?? PRICE_ROWS[0]!;
  const prev = previewFor(asIfSaved, { ...pick, size: pickRow.size.id, kind: pickRow.kind });
  const select = (label: string, value: string | number, onChange: (v: string) => void, options: [string | number, string][]) => (
    <label className="block text-sm"><span className="mb-1 block text-muted-foreground">{label}</span>
      <select className={`${fieldCls} w-full`} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  );

  return (
    <section className="space-y-6" aria-labelledby="prices-heading">
      <PanelHeader id="prices-heading" title="Prices" intro="Until you set a price, the shop shows no prices at all. Amounts are in Namibian dollars (N$)." aside={<SavedHere />} />

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 min-[1100px]:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-6">
          {checks.length > 0 && (
            <div role="region" aria-label="Things to check" className="rounded-[4px] border border-warning bg-warning/15 p-4 text-sm">
              <p className="font-medium">Things to check before you save</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {checks.map((c) => <li key={c.message}><span className="font-medium">{c.level === "error" ? "Fix: " : "Note: "}</span>{c.message}</li>)}
              </ul>
            </div>
          )}

          <AdminCard id="sizes" title="Book sizes" help="The base price of a book, and what each extra 10 pages adds. Leave a row empty and customers are asked for a quote. A children's book starts at 12 pages: its extra is added in proportion to the pages above 12.">
            <table className={`${tableCls} min-[821px]:max-w-xl`}>
              <thead className={theadCls}><tr>{th("Size")}{th("Base price", true)}{th("Extra per 10 pages", true)}</tr></thead>
              <tbody className="max-[820px]:block">
                {PRICE_ROWS.map((z) => (
                  <tr key={z.id} className={trCls}>
                    <th scope="row" className={thRowCls}>{z.label}<span className="block text-xs font-normal text-muted-foreground">{z.size.dimensions} · base price covers {z.minPages} pages</span></th>
                    {numCell("Base price", <UnitInput label={`${z.label} base price (N$)`} value={draft.sizes[z.id]!.base} onChange={(v) => setSize(z.id, "base", v)} />)}
                    {numCell("Extra per 10 pages", <UnitInput label={`${z.label} extra per 10 pages (N$)`} value={draft.sizes[z.id]!.extra} onChange={(v) => setSize(z.id, "extra", v)} />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminCard>

          <AdminCard id="covers" title="Covers" help="An extra charge added on top of the book price. Enter 0 for no extra charge.">
            <table className={`${tableCls} min-[821px]:max-w-xl`}>
              <thead className={theadCls}><tr>{th("Cover")}{th("Extra charge", true)}</tr></thead>
              <tbody className="max-[820px]:block">
                {COVERS.map((c) => (
                  <tr key={c.id} className={trCls}>
                    <th scope="row" className={thRowCls}>{c.name}</th>
                    {numCell("Extra charge", <UnitInput label={`${c.name} extra charge (N$)`} value={draft.covers[c.id]!} onChange={(v) => edit(`cover-${c.id}`, { ...draft, covers: { ...draft.covers, [c.id]: v } })} />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminCard>

          <AdminCard id="delivery" title="Delivery" help="What the customer pays for each way of receiving the book. Enter 0 if it is free.">
            <table className={`${tableCls} min-[821px]:max-w-xl`}>
              <thead className={theadCls}><tr>{th("Delivery")}{th("Price", true)}</tr></thead>
              <tbody className="max-[820px]:block">
                {DELIVERY_OPTIONS.map((d) => (
                  <tr key={d.id} className={trCls}>
                    <th scope="row" className={thRowCls}>{d.name}</th>
                    {numCell("Price", <UnitInput label={`${d.name} price (N$)`} value={draft.delivery[d.id]!} onChange={(v) => edit(`delivery-${d.id}`, { ...draft, delivery: { ...draft.delivery, [d.id]: v } })} />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminCard>

          <AdminCard id="finishing" title="Finishing service" help="A flat extra fee per book when we finish the layout for the customer (check the layout, fix spacing and photo placement, tidy the text). Bulk discounts and coupons do not reduce it. Leave it empty if you do not offer it: customers are then asked to request a quote.">
            <table className={`${tableCls} min-[821px]:max-w-xl`}>
              <thead className={theadCls}><tr>{th("Service")}{th("Fee per book", true)}</tr></thead>
              <tbody className="max-[820px]:block">
                <tr className={trCls}>
                  <th scope="row" className={thRowCls}>Finishing service (per book)<span className="block text-xs font-normal text-muted-foreground">Charged once per book, not per copy</span></th>
                  {numCell("Fee per book", <UnitInput label="Finishing service per book (N$)" value={draft.finishing} onChange={(v) => edit("finishing", { ...draft, finishing: v })} />)}
                </tr>
              </tbody>
            </table>
          </AdminCard>

          <AdminCard id="bulk" title="Bulk discounts" help="A percentage off when a customer orders this many books or more.">
            {draft.tiers.length === 0 ? <EmptyState title="No bulk discounts yet">Add one below, for example 10% off from 5 books.</EmptyState> : (
              <table className={`${tableCls} min-[821px]:max-w-xl`}>
                <thead className={theadCls}><tr>{th("Tier")}{th("From this many books", true)}{th("Percent off", true)}<th className={thColCls}><span className="sr-only">Remove</span></th></tr></thead>
                <tbody className="max-[820px]:block">
                  {draft.tiers.map((t, i) => (
                    <tr key={i} className={trCls}>
                      <th scope="row" className={thRowCls}>Tier {i + 1}</th>
                      {numCell("From this many books", <UnitInput label={`Tier ${i + 1} from this many books`} unit="" inputMode="numeric" width="w-28" value={t.min} onChange={(v) => setTier(i, "min", v)} />)}
                      {numCell("Percent off", <UnitInput label={`Tier ${i + 1} percent off`} unit="%" width="w-28" value={t.percent} onChange={(v) => setTier(i, "percent", v)} />)}
                      <td className={`${tdCls} max-[820px]:justify-end`}><button type="button" className={textBtn} onClick={() => edit(`tier-remove-${i}-${Date.now()}`, { ...draft, tiers: draft.tiers.filter((_, j) => j !== i) })}>Remove tier {i + 1}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <button type="button" className={`${outlineBtn} mt-4`} onClick={() => edit(`tier-add-${Date.now()}`, { ...draft, tiers: [...draft.tiers, { min: "", percent: "" }] })}>Add bulk tier</button>
          </AdminCard>
        </div>

        <aside aria-label="What a customer sees" className="min-[1100px]:sticky min-[1100px]:top-24">
          <div className="rounded-[4px] border border-border bg-paper p-5">
            <h3 className="font-display text-2xl font-medium">What a customer sees</h3>
            <p className="mt-1 text-xs text-muted-foreground">Worked out from the numbers on this page, as if they were saved.</p>
            <div className="mt-4 space-y-3">
              {select("Book size", pickRow.id, (v) => { const row = PRICE_ROWS.find((r) => r.id === v) ?? PRICE_ROWS[0]!; setPick({ ...pick, size: v, pages: PAGE_COUNTS[row.kind].includes(pick.pages) ? pick.pages : PAGE_COUNTS[row.kind][0]! }); }, PRICE_ROWS.map((z) => [z.id, z.label]))}
              {select("Cover", pick.cover, (v) => setPick({ ...pick, cover: v }), COVERS.map((c) => [c.id, c.name]))}
              <div className="grid grid-cols-2 gap-3">
                {select("Pages", pick.pages, (v) => setPick({ ...pick, pages: Number(v) }), PAGE_COUNTS[pickRow.kind].map((p) => [p, String(p)]))}
                {select("Books", pick.quantity, (v) => setPick({ ...pick, quantity: Number(v) }), Array.from({ length: MAX_QUANTITY }, (_, i) => [i + 1, String(i + 1)] as [number, string]))}
              </div>
              {select("Delivery", pick.delivery, (v) => setPick({ ...pick, delivery: v }), DELIVERY_OPTIONS.map((d) => [d.id, d.name]))}
            </div>
            <div aria-live="polite" className="mt-5 border-t border-border pt-4">
              {prev.complete && prev.unitCents !== null ? (
                <dl className="space-y-2 text-sm tabular-nums">
                  <div className="flex justify-between"><dt className="text-muted-foreground">Price of one book</dt><dd>{moneyLabel(prev.unitCents)}</dd></div>
                  {prev.bulkPercent > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Bulk discount ({prev.bulkPercent}% off)</dt><dd>&minus;{moneyLabel(prev.bulkDiscountCents)}</dd></div>}
                  <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{moneyLabel(prev.deliveryCents)}</dd></div>
                  {prev.finishingCents !== null && <div className="flex justify-between"><dt className="text-muted-foreground">Finishing service, if chosen (per book)</dt><dd>{moneyLabel(prev.finishingCents)}</dd></div>}
                  <div className="flex justify-between border-t border-border pt-2 text-base font-medium"><dt>Sample total</dt><dd>{moneyLabel(prev.totalCents)}</dd></div>
                </dl>
              ) : (
                <div>
                  <p className="font-display text-xl">No price shown to customers yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {prev.unitCents === null ? "This size or cover has no price in the tables." : "The delivery option has no price in the tables."} Fill in the missing box and this updates.
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <div role="region" aria-label="Save prices" className="sticky bottom-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[4px] border border-border bg-card px-5 py-3">
        <button type="button" className={ctaBtn} onClick={() => void save()}>Save prices</button>
        <span role="status" aria-live="polite" className="flex items-center gap-2 text-sm">
          {dirty ? <Pill tone="wait">Unsaved changes</Pill> : <span className="text-muted-foreground">{saved || "No unsaved changes"}</span>}
        </span>
        {undo.length > 0 && <button type="button" className={textBtn} onClick={undoLast}>Undo last change</button>}
        <span className="ml-auto flex flex-wrap items-center gap-1 max-[820px]:ml-0">
          <button type="button" className={textBtn} onClick={() => void loadTest()}>Load the current test prices</button>
          <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
            <AlertDialogTrigger asChild><button type="button" className={textBtn}>Clear all prices</button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Confirm clearing prices</AlertDialogTitle>
              <AlertDialogDescription>The shop will show no prices. Clear them?</AlertDialogDescription>
              <div className="flex flex-wrap gap-2">
                <AlertDialogCancel>Keep prices</AlertDialogCancel>
                <AlertDialogAction className={`${outlineBtn} text-destructive`} onClick={() => void clearAll()}>Yes, remove every price</AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialog>
        </span>
      </div>
    </section>
  );
}
