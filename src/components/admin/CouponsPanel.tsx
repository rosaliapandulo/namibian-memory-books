import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { priceStore, usePriceSettings } from "@/lib/pricing/price-store";
import { newGiftCardCode, type Coupon, type PriceSettings } from "@/lib/pricing/pricing-model";
import { moneyLabel, randInputToCents } from "@/lib/pricing/price-display";
import { blockingErrors, relativeDay, validateCoupon, type CouponErrors } from "@/lib/admin/coupon-check";
import { AdminCard, EmptyState, PanelHeader, Pill, SavedHere, UnitInput, fieldCls, ctaBtn, primaryBtn, textBtn, tableCls, tdCls, thColCls, thRowCls, theadCls, trCls } from "./admin-ui";

const th = (t: string) => <th scope="col" className={thColCls}>{t}</th>;
const emptyCoupon = { code: "", kind: "percent" as Coupon["kind"], value: "", startsAt: "", endsAt: "" };

function Field({ label, error, id, children }: { label: string; error?: string | undefined; id: string; children: ReactNode }) {
  return (
    <div className="text-sm">
      <label htmlFor={id} className="mb-1 block text-muted-foreground">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-destructive">{error}</p>}
    </div>
  );
}

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { toast.info("This browser would not copy. Select the code and copy it by hand."); }
  };
  return (
    <>
      <button type="button" className={textBtn} onClick={() => void copy()} aria-label={`Copy ${code}`}>{copied ? "Copied" : "Copy"}</button>
      <span role="status" aria-live="polite" className="sr-only">{copied ? `${code} copied` : ""}</span>
    </>
  );
}

export function CouponsPanel() {
  const settings = usePriceSettings();
  const [coupon, setCoupon] = useState(emptyCoupon);
  const [submitted, setSubmitted] = useState(false);
  const [giftAmount, setGiftAmount] = useState("");
  const [giftError, setGiftError] = useState("");
  const [saved, setSaved] = useState("");
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  const apply = async (change: (s: PriceSettings) => PriceSettings, message: string) => {
    const r = await priceStore.update(change);
    if (r.saved) toast.success(message);
    else toast.info(`${message} This browser could not keep it, so it is only used until you reload.`);
    setSaved(message);
  };

  const errors: CouponErrors = validateCoupon(coupon, settings.coupons);
  const shown: CouponErrors = submitted ? errors : errors.code && /replaces/.test(errors.code) ? { code: errors.code } : {};
  const addCoupon = async () => {
    setSubmitted(true);
    if (blockingErrors(errors).length) return;
    const code = coupon.code.trim().toUpperCase();
    const value = coupon.kind === "percent" ? Number(coupon.value) : randInputToCents(coupon.value)!;
    const entry: Coupon = { code, kind: coupon.kind, value, active: true, ...(coupon.startsAt ? { startsAt: coupon.startsAt } : {}), ...(coupon.endsAt ? { endsAt: `${coupon.endsAt}T23:59:59` } : {}) };
    await apply((s) => ({ ...s, coupons: [...s.coupons.filter((c) => c.code !== code), entry] }), `Coupon ${code} added.`);
    setCoupon(emptyCoupon);
    setSubmitted(false);
  };
  const generateGift = async () => {
    const cents = randInputToCents(giftAmount);
    if (!cents) { setGiftError("Enter the amount in N$, for example 200 or 150.50."); return; }
    setGiftError("");
    const code = newGiftCardCode();
    await apply((s) => ({ ...s, giftCardAmountsCents: s.giftCardAmountsCents.includes(cents) ? s.giftCardAmountsCents : [...s.giftCardAmountsCents, cents], giftCards: [...(s.giftCards ?? []), { code, balanceCents: cents }] }), `Gift card ${code} created.`);
    setGiftAmount("");
  };

  const giftCards = settings.giftCards ?? [];
  const bound = (e?: string) => (e ? "border-destructive" : "");

  return (
    <section className="space-y-6" aria-labelledby="coupons-heading">
      <PanelHeader
        id="coupons-heading"
        title="Coupons and gift cards"
        intro="Discount codes and prepaid gift cards. Changes here are kept straight away; there is no Save button."
        aside={<SavedHere />}
      />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground empty:hidden">{saved}</p>

      <AdminCard id="coupons" title="Coupons" help="Codes customers type at checkout.">
        {settings.coupons.length === 0 ? (
          <EmptyState title="No coupons yet. Add one below." />
        ) : (
          <table className={tableCls}>
            <thead className={theadCls}><tr>{th("Code")}{th("Discount")}{th("Dates")}{th("Status")}<th className={thColCls}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="max-[820px]:block">
              {settings.coupons.map((c) => {
                const ends = c.endsAt?.slice(0, 10);
                const starts = c.startsAt?.slice(0, 10);
                const expired = !!ends && ends < today;
                const scheduled = !!starts && starts > today;
                const tone = !c.active || expired ? "off" : scheduled ? "wait" : "good";
                const label = !c.active ? "Off" : expired ? "Expired" : scheduled ? "Scheduled" : "Active";
                return (
                  <tr key={c.code} className={trCls}>
                    <th scope="row" className={`${thRowCls} font-mono`}>{c.code}</th>
                    <td data-label="Discount" className={`${tdCls} tabular-nums`}>{c.kind === "percent" ? `${c.value}% off` : `${moneyLabel(c.value)} off`}</td>
                    <td data-label="Dates" className={`${tdCls} text-muted-foreground max-[820px]:text-right`}>
                      {!starts && !ends ? "No dates, always valid" : (
                        <span>
                          {starts && <span className="block">Starts {starts} ({relativeDay(starts, now)})</span>}
                          {ends && <span className="block">Ends {ends} ({relativeDay(ends, now)})</span>}
                        </span>
                      )}
                    </td>
                    <td data-label="Status" className={tdCls}><Pill tone={tone}>{label}</Pill></td>
                    <td className={`${tdCls} max-[820px]:justify-end`}>
                      <button type="button" className={textBtn} onClick={() => void apply((s) => ({ ...s, coupons: s.coupons.map((x) => (x.code === c.code ? { ...x, active: !c.active } : x)) }), `Coupon ${c.code} updated.`)}>{c.active ? `Turn off ${c.code}` : `Turn on ${c.code}`}</button>
                      <button type="button" className={textBtn} onClick={() => void apply((s) => ({ ...s, coupons: s.coupons.filter((x) => x.code !== c.code) }), `Coupon ${c.code} removed.`)}>Remove {c.code}</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        <form className="mt-6 border-t border-border pt-5" noValidate onSubmit={(e) => { e.preventDefault(); void addCoupon(); }}>
          <h4 className="font-display text-xl font-medium">New coupon</h4>
          <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] items-start gap-4">
            <Field id="cp-code" label="Code" error={shown.code}>
              <input id="cp-code" aria-label="New coupon code" aria-invalid={!!shown.code} aria-describedby={shown.code ? "cp-code-error" : undefined} className={`${fieldCls} w-full uppercase ${bound(shown.code)}`} value={coupon.code} onChange={(e) => setCoupon({ ...coupon, code: e.target.value })} />
            </Field>
            <Field id="cp-kind" label="Type">
              <select id="cp-kind" aria-label="New coupon type" className={`${fieldCls} w-full`} value={coupon.kind} onChange={(e) => setCoupon({ ...coupon, kind: e.target.value as Coupon["kind"], value: "" })}>
                <option value="percent">Percent off</option><option value="fixed">Fixed N$ off</option>
              </select>
            </Field>
            <Field id="cp-value" label="Value" error={shown.value}>
              <UnitInput id="cp-value" label="New coupon value" unit={coupon.kind === "percent" ? "%" : "N$"} width="w-full" invalid={!!shown.value} value={coupon.value} onChange={(v) => setCoupon({ ...coupon, value: v })} />
            </Field>
            <Field id="cp-start" label="Starts (optional)" error={shown.dates}>
              <input id="cp-start" aria-label="Coupon start date" type="date" className={`${fieldCls} w-full`} value={coupon.startsAt} onChange={(e) => setCoupon({ ...coupon, startsAt: e.target.value })} />
            </Field>
            <Field id="cp-end" label="Ends (optional)">
              <input id="cp-end" aria-label="Coupon end date" type="date" className={`${fieldCls} w-full`} value={coupon.endsAt} onChange={(e) => setCoupon({ ...coupon, endsAt: e.target.value })} />
            </Field>
          </div>
          <button type="submit" className={`${ctaBtn} mt-4`}>Add coupon</button>
        </form>
      </AdminCard>

      <AdminCard id="gifts" title="Gift cards" help="Codes with a balance that customers spend at checkout.">
        {giftCards.length === 0 ? (
          <EmptyState title="No gift cards yet. Add one below." />
        ) : (
          <table className={tableCls}>
            <thead className={theadCls}><tr>{th("Code")}{th("Balance")}{th("Status")}<th className={thColCls}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="max-[820px]:block">
              {giftCards.map((g) => (
                <tr key={g.code} className={trCls}>
                  <th scope="row" className={`${thRowCls} font-mono`}>{g.code}</th>
                  <td data-label="Balance" className={`${tdCls} tabular-nums`}>{moneyLabel(g.balanceCents)}</td>
                  <td data-label="Status" className={tdCls}><Pill tone={g.balanceCents > 0 ? "good" : "off"}>{g.balanceCents > 0 ? "Active" : "Used up"}</Pill></td>
                  <td className={`${tdCls} max-[820px]:justify-end`}>
                    <CopyButton code={g.code} />
                    <button type="button" className={textBtn} onClick={() => void apply((s) => ({ ...s, giftCards: (s.giftCards ?? []).filter((x) => x.code !== g.code) }), "Gift card removed.")}>Remove {g.code}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="mt-6 border-t border-border pt-5">
          <h4 className="font-display text-xl font-medium">New gift card</h4>
          <div className="mt-3 flex flex-wrap items-start gap-4">
            <Field id="gc-amount" label="Amount" error={giftError}>
              <UnitInput id="gc-amount" label="Gift card amount (N$)" invalid={!!giftError} value={giftAmount} onChange={setGiftAmount} />
            </Field>
            <button type="button" className={`${primaryBtn} mt-6`} onClick={() => void generateGift()}>Generate gift card</button>
          </div>
        </div>
      </AdminCard>

      <p className="rounded-[4px] border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
        These codes live in this browser for now. Redemption will be checked on the server once the shop has its own database, so nobody can use a code twice.
      </p>
    </section>
  );
}
