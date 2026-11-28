import { describe, expect, it } from "vitest";
import { POPULAR_BOOKS, SHOP_PRODUCTS } from "@/lib/shop";
import { SIZES } from "@/lib/catalog";
import * as shop from "@/lib/shop";

describe("storefront copy", () => {
  it("has no best-seller or premium badges or phrases", () => {
    for (const p of SHOP_PRODUCTS) {
      expect(p.badge).toBeUndefined();
      expect(p.short).not.toMatch(/best seller/i);
    }
    expect(SIZES.map((s) => s.description).join(" ")).not.toMatch(/most-loved/i);
  });
  it("keeps the popular books order", () => {
    expect(POPULAR_BOOKS.map((p) => p.slug)).toEqual(["photo-hardcover-book", "softcover-photo-book", "wedding-photo-book", "travel-photo-book"]);
  });
  it("no longer exports a countdown", () => {
    expect("COUNTDOWN" in shop).toBe(false);
  });
});
