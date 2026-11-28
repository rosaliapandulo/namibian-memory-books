import type { Coupon } from "@/lib/pricing/pricing-model";
import { randInputToCents } from "@/lib/pricing/price-display";

export interface CouponInput { code: string; kind: Coupon["kind"]; value: string; startsAt: string; endsAt: string }
export type CouponErrors = Partial<Record<"code" | "value" | "dates", string>>;

/** Plain-language problems with the new-coupon form; an empty object means it is fine. */
export function validateCoupon(i: CouponInput, existing: Coupon[] = []): CouponErrors {
  const e: CouponErrors = {};
  const code = i.code.trim().toUpperCase();
  if (!code) e.code = "Type a code, for example SPRING10.";
  else if (!/^[A-Z0-9_-]{3,20}$/.test(code)) e.code = "Use 3 to 20 letters or numbers. Dashes are fine, spaces are not.";
  else if (existing.some((c) => c.code === code)) e.code = "A coupon with this code exists. Adding it again replaces the old one.";
  if (i.kind === "percent") {
    const n = Number(i.value);
    if (!i.value.trim() || !Number.isFinite(n) || n <= 0 || n > 100) e.value = "Enter a percent between 1 and 100.";
  } else if (!randInputToCents(i.value)) {
    e.value = "Enter an amount in N$, for example 50 or 12.50.";
  }
  if (i.startsAt && i.endsAt && i.endsAt < i.startsAt) e.dates = "The end date is before the start date.";
  return e;
}

/** Everything except the "replaces the old one" note stops the coupon being added. */
export function blockingErrors(e: CouponErrors): string[] {
  return Object.values(e).filter((v): v is string => !!v && !/replaces the old one/.test(v));
}

/** "today", "tomorrow", "in 3 days", "2 days ago" for a date (YYYY-MM-DD or ISO). */
export function relativeDay(date: string, now: Date = new Date()): string {
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const target = new Date(date.length === 10 ? `${date}T00:00:00` : date);
  const diff = Math.round((day(target) - day(now)) / 86_400_000);
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff === -1) return "yesterday";
  return diff > 0 ? `in ${diff} days` : `${-diff} days ago`;
}
