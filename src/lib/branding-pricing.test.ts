import { describe, expect, it } from "vitest";
import { priceLabel, PRICES_CONFIRMED, IS_TEST_PRICING, TEST_PRICE_NOTE, SHOW_TEST_PRICES } from "./catalog";
import { EFT_DETAILS, isAvailablePaymentMethod } from "./payments/methods";

describe("no invented business information", () => {
  it("never treats the placeholder prices as confirmed", () => {
    expect(PRICES_CONFIRMED).toBe(false);
  });
  it("shows placeholder prices only as labelled test prices", () => {
    expect(SHOW_TEST_PRICES).toBe(true);
    expect(IS_TEST_PRICING).toBe(true);
    expect(TEST_PRICE_NOTE).toMatch(/test/i);
    expect(priceLabel(45000)).toBe("N$ 450");
  });
  it("has no placeholder bank details; EFT orders are accepted and wait for payment", () => {
    for (const v of Object.values({ ...EFT_DETAILS, configured: "" })) expect(v).toBe("");
    expect(EFT_DETAILS.configured).toBe(false);
    expect(isAvailablePaymentMethod("eft")).toBe(true);
    expect(isAvailablePaymentMethod("online")).toBe(false);
  });
});
