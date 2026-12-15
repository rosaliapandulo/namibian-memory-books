import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Loader2, Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AccountGate } from "@/components/site/AccountGate";
import { useAddToCart, useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { SavedForLater } from "@/components/site/SavedForLater";
import { savedFromCartRow, useSavedForLater, type SavedItem } from "@/lib/saved-for-later";
import { useCartActions } from "@/lib/account-data";
import {
  DELIVERY_OPTIONS,
  MAX_QUANTITY,
  NAMIBIA_REGIONS,
  getCover,
  getSize,
} from "@/lib/catalog";
import { usePriceSettings } from "@/lib/pricing/price-store";
import { cartPricing, lineUnitCents } from "@/lib/pricing/pricing-model";
import { bookPriceLabel, deliveryPriceLabel, moneyLabel } from "@/lib/pricing/price-display";
import { PAYMENT_METHODS } from "@/lib/payments/methods";
import { placeOrder } from "@/lib/orders.functions";
import { supabase } from "@/integrations/supabase/client";
import { CodeField } from "@/components/site/CartCodes";
import { OrderPlaced, type PlacedOrder } from "@/components/site/OrderPlaced";
import { useCartCodes } from "@/lib/shop/use-cart-codes";
import { buildDiscountNote, parseDiscountNote } from "@/lib/shop/discount-note";
import { orderProgressLine } from "@/lib/book/progress-steps";
import { parseTrackingToken } from "@/lib/order-proofs/tracking-note";
import { designWantsFinishing, parseFinishingNote } from "@/lib/shop/finishing-note";
import { AUTH_BYPASS, placePreviewOrder, restorePreviewCartItem, type PreviewCartItem } from "@/lib/dev-auth";
import { blankPagesNote, loadAccountProjectIntoDraft } from "@/lib/book/cloud-save";
import { kindForPages } from "@/lib/book/trims";
import { getLinenColour, type LinenConfig } from "@/lib/book/linen";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Cart | Goodness Bindery" },
      { name: "description", content: "Your photo-book shopping cart." },
      { property: "og:title", content: "Cart | Goodness Bindery" },
      { property: "og:description", content: "Your photo-book shopping cart." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <AccountGate title="Cart">
      <CartPage />
    </AccountGate>
  ),
});

function CartPage() {
  const cart = useCart();
  const actions = useCartActions();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState<string>(DELIVERY_OPTIONS[0]!.id);
  const availableMethods = PAYMENT_METHODS.filter((m) => m.available);
  // Preview mode shows the whole flow with nothing charged; real payment methods stay off until configured.
  const [payment, setPayment] = useState<string>(availableMethods[0]?.id ?? (AUTH_BYPASS ? "preview" : ""));
  const [busy, setBusy] = useState(false);
  /** 1 to 3 while an order is being placed; shown as "Step X of 3". */
  const [orderStep, setOrderStep] = useState(1);
  const { user } = useAuth();
  const addToCart = useAddToCart();
  const saved = useSavedForLater(user?.id);
  const [savedBusy, setSavedBusy] = useState<string | null>(null);
  const priceSettings = usePriceSettings();
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  /** Takes a book out of the order but keeps it in this list; it stays in My books. */
  const saveForLater = async (item: NonNullable<typeof cart.data>[number]) => {
    const p = item.projects;
    if (!p) return;
    setSavedBusy(item.project_id);
    try {
      const entry = savedFromCartRow({ project_id: item.project_id, quantity: item.quantity, projects: p }, AUTH_BYPASS ? (item as unknown as PreviewCartItem) : undefined);
      if (!saved.save(entry)) throw new Error("This browser could not keep the list. Nothing was changed.");
      try { await actions.remove(item.id); } catch (err) { saved.drop(item.project_id); throw err; }
      toast.success(`"${entry.title}" is saved for later.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save it for later");
    } finally {
      setSavedBusy(null);
    }
  };
  const moveToCart = async (item: SavedItem) => {
    setSavedBusy(item.projectId);
    try {
      if (AUTH_BYPASS) {
        if (!item.previewItem) throw new Error("This preview book can't be put back. Start it again from the editor.");
        restorePreviewCartItem(item.previewItem);
        await cart.refetch();
      } else {
        await addToCart(item.projectId, item.quantity);
      }
      saved.drop(item.projectId);
      toast.success(`"${item.title}" is back in your cart.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "That book is no longer available. Open My books to check it.");
    } finally {
      setSavedBusy(null);
    }
  };
  const savedList = <SavedForLater items={saved.items} busyId={savedBusy} onMove={(i) => void moveToCart(i)} onDrop={(i) => saved.drop(i.projectId)} />;

  const items = (cart.data ?? []).filter((i) => i.projects);
  const priceLines = items.map((i) => ({
    size: i.projects!.size,
    cover: i.projects!.cover_type,
    pages: i.projects!.page_count,
    quantity: i.quantity,
    kind: kindForPages(i.projects!.size, i.projects!.page_count),
  }));
  // Prices come only from the admin's settings; with none set the order is a quote request and shows no amounts.
  // Finishing service: one fee per book that asked for it (the choice is saved with the book). The server works the fee out again at order time.
  const finishingBooks = items.filter((i) => designWantsFinishing(i.projects!.design)).length;
  const finishingQuote = finishingBooks > 0 && typeof priceSettings.finishingCents !== "number";
  const pricing = cartPricing(priceSettings, priceLines, delivery, { finishingBooks });
  // Coupon and gift card amounts always come from the shop server checks, never from this browser's copy.
  const codes = useCartCodes(pricing.subtotalCents - pricing.bulkDiscountCents, pricing.deliveryCents + pricing.finishingCents, pricing.complete && items.length > 0);
  const couponCents = pricing.complete ? codes.coupon.cents : 0;
  const giftCents = pricing.complete ? codes.gift.cents : 0;
  const totalCents = pricing.totalCents - couponCents - giftCents;

  if (placed) return <OrderPlaced order={placed} />;

  if (cart.isLoading) {
    return (
      <div className="container-page flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <section className="container-page py-16">
        <h1 className="text-4xl">Your cart is empty</h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          Design a book, then add it to your cart from My books.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/occasions">Start your book</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/books">My books</Link>
          </Button>
        </div>
        {savedList}
      </section>
    );
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "");
    setBusy(true);
    setOrderStep(1);
    try {
      if (AUTH_BYPASS) {
        const preview = placePreviewOrder({
          deliveryMethod: delivery, recipientName: get("recipientName"), phone: get("phone"),
          ...(delivery === "courier" ? { address: { line1: get("addressLine1"), line2: get("addressLine2"), town: get("town"), region: get("region"), postalCode: get("postalCode") } } : {}),
          subtotalCents: pricing.subtotalCents, deliveryCents: pricing.deliveryCents, totalCents,
          discounts: { bulkCents: pricing.bulkDiscountCents, ...(couponCents > 0 ? { coupon: { code: codes.coupon.code, cents: couponCents } } : {}), ...(giftCents > 0 ? { giftCard: { code: codes.gift.code, cents: giftCents } } : {}) },
          ...(finishingBooks > 0 ? { finishing: { books: finishingBooks, cents: pricing.complete && !finishingQuote ? pricing.finishingCents : null } } : {}),
          lines: items.map((i, n) => ({ title: i.projects!.title, size: i.projects!.size, cover: i.projects!.cover_type, pages: i.projects!.page_count, quantity: i.quantity, lineTotalCents: pricing.complete ? (lineUnitCents(priceSettings, priceLines[n]!) ?? 0) * i.quantity : 0 })),
        });
        // Preview keeps the amounts in this browser only: no coupon use or gift card balance is taken.
        const noteDiscounts = parseDiscountNote(buildDiscountNote({ bulkCents: pricing.bulkDiscountCents, ...(couponCents > 0 ? { coupon: { code: codes.coupon.code, cents: couponCents } } : {}), ...(giftCents > 0 ? { giftCard: { code: codes.gift.code, cents: giftCents } } : {}) }));
        setPlaced({ orderNumber: preview.orderNumber, trackingToken: preview.trackingToken, preview: true, quote: !pricing.complete, finishing: finishingBooks > 0 ? { books: finishingBooks, cents: pricing.complete && !finishingQuote ? pricing.finishingCents : null } : null, amounts: pricing.complete ? { subtotalCents: pricing.subtotalCents, deliveryCents: pricing.deliveryCents, totalCents, discounts: noteDiscounts } : null });
        await cart.refetch();
        return;
      }
      const result = await placeOrder({
        data: {
          deliveryMethod: delivery,
          paymentMethod: payment,
          recipientName: get("recipientName"),
          phone: get("phone"),
          addressLine1: get("addressLine1"),
          addressLine2: get("addressLine2"),
          town: get("town"),
          region: get("region"),
          postalCode: get("postalCode"),
          notes: get("notes"),
          ...(pricing.complete && codes.coupon.code ? { coupon: codes.coupon.code } : {}),
          ...(pricing.complete && codes.gift.code ? { giftCardCode: codes.gift.code } : {}),
        },
      });
      setOrderStep(2);
      // The shop worked out the final amounts when it placed the order: read them back rather than trusting this screen.
      const { data: stored } = await supabase.from("orders").select("subtotal_cents, delivery_cents, total_cents, customer_notes").eq("id", result.orderId).maybeSingle();
      const quote = !!stored && stored.subtotal_cents === 0 && stored.total_cents === 0;
      setPlaced({
        orderNumber: result.orderNumber, trackingToken: parseTrackingToken(stored?.customer_notes), preview: false, quote, finishing: parseFinishingNote(stored?.customer_notes),
        amounts: stored && !quote ? { subtotalCents: stored.subtotal_cents, deliveryCents: stored.delivery_cents, totalCents: stored.total_cents, discounts: parseDiscountNote(stored.customer_notes) } : null,
      });
      setOrderStep(3);
      await cart.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place the order");
    } finally {
      setBusy(false);
    }
  };

  const run = (p: Promise<unknown>) =>
    p.catch((err) => toast.error(err instanceof Error ? err.message : "Something went wrong"));

  return (
    <div className="container-page py-12 md:py-16">
      <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Cart</p>
      <h1 className="mt-3 text-5xl md:text-6xl">Your order</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-8">
          <ul className="divide-y divide-border border-y border-border">
            {items.map((item, idx) => {
              const p = item.projects!;
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-4 py-5">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-2xl">{p.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {getSize(p.size)?.name ?? p.size}{getSize(p.size) ? ` (${getSize(p.size)!.dimensions})` : ""}{kindForPages(p.size, p.page_count) === "children" ? " · Children's book" : ""} ·{" "}
                      {getCover(p.cover_type)?.name ?? p.cover_type} · {p.page_count} pages
                      {p.cover_type !== "linen" && (p.design as { finish?: string } | null)?.finish ? ` · ${(p.design as { finish: string }).finish === "matte" ? "Matte" : "Gloss"} finish` : ""}
                      {p.cover_type === "linen" && (p.design as unknown as { linen?: LinenConfig } | null)?.linen ? (() => {
                        const l = (p.design as unknown as { linen: LinenConfig }).linen;
                        return ` · ${getLinenColour(l.colour).name} · ${l.coverStyle === "foil-imprint" ? `Foil imprint (${l.foilColour === "silver" ? "Silver Foil" : "Gold Foil"})` : "Photo window"}`;
                      })() : ""}
                    </p>
                    {designWantsFinishing(p.design) && <p className="mt-1 text-xs font-medium" data-testid="cart-finishing">Finishing service requested{typeof priceSettings.finishingCents === "number" ? ` (${moneyLabel(priceSettings.finishingCents)})` : ": we will send you a quote for it"}</p>}
                    {(() => { const n = (p.design as { pages?: unknown[] } | null)?.pages?.length; const note = n ? blankPagesNote(n, kindForPages(p.size, p.page_count)) : null; return note ? <p className="mt-1 text-xs text-muted-foreground">{note.text} Use Continue editing to fill them.</p> : null; })()}
                    <button type="button" className="mt-1 inline-flex min-h-11 items-center text-sm underline underline-offset-4" onClick={() => run((async () => {
                      // Preview carts point at the browser draft; real ones reload the account copy first.
                      if (!AUTH_BYPASS) await loadAccountProjectIntoDraft(p.id);
                      navigate({ to: "/create", search: {} });
                    })())}>Continue editing</button>
                  </div>
                  <div className="flex items-center gap-1" aria-label="Quantity">
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label="Decrease quantity"
                      disabled={item.quantity <= 1}
                      onClick={() => run(actions.setQuantity(item.id, item.quantity - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center tabular-nums">{item.quantity}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label="Increase quantity"
                      disabled={item.quantity >= MAX_QUANTITY}
                      onClick={() => run(actions.setQuantity(item.id, item.quantity + 1))}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  {bookPriceLabel(priceSettings, priceLines[idx]!, item.quantity) && (
                    <span className="w-32 text-right font-display text-lg">
                      {bookPriceLabel(priceSettings, priceLines[idx]!, item.quantity)}
                    </span>
                  )}
                  <Button size="sm" variant="outline" disabled={savedBusy === item.project_id} onClick={() => void saveForLater(item)}>Save for later</Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove ${p.title}`}
                    onClick={() => run(actions.remove(item.id))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              );
            })}
          </ul>
          {savedList}

          <form id="checkout" onSubmit={onSubmit} className="space-y-8">
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-3 text-3xl">Delivery</legend>
              {DELIVERY_OPTIONS.map((d) => (
                <label
                  key={d.id}
                  className="flex cursor-pointer items-start gap-3 rounded-[4px] border border-input bg-card p-4 has-[:checked]:border-foreground"
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={d.id}
                    checked={delivery === d.id}
                    onChange={() => setDelivery(d.id)}
                    className="mt-1"
                  />
                  <span className="flex-1">
                    <span className="block font-medium">{d.name}</span>
                    <span className="block text-sm text-muted-foreground">{d.description}</span>
                  </span>
                  {deliveryPriceLabel(priceSettings, d.id) && (
                    <span className="text-sm">{deliveryPriceLabel(priceSettings, d.id)}</span>
                  )}
                </label>
              ))}
            </fieldset>

            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-2xl">Your details</legend>
              <Field name="recipientName" label="Full name" required autoComplete="name" />
              <Field name="phone" label="Phone" required type="tel" autoComplete="tel" />
              {delivery === "courier" && (
                <>
                  <Field
                    name="addressLine1"
                    label="Street address"
                    required
                    autoComplete="address-line1"
                    className="sm:col-span-2"
                  />
                  <Field
                    name="addressLine2"
                    label="Apartment, suite (optional)"
                    autoComplete="address-line2"
                    className="sm:col-span-2"
                  />
                  <Field name="town" label="Town" required autoComplete="address-level2" />
                  <div className="space-y-1.5">
                    <Label htmlFor="region">Region</Label>
                    <select
                      id="region"
                      name="region"
                      required
                      defaultValue=""
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="" disabled>
                        Choose a region
                      </option>
                      {NAMIBIA_REGIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Field
                    name="postalCode"
                    label="Postal code (optional)"
                    autoComplete="postal-code"
                  />
                </>
              )}
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="notes">Notes for us (optional)</Label>
                <Textarea id="notes" name="notes" maxLength={1000} />
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="mb-3 text-3xl">Payment</legend>
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-start gap-3 rounded-[4px] border border-border bg-card p-4 ${m.available ? "cursor-pointer has-[:checked]:border-primary" : "opacity-60"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={m.id}
                    disabled={!m.available}
                    checked={payment === m.id}
                    onChange={() => setPayment(m.id)}
                    className="mt-1"
                  />
                  <span>
                    <span className="block font-medium">{m.name}</span>
                    <span className="block text-sm text-muted-foreground">{m.description}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </form>
        </div>

        <aside className="h-fit rounded-[4px] border border-border bg-card p-5 sm:p-7 lg:sticky lg:top-24">
          <p className="mb-3 text-sm text-muted-foreground">Review your order before you place it.</p>
          <h2 className="text-3xl">Order summary</h2>
          {pricing.complete ? (
            <>
              <dl className="mt-4 space-y-2 text-sm">
                <Row label="Subtotal" value={moneyLabel(pricing.subtotalCents)} />
                {pricing.bulkDiscountCents > 0 && <Row label="Bulk discount" value={`- ${moneyLabel(pricing.bulkDiscountCents)}`} />}
                {couponCents > 0 && <Row label={`Coupon ${codes.coupon.code}`} value={`- ${moneyLabel(couponCents)}`} />}
                {pricing.finishingCents > 0 && <Row label={`Finishing service${finishingBooks > 1 ? ` (${finishingBooks} books)` : ""}`} value={moneyLabel(pricing.finishingCents)} />}
                {pricing.finishingCents === 0 && finishingBooks > 0 && !finishingQuote && <Row label="Finishing service" value="Free" />}
                <Row label="Delivery" value={pricing.deliveryCents ? moneyLabel(pricing.deliveryCents) : "Free"} />
                {giftCents > 0 && <Row label={`Gift card ${codes.gift.code}`} value={`- ${moneyLabel(giftCents)}`} />}
                <div className="border-t border-border pt-2">
                  <Row label={giftCents > 0 ? "Still to pay" : "Total"} value={moneyLabel(totalCents)} strong />
                </div>
              </dl>
              {finishingQuote && <p className="mt-3 text-sm text-muted-foreground">Finishing service: not priced yet. We will contact you with a quote for it and confirm before we start.</p>}
              {finishingBooks > 0 && !finishingQuote && <p className="mt-3 text-sm text-muted-foreground">After you order we will contact you to confirm what we will do for finishing.</p>}
              <div className="mt-6 space-y-4">
                <CodeField id="couponCode" label="Coupon code" applyLabel="Apply" state={codes.coupon} onApply={(c) => void codes.applyCoupon(c)} onRemove={codes.removeCoupon} />
                <CodeField id="giftCardCode" label="Gift card code" applyLabel="Apply" state={codes.gift} onApply={(c) => void codes.applyGift(c)} onRemove={codes.removeGift} />
              </div>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Place your order and we will reply with a quote.
            </p>
          )}
          <Button
            type="submit"
            form="checkout"
            className="mt-6 w-full"
            size="lg"
            disabled={busy || !payment}
          >
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{AUTH_BYPASS ? "Place preview order" : "Place order"}
          </Button>
          {busy && <p role="status" data-order-progress className="mt-3 text-sm">{orderProgressLine(orderStep)} Please keep this page open.</p>}
          <p className="mt-3 text-xs text-muted-foreground">
            By placing your order you agree to our <Link to="/terms" className="underline">Terms of service</Link> and{" "}
            <Link to="/privacy" className="underline">Privacy policy</Link>. See <Link to="/returns" className="underline">Returns & refunds</Link>.
          </p>
          {AUTH_BYPASS && (
            <p className="mt-3 text-sm text-muted-foreground">
              Preview mode: the order is saved in this browser only. Nothing is charged or sent to the printer.
            </p>
          )}
          {!payment && (
            <p className="mt-3 text-sm text-muted-foreground">
              Ordering opens once payment details are confirmed. Your cart is saved until then.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  className,
  ...rest
}: {
  name: string;
  label: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} {...rest} />
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "font-display text-xl" : ""}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
