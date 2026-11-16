// Product catalogue and pricing. Shared by the storefront (display) and the
// order server function (authoritative totals). All amounts are NAD cents.

export type SizeId = "square-20" | "square-30" | "landscape-a4" | "portrait-a4";
export type CoverId = "softcover" | "hardcover" | "linen";
export type DeliveryId = "courier" | "collect";

export interface BookSize {
  id: SizeId;
  name: string;
  dimensions: string;
  /** width / height of a single page */
  aspect: number;
  basePriceCents: number;
  /** price for every 10 pages above the minimum */
  extraPer10PagesCents: number;
  description: string;
}

export interface CoverType {
  id: CoverId;
  name: string;
  surchargeCents: number;
  description: string;
}

export const MIN_PAGES = 20;
export const MAX_PAGES = 100;
export const PAGE_STEP = 10;
export const PAGE_OPTIONS = Array.from(
  { length: (MAX_PAGES - MIN_PAGES) / PAGE_STEP + 1 },
  (_, i) => MIN_PAGES + i * PAGE_STEP,
);

export const SIZES: BookSize[] = [
  {
    id: "square-20",
    name: "Classic Square",
    dimensions: "20 × 20 cm",
    aspect: 1,
    basePriceCents: 450_00,
    extraPer10PagesCents: 60_00,
    description: "Our most-loved gift size. Perfect for coffee tables and shelves.",
  },
  {
    id: "landscape-a4",
    name: "Landscape A4",
    dimensions: "29.7 × 21 cm",
    aspect: 29.7 / 21,
    basePriceCents: 620_00,
    extraPer10PagesCents: 80_00,
    description: "Wide pages made for landscapes, road trips and panoramas.",
  },
  {
    id: "portrait-a4",
    name: "Portrait A4",
    dimensions: "21 × 29.7 cm",
    aspect: 21 / 29.7,
    basePriceCents: 620_00,
    extraPer10PagesCents: 80_00,
    description: "Tall, elegant pages for portraits and wedding stories.",
  },
  {
    id: "square-30",
    name: "Grand Square",
    dimensions: "30 × 30 cm",
    aspect: 1,
    basePriceCents: 890_00,
    extraPer10PagesCents: 120_00,
    description: "A statement heirloom with generous, gallery-sized pages.",
  },
];

export const COVERS: CoverType[] = [
  {
    id: "softcover",
    name: "Softcover",
    surchargeCents: 0,
    description: "Flexible matte cover with your photo printed edge to edge.",
  },
  {
    id: "hardcover",
    name: "Photo Hardcover",
    surchargeCents: 180_00,
    description: "Rigid, laminated hardcover printed with your cover photo.",
  },
  {
    id: "linen",
    name: "Linen Hardcover",
    surchargeCents: 320_00,
    description: "Hand-finished linen cloth with a framed cover window.",
  },
];

export const DELIVERY_OPTIONS: {
  id: DeliveryId;
  name: string;
  priceCents: number;
  description: string;
}[] = [
  {
    id: "courier",
    name: "Courier delivery (nationwide)",
    priceCents: 120_00,
    description: "Door-to-door anywhere in Namibia, usually 2–4 working days after printing.",
  },
  {
    id: "collect",
    name: "Collect in Windhoek",
    priceCents: 0,
    description: "Collect from our print partner in Windhoek. We'll message you when it's ready.",
  },
];

export const NAMIBIA_REGIONS = [
  "Erongo",
  "Hardap",
  "//Karas",
  "Kavango East",
  "Kavango West",
  "Khomas",
  "Kunene",
  "Ohangwena",
  "Omaheke",
  "Omusati",
  "Oshana",
  "Oshikoto",
  "Otjozondjupa",
  "Zambezi",
] as const;

export const MAX_QUANTITY = 20;

export function getSize(id: string): BookSize | undefined {
  return SIZES.find((s) => s.id === id);
}
export function getCover(id: string): CoverType | undefined {
  return COVERS.find((c) => c.id === id);
}
export function getDelivery(id: string) {
  return DELIVERY_OPTIONS.find((d) => d.id === id);
}

/**
 * Printed page count for a design with `interiorPages` pages: rounded up to the next allowed step
 * (unused pages print blank). Null when the book is too long to print.
 */
export function printedPagesFor(interiorPages: number): number | null {
  if (!Number.isFinite(interiorPages) || interiorPages > MAX_PAGES) return null;
  const pages = Math.max(MIN_PAGES, Math.ceil(interiorPages));
  return MIN_PAGES + Math.ceil((pages - MIN_PAGES) / PAGE_STEP) * PAGE_STEP;
}

export function isValidPageCount(pages: number): boolean {
  return (
    Number.isInteger(pages) &&
    pages >= MIN_PAGES &&
    pages <= MAX_PAGES &&
    (pages - MIN_PAGES) % PAGE_STEP === 0
  );
}

/** Price of a single book in NAD cents. Throws on an invalid configuration. */
export function bookPriceCents(config: { size: string; cover: string; pages: number }): number {
  const size = getSize(config.size);
  const cover = getCover(config.cover);
  if (!size) throw new Error(`Unknown book size: ${config.size}`);
  if (!cover) throw new Error(`Unknown cover type: ${config.cover}`);
  if (!isValidPageCount(config.pages)) throw new Error(`Invalid page count: ${config.pages}`);
  const extraBlocks = (config.pages - MIN_PAGES) / PAGE_STEP;
  return size.basePriceCents + extraBlocks * size.extraPer10PagesCents + cover.surchargeCents;
}

export function startingPriceCents(): number {
  return Math.min(...SIZES.map((s) => s.basePriceCents));
}

export interface PricedLine {
  size: string;
  cover: string;
  pages: number;
  quantity: number;
}

export function orderTotals(lines: PricedLine[], deliveryId: string) {
  const delivery = getDelivery(deliveryId);
  if (!delivery) throw new Error(`Unknown delivery option: ${deliveryId}`);
  const items = lines.map((line) => {
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_QUANTITY) {
      throw new Error(`Invalid quantity: ${line.quantity}`);
    }
    const unit = bookPriceCents(line);
    return { unitPriceCents: unit, lineTotalCents: unit * line.quantity };
  });
  const subtotalCents = items.reduce((sum, i) => sum + i.lineTotalCents, 0);
  const deliveryCents = lines.length === 0 ? 0 : delivery.priceCents;
  return { items, subtotalCents, deliveryCents, totalCents: subtotalCents + deliveryCents };
}

export function formatNAD(cents: number): string {
  const value = cents / 100;
  return `N$ ${value.toLocaleString("en-NA", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Prices below are placeholders until the business confirms them; never show them as real. */
export const PRICES_CONFIRMED = false;
/** While real prices are unconfirmed, the placeholders can be shown as clearly labelled test prices so the whole order flow can be tried. */
export const SHOW_TEST_PRICES = true;
/** True when any price (real or test) is shown. Test prices are flagged on every page by TEST_PRICE_NOTE. */
export const PRICES_SHOWN = PRICES_CONFIRMED || SHOW_TEST_PRICES;
export const IS_TEST_PRICING = PRICES_SHOWN && !PRICES_CONFIRMED;
export const TEST_PRICE_NOTE = "Test prices, not final";
export const PRICE_PENDING = "Price to be confirmed";
export function priceLabel(cents: number): string {
  return PRICES_SHOWN ? formatNAD(cents) : PRICE_PENDING;
}
