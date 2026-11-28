import { describe, expect, it } from "vitest";
import { fromDraft, previewFor, toDraft, validateDraft } from "./price-draft";
import { EMPTY_PRICE_SETTINGS } from "@/lib/pricing/pricing-model";
import { testPriceSettings } from "@/lib/pricing/price-display";

describe("validateDraft", () => {
  it("is quiet for an empty form", () => {
    expect(validateDraft(toDraft(EMPTY_PRICE_SETTINGS))).toEqual([]);
  });
  it("warns when extras are set without a base price", () => {
    const d = toDraft(EMPTY_PRICE_SETTINGS);
    d.sizes["square-20"] = { base: "", extra: "60" };
    expect(validateDraft(d).map((c) => c.message).join(" ")).toMatch(/Classic Square: the extra per 10 pages does not count/);
  });
  it("warns when a cover charge exists but no size has a price", () => {
    const d = toDraft(EMPTY_PRICE_SETTINGS);
    d.covers["hardcover"] = "180";
    expect(validateDraft(d).some((c) => /no book size has a base price/.test(c.message))).toBe(true);
  });
  it("reports a non-numeric amount as an error", () => {
    const d = toDraft(EMPTY_PRICE_SETTINGS);
    d.sizes["square-20"] = { base: "abc", extra: "" };
    expect(validateDraft(d)[0]).toMatchObject({ level: "error" });
  });
  it("warns about blank covers and delivery once a base price exists, and flags a bad tier", () => {
    const d = toDraft(EMPTY_PRICE_SETTINGS);
    d.sizes["square-20"] = { base: "450", extra: "" };
    d.tiers = [{ min: "1", percent: "10" }];
    const text = validateDraft(d).map((c) => c.message).join("|");
    expect(text).toMatch(/Softcover has no extra charge entered/);
    expect(text).toMatch(/Collect in Windhoek has no price entered/);
    expect(text).toMatch(/Tier 1/);
  });
  it("round trips test prices with no warnings", () => {
    const s = testPriceSettings();
    expect(validateDraft(toDraft(s))).toEqual([]);
    expect(fromDraft(toDraft(s), s).sizes).toEqual(s.sizes);
  });
});

describe("previewFor", () => {
  const pick = { size: "square-20", cover: "softcover", pages: 20, quantity: 1, delivery: "collect" };
  it("is incomplete with no prices", () => {
    expect(previewFor(EMPTY_PRICE_SETTINGS, pick)).toMatchObject({ complete: false, unitCents: null });
  });
  it("uses the real pricing functions with a bulk discount", () => {
    const s = { ...testPriceSettings(), bulkTiers: [{ minQuantity: 2, percent: 10 }] };
    const p = previewFor(s, { ...pick, quantity: 2 });
    expect(p.complete).toBe(true);
    expect(p.unitCents).toBe(45000);
    expect(p.bulkPercent).toBe(10);
    expect(p.bulkDiscountCents).toBe(9000);
    expect(p.totalCents).toBe(81000);
  });
});

describe("finishing service price in the form", () => {
  it("is empty (not offered) until the admin types an amount", () => {
    expect(toDraft(EMPTY_PRICE_SETTINGS).finishing).toBe("");
    expect(fromDraft(toDraft(EMPTY_PRICE_SETTINGS), EMPTY_PRICE_SETTINGS)).not.toHaveProperty("finishingCents");
  });
  it("round trips an amount in rand", () => {
    const d = { ...toDraft(EMPTY_PRICE_SETTINGS), finishing: "250" };
    const s = fromDraft(d, EMPTY_PRICE_SETTINGS);
    expect(s.finishingCents).toBe(25000);
    expect(toDraft(s).finishing).toBe("250");
  });
  it("clearing the box removes the price", () => {
    const d = { ...toDraft({ ...EMPTY_PRICE_SETTINGS, finishingCents: 25000 }), finishing: "" };
    expect(fromDraft(d, { ...EMPTY_PRICE_SETTINGS, finishingCents: 25000 })).not.toHaveProperty("finishingCents");
  });
  it("flags a bad or too large amount and says it is ignored", () => {
    const bad = validateDraft({ ...toDraft(EMPTY_PRICE_SETTINGS), finishing: "abc" });
    expect(bad[0]).toMatchObject({ level: "error" });
    expect(bad[0]!.message).toMatch(/Finishing service/);
    const big = validateDraft({ ...toDraft(EMPTY_PRICE_SETTINGS), finishing: "999999" });
    expect(big[0]).toMatchObject({ level: "error" });
    expect(fromDraft({ ...toDraft(EMPTY_PRICE_SETTINGS), finishing: "999999" }, EMPTY_PRICE_SETTINGS)).not.toHaveProperty("finishingCents");
  });
  it("warns when it is set but no book has a price, since customers see nothing yet", () => {
    const w = validateDraft({ ...toDraft(EMPTY_PRICE_SETTINGS), finishing: "250" });
    expect(w.some((c) => c.level === "warning" && /Finishing service/.test(c.message))).toBe(true);
  });
});
