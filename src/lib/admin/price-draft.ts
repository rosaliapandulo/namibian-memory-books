/** The editable price form (text boxes) and the pure checks around it. Kept out of the component so it can be tested. */
import { COVERS, DELIVERY_OPTIONS } from "@/lib/catalog";
import { FINISHING_MAX_CENTS, PRICE_ROWS, bulkDiscountPercent, cartPricing, lineUnitCents, type PriceSettings } from "@/lib/pricing/pricing-model";
import type { BookKind } from "@/lib/book/trims";
import { centsToRandInput, randInputToCents } from "@/lib/pricing/price-display";

export interface Draft {
  sizes: Record<string, { base: string; extra: string }>;
  covers: Record<string, string>;
  delivery: Record<string, string>;
  tiers: { min: string; percent: string }[];
  /** Finishing service, one flat fee per book, in rand. Empty means the service is not offered as a priced extra. */
  finishing: string;
}

export function toDraft(s: PriceSettings): Draft {
  return {
    sizes: Object.fromEntries(PRICE_ROWS.map((z) => [z.id, { base: centsToRandInput(s.sizes[z.id]?.baseCents), extra: centsToRandInput(s.sizes[z.id]?.extraPer10PagesCents) }])),
    covers: Object.fromEntries(COVERS.map((c) => [c.id, centsToRandInput(s.covers[c.id]?.surchargeCents)])),
    delivery: Object.fromEntries(DELIVERY_OPTIONS.map((d) => [d.id, centsToRandInput(s.delivery[d.id])])),
    tiers: s.bulkTiers.map((t) => ({ min: String(t.minQuantity), percent: String(t.percent) })),
    finishing: centsToRandInput(s.finishingCents),
  };
}

const tierOf = (t: { min: string; percent: string }) => ({ minQuantity: Number(t.min), percent: Number(t.percent) });
const tierOk = (t: { minQuantity: number; percent: number }) => Number.isInteger(t.minQuantity) && t.minQuantity >= 2 && t.percent > 0 && t.percent <= 100;

export function fromDraft(d: Draft, keep: PriceSettings): PriceSettings {
  const sizes: PriceSettings["sizes"] = {};
  for (const [id, v] of Object.entries(d.sizes)) {
    const base = randInputToCents(v.base);
    const extra = randInputToCents(v.extra);
    if (base !== undefined || extra !== undefined) sizes[id] = { ...(base !== undefined ? { baseCents: base } : {}), ...(extra !== undefined ? { extraPer10PagesCents: extra } : {}) };
  }
  const covers: PriceSettings["covers"] = {};
  for (const [id, v] of Object.entries(d.covers)) { const c = randInputToCents(v); if (c !== undefined) covers[id] = { surchargeCents: c }; }
  const delivery: PriceSettings["delivery"] = {};
  for (const [id, v] of Object.entries(d.delivery)) { const c = randInputToCents(v); if (c !== undefined) delivery[id] = c; }
  const bulkTiers = d.tiers.map(tierOf).filter(tierOk);
  const { finishingCents: _old, ...rest } = keep;
  const finishing = randInputToCents(d.finishing);
  return { ...rest, sizes, covers, delivery, bulkTiers, ...(finishing !== undefined && finishing <= FINISHING_MAX_CENTS ? { finishingCents: finishing } : {}) };
}

export interface Check { level: "warning" | "error"; message: string }

const blank = (t: string) => t.trim() === "";

/** Plain-language problems with the form. Errors mean "this box is ignored when saved"; warnings mean "customers still see no price". */
export function validateDraft(d: Draft): Check[] {
  const out: Check[] = [];
  const bad = (label: string, t: string) => {
    if (!blank(t) && randInputToCents(t) === undefined) out.push({ level: "error", message: `${label}: "${t}" is not an amount. Use digits only, for example 450 or 12.50. It is ignored when you save.` });
  };
  for (const z of PRICE_ROWS) {
    const v = d.sizes[z.id]!;
    bad(`${z.label} base price`, v.base);
    bad(`${z.label} extra per 10 pages`, v.extra);
    if (blank(v.base) && randInputToCents(v.extra) !== undefined) out.push({ level: "warning", message: `${z.label}: the extra per 10 pages does not count until a base price is set.` });
  }
  for (const c of COVERS) bad(`${c.name} extra charge`, d.covers[c.id]!);
  for (const o of DELIVERY_OPTIONS) bad(`${o.name} price`, d.delivery[o.id]!);
  bad("Finishing service", d.finishing);
  if (randInputToCents(d.finishing) !== undefined && randInputToCents(d.finishing)! > FINISHING_MAX_CENTS) out.push({ level: "error", message: `Finishing service: N$ ${FINISHING_MAX_CENTS / 100} is the most we accept for one book. It is ignored when you save.` });
  const anyBase = PRICE_ROWS.some((z) => randInputToCents(d.sizes[z.id]!.base) !== undefined);
  const anyCover = COVERS.some((c) => randInputToCents(d.covers[c.id]!) !== undefined);
  if (anyCover && !anyBase) out.push({ level: "warning", message: "A cover charge is set but no book size has a base price, so customers still see no prices." });
  if (anyBase) {
    for (const c of COVERS) if (blank(d.covers[c.id]!)) out.push({ level: "warning", message: `${c.name} has no extra charge entered. Enter 0 if it costs nothing, otherwise books with this cover show no price.` });
    for (const o of DELIVERY_OPTIONS) if (blank(d.delivery[o.id]!)) out.push({ level: "warning", message: `${o.name} has no price entered. Enter 0 if it is free, otherwise customers cannot see a total with it.` });
  } else if (randInputToCents(d.finishing) !== undefined) {
    out.push({ level: "warning", message: "Finishing service has a price but no book size does, so customers still see no prices." });
  }
  d.tiers.forEach((t, i) => {
    if (!tierOk(tierOf(t))) out.push({ level: "error", message: `Tier ${i + 1}: use a whole number of books from 2 up, and a percent between 1 and 100. It is skipped when you save.` });
  });
  return out;
}

export interface Preview {
  /** false when some part of the price is not set: customers see no price */
  complete: boolean;
  unitCents: number | null;
  quantity: number;
  bulkPercent: number;
  subtotalCents: number;
  bulkDiscountCents: number;
  deliveryCents: number;
  totalCents: number;
  /** The finishing fee for one book, shown as an optional extra; null when not set. */
  finishingCents: number | null;
}

/** What a customer would see for one line, using the shop's own price functions. */
export function previewFor(s: PriceSettings, pick: { size: string; cover: string; pages: number; quantity: number; delivery: string; kind?: BookKind | undefined }): Preview {
  const unitCents = lineUnitCents(s, pick);
  const p = cartPricing(s, [{ size: pick.size, cover: pick.cover, pages: pick.pages, quantity: pick.quantity, kind: pick.kind }], pick.delivery);
  return {
    complete: p.complete,
    unitCents,
    quantity: pick.quantity,
    bulkPercent: bulkDiscountPercent(s.bulkTiers, pick.quantity),
    subtotalCents: p.subtotalCents,
    bulkDiscountCents: p.bulkDiscountCents,
    deliveryCents: p.deliveryCents,
    totalCents: p.totalCents,
    finishingCents: typeof s.finishingCents === "number" ? s.finishingCents : null,
  };
}
