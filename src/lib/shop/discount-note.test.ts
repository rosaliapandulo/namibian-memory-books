import { describe, expect, it } from "vitest";
import { buildDiscountNote, discountRows, parseDiscountNote, stripDiscountNote } from "./discount-note";

describe("discount note", () => {
  it("reads the line the server writes", () => {
    const note = "Please wrap it\n[Discounts applied: bulk discount 500 cents; coupon SPRING -1000 cents; gift card NMB-AAAA-BBBB-CCCC -2000 cents]";
    expect(parseDiscountNote(note)).toEqual({
      bulkCents: 500,
      coupon: { code: "SPRING", cents: 1000 },
      giftCard: { code: "NMB-AAAA-BBBB-CCCC", cents: 2000 },
    });
  });

  it("reads a note with only one part", () => {
    expect(parseDiscountNote("[Discounts applied: coupon A1 -250 cents]")).toEqual({ bulkCents: 0, coupon: { code: "A1", cents: 250 } });
    expect(parseDiscountNote("[Discounts applied: bulk discount 90 cents]")).toEqual({ bulkCents: 90 });
  });

  it("returns null when nothing was stored", () => {
    for (const v of [null, undefined, "", "Leave it at the gate", "[Discounts applied: ]", "[Discounts applied: nonsense]"]) expect(parseDiscountNote(v)).toBeNull();
  });

  it("ignores damaged amounts and zero amounts", () => {
    expect(parseDiscountNote("[Discounts applied: coupon X -abc cents; gift card Y -0 cents]")).toBeNull();
  });

  it("round trips through the builder", () => {
    const d = { bulkCents: 100, coupon: { code: "A", cents: 200 }, giftCard: { code: "B", cents: 300 } };
    expect(parseDiscountNote(buildDiscountNote(d))).toEqual(d);
    expect(buildDiscountNote({ bulkCents: 0 })).toBe("");
  });

  it("builds the rows a customer sees", () => {
    expect(discountRows({ bulkCents: 500, coupon: { code: "SPRING", cents: 1000 }, giftCard: { code: "G", cents: 2000 } })).toEqual([
      { label: "Bulk discount", cents: 500 },
      { label: "Coupon SPRING", cents: 1000 },
      { label: "Gift card G", cents: 2000 },
    ]);
    expect(discountRows(null)).toEqual([]);
  });

  it("removes the line from customer notes", () => {
    expect(stripDiscountNote("Hello\n[Discounts applied: coupon A -1 cents]")).toBe("Hello");
    expect(stripDiscountNote("[Discounts applied: coupon A -1 cents]")).toBe("");
    expect(stripDiscountNote(null)).toBe("");
  });
});
