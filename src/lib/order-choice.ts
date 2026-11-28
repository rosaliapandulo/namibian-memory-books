// One place that decides the size, cover, finish and copies for an order.
// Order of trust: URL params, then the stored product-page choice, then defaults.
// A value that is not a known, orderable id is ignored and reported in `missing`,
// so the order dialog can open the options only when something needs fixing.
import type { CoverId, SizeId } from "./catalog";
import type { FinishId } from "./shop";

export const DEFAULT_SIZE: SizeId = "square-20";
export const DEFAULT_FINISH: FinishId = "matte";
export const DEFAULT_COVER: CoverId = "hardcover";

const FINISH_IDS: readonly string[] = ["gloss", "matte"];
const COVER_IDS: readonly string[] = ["softcover", "hardcover", "linen"];

export interface RawChoice {
  size?: unknown;
  finish?: unknown;
  cover?: unknown;
  quantity?: unknown;
}

export type ChoiceField = "size" | "finish" | "cover";

export interface ResolvedChoice {
  size: SizeId;
  finish: FinishId;
  cover: CoverId;
  quantity: number;
  /** Fields that were supplied but unusable, so the customer should look at them. */
  missing: ChoiceField[];
}

export function parseStoredChoice(text: string | null): RawChoice | null {
  if (!text) return null;
  try {
    const v: unknown = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as RawChoice) : null;
  } catch {
    return null;
  }
}

export function resolveChoice(input: {
  url?: RawChoice | null | undefined;
  stored?: RawChoice | null | undefined;
  orderable: readonly SizeId[];
  fallbackSize?: SizeId | undefined;
  fallbackCover?: CoverId | undefined;
  maxQuantity?: number;
}): ResolvedChoice {
  const missing: ChoiceField[] = [];
  const sources = [input.url, input.stored];
  const pick = <T extends string>(field: ChoiceField, valid: (v: unknown) => v is T, fallback: T): T => {
    let sawInvalid = false;
    for (const src of sources) {
      const v = src?.[field];
      if (v === undefined || v === null || v === "") continue;
      if (valid(v)) return v;
      sawInvalid = true;
    }
    if (sawInvalid) missing.push(field);
    return fallback;
  };
  const defaultSize = input.fallbackSize && input.orderable.includes(input.fallbackSize) ? input.fallbackSize : input.orderable.includes(DEFAULT_SIZE) ? DEFAULT_SIZE : (input.orderable[0] ?? DEFAULT_SIZE);
  const size = pick("size", (v): v is SizeId => typeof v === "string" && (input.orderable as readonly string[]).includes(v), defaultSize);
  const finish = pick("finish", (v): v is FinishId => typeof v === "string" && FINISH_IDS.includes(v), DEFAULT_FINISH);
  const cover = pick("cover", (v): v is CoverId => typeof v === "string" && COVER_IDS.includes(v), input.fallbackCover ?? DEFAULT_COVER);
  const q = [input.url?.quantity, input.stored?.quantity].find((v) => typeof v === "number" && v >= 1);
  const max = input.maxQuantity ?? 20;
  const quantity = typeof q === "number" ? Math.min(max, Math.floor(q)) : 1;
  return { size, finish, cover, quantity, missing };
}

/** Sizes the editor can print. The rest are hidden and summed up as one "more sizes coming" line. */
export function orderableSizes<T extends { id: SizeId | string }>(sizes: readonly T[], orderable: readonly SizeId[]): { shown: T[]; hiddenCount: number } {
  const shown = sizes.filter((s) => (orderable as readonly string[]).includes(s.id));
  return { shown, hiddenCount: sizes.length - shown.length };
}
