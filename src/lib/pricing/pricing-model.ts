/**
 * Admin-managed pricing: sizes, covers, delivery, bulk tiers, coupons and gift cards.
 * Pure functions only. Where the settings are stored (browser now, a Lovable-created table later)
 * is decided in price-store.ts. With no admin price entered, every function answers "no price"
 * (null / complete: false) so the site shows no prices at all.
 */
import { MIN_PAGES, PAGE_STEP } from "@/lib/catalog";
import { randomCode } from "@/lib/random-code";

export interface SizePrice { baseCents?: number; extraPer10PagesCents?: number }
export interface CoverPrice { surchargeCents?: number }
export interface BulkTier { minQuantity: number; percent: number }
export interface Coupon {
  code: string;
  kind: "percent" | "fixed";
  /** percent (0-100) or cents */
  value: number;
  active: boolean;
  startsAt?: string;
  endsAt?: string;
}
export interface GiftCard { code: string; balanceCents: number }

export interface PriceSettings {
  sizes: Record<string, SizePrice>;
  covers: Record<string, CoverPrice>;
  delivery: Record<string, number | undefined>;
  bulkTiers: BulkTier[];
  coupons: Coupon[];
  /** Amounts an admin offers as ready-made gift cards, in cents. */
  giftCardAmountsCents: number[];
  /** Gift cards the admin has issued; a customer redeems one by typing its code. */
  giftCards?: GiftCard[];
}

export const EMPTY_PRICE_SETTINGS: PriceSettings = {
  sizes: {},
  covers: {},
  delivery: {},
  bulkTiers: [],
  coupons: [],
  giftCardAmountsCents: [],
};

export function hasAnyPrice(s: PriceSettings): boolean {
  return Object.values(s.sizes).some((p) => typeof p.baseCents === "number");
}

export interface PriceLine { size: string; cover: string; pages: number; quantity: number }

/** Unit price in cents, or null when the admin has not entered every part of it. */
export function lineUnitCents(s: PriceSettings, line: Pick<PriceLine, "size" | "cover" | "pages">): number | null {
  const size = s.sizes[line.size];
  const cover = s.covers[line.cover];
  if (typeof size?.baseCents !== "number" || typeof cover?.surchargeCents !== "number") return null;
  const blocks = Math.max(0, Math.round((line.pages - MIN_PAGES) / PAGE_STEP));
  return size.baseCents + blocks * (size.extraPer10PagesCents ?? 0) + cover.surchargeCents;
}

export function bulkDiscountPercent(tiers: BulkTier[], quantity: number): number {
  return tiers.filter((t) => quantity >= t.minQuantity).reduce((best, t) => Math.max(best, t.percent), 0);
}

export type CouponResult = { ok: true; code: string; discountCents: number } | { ok: false; reason: string };

export function applyCoupon(coupons: Coupon[], input: string, amountCents: number, now = new Date()): CouponResult {
  const code = input.trim().toUpperCase();
  const c = coupons.find((x) => x.code.toUpperCase() === code);
  if (!c) return { ok: false, reason: "That code is not recognised." };
  if (!c.active) return { ok: false, reason: "That code is no longer active." };
  if (c.startsAt && now < new Date(c.startsAt)) return { ok: false, reason: "That code is not active yet." };
  if (c.endsAt && now > new Date(c.endsAt)) return { ok: false, reason: "That code has expired." };
  const raw = c.kind === "percent" ? Math.round((amountCents * c.value) / 100) : c.value;
  return { ok: true, code: c.code.toUpperCase(), discountCents: Math.max(0, Math.min(raw, amountCents)) };
}

/** Gift cards are redeemable credit, so the codes come from the secure generator by default. */
export function newGiftCardCode(random?: () => number): string {
  return `NMB-${randomCode(4, random)}-${randomCode(4, random)}-${randomCode(4, random)}`;
}

export function applyGiftCard(card: GiftCard, dueCents: number): { usedCents: number; remainingCents: number } {
  const usedCents = Math.max(0, Math.min(card.balanceCents, dueCents));
  return { usedCents, remainingCents: card.balanceCents - usedCents };
}

export interface CartPricing {
  /** false when any part of any line has no admin price; show no prices then */
  complete: boolean;
  subtotalCents: number;
  bulkDiscountCents: number;
  couponDiscountCents: number;
  couponError?: string;
  deliveryCents: number;
  giftCardCents: number;
  totalCents: number;
}

/** Order: subtotal, bulk discount, coupon on the discounted amount, delivery, then gift card on the total. */
export function cartPricing(
  s: PriceSettings,
  lines: PriceLine[],
  deliveryId: string,
  opts: { coupon?: string; giftCard?: GiftCard } = {},
  now = new Date(),
): CartPricing {
  const zero: CartPricing = { complete: false, subtotalCents: 0, bulkDiscountCents: 0, couponDiscountCents: 0, deliveryCents: 0, giftCardCents: 0, totalCents: 0 };
  const units = lines.map((l) => lineUnitCents(s, l));
  const delivery = s.delivery[deliveryId];
  if (units.some((u) => u === null) || typeof delivery !== "number") return zero;
  const subtotalCents = lines.reduce((sum, l, i) => sum + (units[i] as number) * l.quantity, 0);
  const quantity = lines.reduce((n, l) => n + l.quantity, 0);
  const bulkDiscountCents = Math.round((subtotalCents * bulkDiscountPercent(s.bulkTiers, quantity)) / 100);
  const afterBulk = subtotalCents - bulkDiscountCents;
  let couponDiscountCents = 0;
  let couponError: string | undefined;
  if (opts.coupon) {
    const r = applyCoupon(s.coupons, opts.coupon, afterBulk, now);
    if (r.ok) couponDiscountCents = r.discountCents;
    else couponError = r.reason;
  }
  const deliveryCents = lines.length === 0 ? 0 : delivery;
  const beforeGift = afterBulk - couponDiscountCents + deliveryCents;
  const giftCardCents = opts.giftCard ? applyGiftCard(opts.giftCard, beforeGift).usedCents : 0;
  return { complete: true, subtotalCents, bulkDiscountCents, couponDiscountCents, ...(couponError ? { couponError } : {}), deliveryCents, giftCardCents, totalCents: beforeGift - giftCardCents };
}
