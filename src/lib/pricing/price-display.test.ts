import { describe, expect, it } from "vitest";
import { EMPTY_PRICE_SETTINGS } from "./pricing-model";
import { migratePriceSettings } from "./price-store";
import {
  centsToRandInput, randInputToCents, testPriceSettings,
  bookPriceLabel, deliveryPriceLabel, coverSurchargeLabel, startingPriceLabel, moneyLabel,
} from "./price-display";

describe("rand input helpers", () => {
  it("converts between rand text and cents", () => {
    expect(randInputToCents("450")).toBe(45000);
    expect(randInputToCents(" 12.5 ")).toBe(1250);
    expect(randInputToCents("")).toBeUndefined();
    expect(randInputToCents("abc")).toBeUndefined();
    expect(randInputToCents("-3")).toBeUndefined();
    expect(centsToRandInput(45000)).toBe("450");
    expect(centsToRandInput(1250)).toBe("12.50");
    expect(centsToRandInput(undefined)).toBe("");
  });
});

describe("test prices from the catalogue placeholders", () => {
  it("fills sizes, covers and delivery", () => {
    const s = testPriceSettings();
    expect(s.sizes["square-20"]).toEqual({ baseCents: 45000, extraPer10PagesCents: 6000 });
    expect(s.covers["hardcover"]).toEqual({ surchargeCents: 18000 });
    expect(s.delivery["collect"]).toBe(0);
    expect(s.delivery["courier"]).toBe(12000);
  });
});

describe("price labels show nothing until a price is set", () => {
  const line = { size: "square-20", cover: "softcover", pages: 20 };
  it("returns null for empty settings", () => {
    expect(bookPriceLabel(EMPTY_PRICE_SETTINGS, line)).toBeNull();
    expect(deliveryPriceLabel(EMPTY_PRICE_SETTINGS, "courier")).toBeNull();
    expect(coverSurchargeLabel(EMPTY_PRICE_SETTINGS, "linen")).toBeNull();
    expect(startingPriceLabel(EMPTY_PRICE_SETTINGS)).toBeNull();
  });
  it("formats once set", () => {
    const s = testPriceSettings();
    expect(bookPriceLabel(s, line)).toBe("N$ 450");
    expect(deliveryPriceLabel(s, "collect")).toBe("Free");
    expect(deliveryPriceLabel(s, "courier")).toBe("N$ 120");
    expect(coverSurchargeLabel(s, "softcover")).toBe("Included");
    expect(coverSurchargeLabel(s, "linen")).toBe("+ N$ 320");
    expect(startingPriceLabel(s)).toBe("From N$ 450");
    expect(moneyLabel(1250)).toBe("N$ 12.50");
  });
});

describe("issued gift cards are kept in the settings", () => {
  it("survives migration and is absent when empty", () => {
    const s = migratePriceSettings({ version: 1, settings: { giftCards: [{ code: "nmb-abcd", balanceCents: 5000 }, { code: "", balanceCents: 1 }] } });
    expect(s.giftCards).toEqual([{ code: "NMB-ABCD", balanceCents: 5000 }]);
    expect(migratePriceSettings(undefined)).toEqual(EMPTY_PRICE_SETTINGS);
  });
});
