import { describe, expect, it } from "vitest";
import { priceLabel, PRICES_CONFIRMED } from "./catalog";
import { EFT_DETAILS, isAvailablePaymentMethod } from "./payments/methods";

describe("no invented business information", () => {
  it("shows prices as to be confirmed until real prices are set", () => {
    expect(PRICES_CONFIRMED).toBe(false);
    expect(priceLabel(45000)).toBe("Price to be confirmed");
  });
  it("has no placeholder bank details and refuses EFT orders", () => {
    expect(EFT_DETAILS.accountNumber).toBe("");
    expect(isAvailablePaymentMethod("eft")).toBe(false);
  });
});
