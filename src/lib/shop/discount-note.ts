/**
 * The interim way an order's discounts are kept: a line in the order notes, written by placeOrder:
 *   [Discounts applied: bulk discount 500 cents; coupon SPRING -1000 cents; gift card NMB-AAAA-BBBB-CCCC -2000 cents]
 * Pure helpers to read it (orders list, emails), build it (preview orders) and hide it from the customer's own notes.
 * When the database gets real discount columns this file is the only thing to replace.
 */
export interface OrderDiscounts {
  bulkCents: number;
  coupon?: { code: string; cents: number };
  giftCard?: { code: string; cents: number };
}

const LINE = /\[Discounts applied:([^\]]*)\]/;

const amount = (s: string | undefined): number => {
  const n = Number(s);
  return Number.isInteger(n) && n > 0 ? n : 0;
};

/** The discounts the server stored in the notes, or null when there is no such line (or nothing in it). */
export function parseDiscountNote(notes: string | null | undefined): OrderDiscounts | null {
  const m = typeof notes === "string" ? LINE.exec(notes) : null;
  if (!m) return null;
  let bulkCents = 0;
  let coupon: OrderDiscounts["coupon"];
  let giftCard: OrderDiscounts["giftCard"];
  for (const part of (m[1] ?? "").split(";")) {
    const p = part.trim();
    const bulk = /^bulk discount (\d+) cents$/.exec(p);
    const c = /^coupon (\S+) -?(\d+) cents$/.exec(p);
    const g = /^gift card (\S+) -?(\d+) cents$/.exec(p);
    if (bulk) bulkCents = amount(bulk[1]);
    else if (c && amount(c[2])) coupon = { code: c[1]!, cents: amount(c[2]) };
    else if (g && amount(g[2])) giftCard = { code: g[1]!, cents: amount(g[2]) };
  }
  if (!bulkCents && !coupon && !giftCard) return null;
  return { bulkCents, ...(coupon ? { coupon } : {}), ...(giftCard ? { giftCard } : {}) };
}

/** The same line the server writes, or an empty string when there is nothing to record. */
export function buildDiscountNote(d: OrderDiscounts): string {
  const parts: string[] = [];
  if (d.bulkCents > 0) parts.push(`bulk discount ${d.bulkCents} cents`);
  if (d.coupon && d.coupon.cents > 0) parts.push(`coupon ${d.coupon.code} -${d.coupon.cents} cents`);
  if (d.giftCard && d.giftCard.cents > 0) parts.push(`gift card ${d.giftCard.code} -${d.giftCard.cents} cents`);
  return parts.length ? `[Discounts applied: ${parts.join("; ")}]` : "";
}

/** Labelled amounts (positive cents) in the order the summary shows them. */
export function discountRows(d: OrderDiscounts | null): { label: string; cents: number }[] {
  if (!d) return [];
  return [
    ...(d.bulkCents > 0 ? [{ label: "Bulk discount", cents: d.bulkCents }] : []),
    ...(d.coupon ? [{ label: `Coupon ${d.coupon.code}`, cents: d.coupon.cents }] : []),
    ...(d.giftCard ? [{ label: `Gift card ${d.giftCard.code}`, cents: d.giftCard.cents }] : []),
  ];
}

/** The customer's own words, without the line the shop added. */
export function stripDiscountNote(notes: string | null | undefined): string {
  return typeof notes === "string" ? notes.replace(LINE, "").replace(/\n{2,}/g, "\n").trim() : "";
}
