/**
 * Prices an order from the shared server price document, and checks the coupon and gift card again on the server.
 * Returns null when the admin has not set prices yet (the caller keeps recording zero totals, as before).
 */
import { cartPricing, hasAnyPrice, lineUnitCents, type CartPricing, type PriceLine, type PriceSettings } from "@/lib/pricing/pricing-model";
import { migratePriceSettings, SETTINGS_VERSION } from "@/lib/pricing/price-store";
import { toCardForPricing, type ShopStore } from "./store.server";
import { buildFinishingNote } from "./finishing-note";

export interface PricedOrder {
  pricing: CartPricing;
  unitCents: number[];
  couponCode: string | null;
  giftCardCode: string | null;
  /** One line for the order notes so the discount is visible to whoever handles the order. */
  note: string;
  /** The notes line for the finishing service: the fee when the shop has a price, a plain request when it has none, empty when nobody asked. */
  finishingNote: string;
}

export class OrderPricingError extends Error {}

export async function priceOrder(
  store: ShopStore,
  lines: PriceLine[],
  deliveryId: string,
  opts: { coupon?: string; giftCardCode?: string; now?: Date; /** Books that asked for the finishing service; the fee is worked out here from the shared prices. */ finishingBooks?: number } = {},
): Promise<PricedOrder | null> {
  const row = await store.getPrices();
  if (!row) return null;
  const base: PriceSettings = migratePriceSettings({ version: SETTINGS_VERSION, settings: row.settings });
  if (!hasAnyPrice(base)) return null;

  const couponInput = opts.coupon?.trim() ?? "";
  const stored = couponInput ? await store.getCoupon(couponInput) : null;
  if (couponInput && !stored) throw new OrderPricingError("That coupon code is not recognised.");
  if (stored && stored.maxUses !== null && stored.uses >= stored.maxUses) throw new OrderPricingError("That coupon code has been used up.");
  const cardInput = opts.giftCardCode?.trim() ?? "";
  const card = cardInput ? await store.getGiftCard(cardInput) : null;
  if (cardInput && (!card || !card.active || card.balanceCents <= 0)) throw new OrderPricingError("That gift card is not valid.");

  const settings: PriceSettings = { ...base, coupons: stored ? [stored] : [] };
  const pricing = cartPricing(settings, lines, deliveryId, { ...(couponInput ? { coupon: couponInput } : {}), ...(card ? { giftCard: toCardForPricing(card) } : {}), ...(opts.finishingBooks ? { finishingBooks: opts.finishingBooks } : {}) }, opts.now);
  if (!pricing.complete) return null; // some part has no price yet: same as no prices
  if (pricing.couponError) throw new OrderPricingError(pricing.couponError);

  const parts: string[] = [];
  if (pricing.bulkDiscountCents) parts.push(`bulk discount ${pricing.bulkDiscountCents} cents`);
  if (stored) parts.push(`coupon ${stored.code} -${pricing.couponDiscountCents} cents`);
  if (card) parts.push(`gift card ${card.code} -${pricing.giftCardCents} cents`);
  return {
    pricing,
    unitCents: lines.map((l) => lineUnitCents(settings, l) as number),
    couponCode: stored?.code ?? null,
    giftCardCode: card?.code ?? null,
    note: parts.length ? `[Discounts applied: ${parts.join("; ")}]` : "",
    finishingNote: buildFinishingNote({ books: Math.min(opts.finishingBooks ?? 0, lines.length), cents: typeof settings.finishingCents === "number" ? pricing.finishingCents : null }),
  };
}

/** Counts the coupon use and takes the gift card amount, atomically per item. Throws when either has run out meanwhile. */
export async function redeemOrderDiscounts(store: ShopStore, priced: PricedOrder, orderRef: string): Promise<void> {
  if (priced.couponCode && priced.pricing.couponDiscountCents > 0) {
    const r = await store.redeemCoupon(priced.couponCode, orderRef);
    if (!r.ok) throw new OrderPricingError(r.reason);
  }
  if (priced.giftCardCode && priced.pricing.giftCardCents > 0) {
    const r = await store.redeemGiftCard(priced.giftCardCode, priced.pricing.giftCardCents, orderRef);
    if (!r.ok) throw new OrderPricingError(r.reason);
  }
}
