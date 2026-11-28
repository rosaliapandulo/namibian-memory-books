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
import { cartPricing, lineUnitCents, type GiftCard } from "@/lib/pricing/pricing-model";
import { bookPriceLabel, deliveryPriceLabel, moneyLabel } from "@/lib/pricing/price-display";
import { PAYMENT_METHODS } from "@/lib/payments/methods";
import { placeOrder } from "@/lib/orders.functions";
import { AUTH_BYPASS, placePreviewOrder, restorePreviewCartItem, type PreviewCartItem } from "@/lib/dev-auth";
import { blankPagesNote, loadAccountProjectIntoDraft } from "@/lib/book/cloud-save";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Cart — Namibian Memory Books" },
      { name: "description", content: "Your photo-book shopping cart." },
      { property: "og:title", content: "Cart — Namibian Memory Books" },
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
  const { user } = useAuth();
  const addToCart = useAddToCart();
  const saved = useSavedForLater(user?.id);
  const [savedBusy, setSavedBusy] = useState<string | null>(null);
  const priceSettings = usePriceSettings();
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [giftInput, setGiftInput] = useState("");
  const [giftCard, setGiftCard] = useState<GiftCard | undefined>(undefined);
  const [giftError, setGiftError] = useState("");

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

  if (cart.isLoading) {
    return (
      <div className="container-page flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }
  const items = (cart.data ?? []).filter((i) => i.projects);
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

  const priceLines = items.map((i) => ({
    size: i.projects!.size,
    cover: i.projects!.cover_type,
    pages: i.projects!.page_count,
    quantity: i.quantity,
  }));
  // Prices come only from the admin's settings; with none set the order is a quote request and shows no amounts.
  const pricing = cartPricing(priceSettings, priceLines, delivery, { ...(couponCode ? { coupon: couponCode } : {}), ...(giftCard ? { giftCard } : {}) });
  const applyGiftCode = () => {
    const code = giftInput.trim().toUpperCase();
    const found = (priceSettings.giftCards ?? []).find((g) => g.code === code);
    if (!code) { setGiftCard(undefined); setGiftError(""); return; }
    if (!found) { setGiftCard(undefined); setGiftError("That gift card code is not recognised."); return; }
    setGiftCard(found);
    setGiftError("");
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "");
    setBusy(true);
    try {
      if (AUTH_BYPASS) {
        const preview = placePreviewOrder({
          deliveryMethod: delivery, recipientName: get("recipientName"), phone: get("phone"),
          subtotalCents: pricing.subtotalCents, deliveryCents: pricing.deliveryCents, totalCents: pricing.totalCents,
          lines: items.map((i, n) => ({ title: i.projects!.title, size: i.projects!.size, cover: i.projects!.cover_type, pages: i.projects!.page_count, quantity: i.quantity, lineTotalCents: pricing.complete ? (lineUnitCents(priceSettings, priceLines[n]!) ?? 0) * i.quantity : 0 })),
        });
        toast.success(`Preview order ${preview.orderNumber} placed. Nothing was charged. A real order would now wait for payment by transfer.`);
        await cart.refetch();
        navigate({ to: "/orders" });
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
        },
      });
      toast.success(`Order ${result.orderNumber} placed. We will send you our bank details to pay by transfer.`);
      navigate({ to: "/orders" });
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
      <h1 className="text-4xl md:text-5xl">Your cart</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {items.map((item, idx) => {
              const p = item.projects!;
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-4 p-5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{p.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {getSize(p.size)?.name ?? p.size} ·{" "}
                      {getCover(p.cover_type)?.name ?? p.cover_type} · {p.page_count} pages
                      {(p.design as { finish?: string } | null)?.finish ? ` · ${(p.design as { finish: string }).finish === "matte" ? "Matte" : "Gloss"} finish` : ""}
                    </p>
                    {(() => { const n = (p.design as { pages?: unknown[] } | null)?.pages?.length; const note = n ? blankPagesNote(n) : null; return note ? <p className="mt-1 text-xs text-muted-foreground">{note.text} Use Edit design to fill them.</p> : null; })()}
                    <button type="button" className="mt-1 text-sm text-primary hover:underline" onClick={() => run((async () => {
                      // Preview carts point at the browser draft; real ones reload the account copy first.
                      if (!AUTH_BYPASS) await loadAccountProjectIntoDraft(p.id);
                      navigate({ to: "/create", search: {} });
                    })())}>Edit design</button>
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
            <fieldset className="space-y-3">
              <legend className="text-2xl">Delivery</legend>
              {DELIVERY_OPTIONS.map((d) => (
                <label
                  key={d.id}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-4 has-[:checked]:border-primary"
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
              <legend className="text-2xl">Payment</legend>
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-start gap-3 rounded-lg border border-border bg-card p-4 ${m.available ? "cursor-pointer has-[:checked]:border-primary" : "opacity-60"}`}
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

        <aside className="h-fit rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24">
          <h2 className="text-2xl">Order summary</h2>
          {pricing.complete ? (
            <>
              <dl className="mt-4 space-y-2 text-sm">
                <Row label="Subtotal" value={moneyLabel(pricing.subtotalCents)} />
                {pricing.bulkDiscountCents > 0 && <Row label="Bulk discount" value={`- ${moneyLabel(pricing.bulkDiscountCents)}`} />}
                {pricing.couponDiscountCents > 0 && <Row label={`Coupon ${couponCode.toUpperCase()}`} value={`- ${moneyLabel(pricing.couponDiscountCents)}`} />}
                <Row label="Delivery" value={pricing.deliveryCents ? moneyLabel(pricing.deliveryCents) : "Free"} />
                {pricing.giftCardCents > 0 && <Row label="Gift card" value={`- ${moneyLabel(pricing.giftCardCents)}`} />}
                <div className="border-t border-border pt-2">
                  <Row label="Total" value={moneyLabel(pricing.totalCents)} strong />
                </div>
              </dl>
              <div className="mt-4 space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="couponCode">Coupon code</Label>
                  <div className="flex gap-2">
                    <Input id="couponCode" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} autoComplete="off" />
                    <Button type="button" variant="outline" onClick={() => setCouponCode(couponInput.trim())}>Apply coupon</Button>
                  </div>
                  {pricing.couponError && <p role="alert" className="text-sm text-destructive">{pricing.couponError}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="giftCardCode">Gift card code</Label>
                  <div className="flex gap-2">
                    <Input id="giftCardCode" value={giftInput} onChange={(e) => setGiftInput(e.target.value)} autoComplete="off" />
                    <Button type="button" variant="outline" onClick={applyGiftCode}>Apply gift card</Button>
                  </div>
                  {giftError && <p role="alert" className="text-sm text-destructive">{giftError}</p>}
                </div>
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
