/**
 * Admin-managed pricing: sizes, covers, delivery, bulk tiers, coupons and gift cards.
 * Pure functions only. Where the settings are stored (browser now, a Lovable-created table later)
 * is decided in price-store.ts. With no admin price entered, every function answers "no price"
 * (null / complete: false) so the site shows no prices at all.
 */
import { SIZES, type BookSize } from "@/lib/catalog";
import { PAGE_COUNTS, resolveKind, trimById, type BookKind } from "@/lib/book/trims";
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
  /**
   * Finishing service: one flat fee per book (not per copy) when the shop finishes the layout for the customer.
   * Unset means the service is not offered as a priced extra (customers are told to ask for a quote).
   */
  finishingCents?: number;
}

/** The largest finishing fee the shop accepts, N$ 10 000 in cents: a sanity limit against typing mistakes. */
export const FINISHING_MAX_CENTS = 1_000_000;

/** The fee for this many finishing requests (one per book), or null when the admin has set no finishing price. */
export function finishingFeeCents(s: PriceSettings, books: number): number | null {
  if (typeof s.finishingCents !== "number") return null;
  return Math.max(0, Math.floor(books)) * s.finishingCents;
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

export interface PriceLine { size: string; cover: string; pages: number; quantity: number; kind?: BookKind | undefined }

/**
 * The key of a price row in `PriceSettings.sizes`. Photo books use the size id (so every saved price stays valid).
 * A children's book on a size that also makes photo books gets its own row, `<size id>:children`, because it starts at 12 pages.
 * A size that only makes children's books uses the plain size id.
 */
export function priceRowId(size: string, kind: BookKind = resolveKind(size)): string {
  return kind === "children" && trimById(size).id === size && trimById(size).kinds.includes("photo") ? `${size}:children` : size;
}

export interface PriceRow { id: string; size: BookSize; kind: BookKind; /** Page count the base price covers. */ minPages: number; label: string }

/** Every price the admin can set, one row per size and kind. Empty = "quote" until the admin enters it. */
export const PRICE_ROWS: PriceRow[] = SIZES.flatMap((size) => (["photo", "children"] as const)
  .filter((kind) => size.kinds.includes(kind))
  .map((kind): PriceRow => ({
    id: priceRowId(size.id, kind), size, kind, minPages: PAGE_COUNTS[kind][0]!,
    label: kind === "children" ? `${size.name}, children's book` : size.name,
  })));

/**
 * Unit price in cents, or null when the admin has not entered every part of it.
 * Photo books add the "extra per 10 pages" for each block of 10 above 20 pages. A children's book adds it in proportion
 * to the pages above 12 (16 pages = 4/10 of one extra, 24 = 12/10, 32 = 2 extras), rounded to a cent.
 */
export function lineUnitCents(s: PriceSettings, line: Pick<PriceLine, "size" | "cover" | "pages"> & { kind?: BookKind | undefined }): number | null {
  const kind = line.kind ?? resolveKind(line.size);
  const size = s.sizes[priceRowId(line.size, kind)];
  const cover = s.covers[line.cover];
  if (typeof size?.baseCents !== "number" || typeof cover?.surchargeCents !== "number") return null;
  const tens = Math.max(0, (line.pages - PAGE_COUNTS[kind][0]!) / 10);
  return size.baseCents + Math.round((kind === "photo" ? Math.round(tens) : tens) * (size.extraPer10PagesCents ?? 0)) + cover.surchargeCents;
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
  /** Finishing service fee, a separate line. 0 when not requested or when the shop has no finishing price. */
  finishingCents: number;
  deliveryCents: number;
  giftCardCents: number;
  totalCents: number;
}

/**
 * Order: subtotal, bulk discount, coupon on the discounted amount, finishing service, delivery, then gift card on the total.
 * The finishing fee is a service, not a book: bulk tiers and coupons never reduce it, a gift card can pay it.
 * `finishingBooks` is how many books in the cart asked for it (one fee each, whatever the number of copies).
 */
export function cartPricing(
  s: PriceSettings,
  lines: PriceLine[],
  deliveryId: string,
  opts: { coupon?: string; giftCard?: GiftCard; finishingBooks?: number } = {},
  now = new Date(),
): CartPricing {
  const zero: CartPricing = { complete: false, subtotalCents: 0, bulkDiscountCents: 0, couponDiscountCents: 0, finishingCents: 0, deliveryCents: 0, giftCardCents: 0, totalCents: 0 };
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
  const finishingCents = lines.length === 0 ? 0 : (finishingFeeCents(s, Math.min(opts.finishingBooks ?? 0, lines.length)) ?? 0);
  const beforeGift = afterBulk - couponDiscountCents + finishingCents + deliveryCents;
  const giftCardCents = opts.giftCard ? applyGiftCard(opts.giftCard, beforeGift).usedCents : 0;
  return { complete: true, subtotalCents, bulkDiscountCents, couponDiscountCents, ...(couponError ? { couponError } : {}), finishingCents, deliveryCents, giftCardCents, totalCents: beforeGift - giftCardCents };
}
