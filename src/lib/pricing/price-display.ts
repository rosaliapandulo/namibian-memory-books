/** Turns price settings into the text the shop shows. Every label is null until the admin has set that price. */
import { COVERS, DELIVERY_OPTIONS, SIZES, formatNAD } from "@/lib/catalog";
import { lineUnitCents, type PriceSettings } from "./pricing-model";
import type { BookKind } from "@/lib/book/trims";

export const moneyLabel = (cents: number): string => formatNAD(cents);

/** "450" or "12.50" for a rand input box; empty when unset. */
export function centsToRandInput(cents: number | undefined): string {
  if (typeof cents !== "number") return "";
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

/** Rand text to cents; undefined for empty, non-numeric or negative input. */
export function randInputToCents(text: string): number | undefined {
  const t = text.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return undefined;
  return Math.round(Number(t) * 100);
}

/** The old placeholder prices from the catalogue, for trying the shop out. */
export function testPriceSettings(): PriceSettings {
  return {
    // Only sizes with a placeholder price (the new children's sizes have none: the admin enters them).
    sizes: Object.fromEntries(SIZES.filter((s) => typeof s.basePriceCents === "number").map((s) => [s.id, { baseCents: s.basePriceCents!, ...(typeof s.extraPer10PagesCents === "number" ? { extraPer10PagesCents: s.extraPer10PagesCents } : {}) }])),
    covers: Object.fromEntries(COVERS.map((c) => [c.id, { surchargeCents: c.surchargeCents }])),
    delivery: Object.fromEntries(DELIVERY_OPTIONS.map((d) => [d.id, d.priceCents])),
    bulkTiers: [],
    coupons: [],
    giftCardAmountsCents: [],
  };
}

export function bookPriceLabel(s: PriceSettings, line: { size: string; cover: string; pages: number; kind?: BookKind | undefined }, quantity = 1): string | null {
  const unit = lineUnitCents(s, line);
  return unit === null ? null : moneyLabel(unit * quantity);
}

export function deliveryPriceLabel(s: PriceSettings, id: string): string | null {
  const c = s.delivery[id];
  return typeof c !== "number" ? null : c === 0 ? "Free" : moneyLabel(c);
}

export function coverSurchargeLabel(s: PriceSettings, id: string): string | null {
  const c = s.covers[id]?.surchargeCents;
  return typeof c !== "number" ? null : c === 0 ? "Included" : `+ ${moneyLabel(c)}`;
}

export function startingPriceLabel(s: PriceSettings): string | null {
  const bases = Object.values(s.sizes).map((p) => p.baseCents).filter((n): n is number => typeof n === "number");
  return bases.length ? `From ${moneyLabel(Math.min(...bases))}` : null;
}
