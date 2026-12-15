import { describe, expect, it } from "vitest";
import {
  DEFAULT_FINISH,
  DEFAULT_SIZE,
  orderableSizes,
  parseStoredChoice,
  resolveChoice,
} from "@/lib/order-choice";

const ORDERABLE = ["square-20", "square-30"] as const;

describe("resolveChoice", () => {
  it("falls back to 20 x 20 cm and matte when nothing is set", () => {
    const r = resolveChoice({ orderable: ORDERABLE });
    expect(r.size).toBe("square-20");
    expect(r.finish).toBe("matte");
    expect(r.missing).toEqual([]);
    expect(DEFAULT_SIZE).toBe("square-20");
    expect(DEFAULT_FINISH).toBe("matte");
  });
  it("uses the stored choice over defaults", () => {
    const r = resolveChoice({
      orderable: ORDERABLE,
      stored: { size: "square-30", finish: "gloss" },
    });
    expect(r.size).toBe("square-30");
    expect(r.finish).toBe("gloss");
    expect(r.missing).toEqual([]);
  });
  it("lets URL params win over the stored choice", () => {
    const r = resolveChoice({
      orderable: ORDERABLE,
      url: { size: "square-20", finish: "matte" },
      stored: { size: "square-30", finish: "gloss" },
    });
    expect(r.size).toBe("square-20");
    expect(r.finish).toBe("matte");
  });
  it("falls through per field: URL size, stored finish", () => {
    const r = resolveChoice({
      orderable: ORDERABLE,
      url: { size: "square-30" },
      stored: { size: "square-20", finish: "gloss" },
    });
    expect(r.size).toBe("square-30");
    expect(r.finish).toBe("gloss");
  });
  it("never goes blank on an unknown stored id, and reports it as missing", () => {
    const r = resolveChoice({
      orderable: ORDERABLE,
      stored: { size: "round-99", finish: "satin", cover: "paper" },
    });
    expect(r.size).toBe("square-20");
    expect(r.finish).toBe("matte");
    expect(r.cover).toBe("hardcover");
    expect(r.missing).toEqual(["size", "finish", "cover"]);
  });
  it("treats a hidden A4 size as invalid", () => {
    const r = resolveChoice({ orderable: ORDERABLE, url: { size: "landscape-a4" } });
    expect(r.size).toBe("square-20");
    expect(r.missing).toContain("size");
  });
  it("keeps a valid stored cover and quantity", () => {
    const r = resolveChoice({
      orderable: ORDERABLE,
      stored: { size: "square-20", finish: "matte", cover: "softcover", quantity: 3 },
    });
    expect(r.cover).toBe("softcover");
    expect(r.quantity).toBe(3);
  });
  it("clamps a bad quantity to 1", () => {
    expect(resolveChoice({ orderable: ORDERABLE, stored: { quantity: -4 } }).quantity).toBe(1);
  });
  it("reports nothing missing when no choice was made at all", () => {
    expect(resolveChoice({ orderable: ORDERABLE }).missing).toEqual([]);
  });
  it("omits finish and never reports missing finish when cover is linen", () => {
    const r = resolveChoice({
      orderable: ORDERABLE,
      stored: {
        product: "linen-photo-book",
        size: "square-30",
        cover: "linen",
        finish: "matte",
        linen: {
          colour: "baby-blue",
          coverStyle: "foil-imprint",
          foilColour: "silver",
          foilName: "Anna & Ben",
          foilDate: "12 June 2026",
        },
      },
    });
    expect(r.cover).toBe("linen");
    expect(r.finish).toBeUndefined();
    expect(r.missing).toEqual([]);
    expect(r.linen).toMatchObject({
      colour: "baby-blue",
      coverStyle: "foil-imprint",
      foilColour: "silver",
      foilName: "Anna & Ben",
      foilDate: "12 June 2026",
    });
  });
  it("omits finish for stored linen-photo-book even when stale finish is invalid or gloss", () => {
    const r = resolveChoice({
      orderable: ORDERABLE,
      stored: { product: "linen-photo-book", finish: "gloss" },
    });
    expect(r.finish).toBeUndefined();
    expect(r.missing).toEqual([]);

    const rInvalid = resolveChoice({
      orderable: ORDERABLE,
      fallbackCover: "linen",
      stored: { finish: "satin" },
    });
    expect(rInvalid.cover).toBe("linen");
    expect(rInvalid.finish).toBeUndefined();
    expect(rInvalid.missing).toEqual([]);
  });
  it("preserves gloss and matte finish for hardcover and softcover", () => {
    expect(
      resolveChoice({ orderable: ORDERABLE, stored: { cover: "hardcover", finish: "gloss" } })
        .finish,
    ).toBe("gloss");
    expect(
      resolveChoice({ orderable: ORDERABLE, stored: { cover: "softcover", finish: "matte" } })
        .finish,
    ).toBe("matte");
  });
});

describe("parseStoredChoice", () => {
  it("returns null for junk", () => {
    expect(parseStoredChoice(null)).toBeNull();
    expect(parseStoredChoice("{not json")).toBeNull();
    expect(parseStoredChoice("42")).toBeNull();
  });
  it("parses an object", () => {
    expect(parseStoredChoice('{"size":"square-30"}')).toEqual({ size: "square-30" });
  });
});

describe("orderableSizes", () => {
  it("keeps only orderable sizes and counts the hidden ones", () => {
    const r = orderableSizes(
      [{ id: "square-20" }, { id: "landscape-a4" }, { id: "portrait-a4" }, { id: "square-30" }],
      ORDERABLE,
    );
    expect(r.shown.map((s) => s.id)).toEqual(["square-20", "square-30"]);
    expect(r.hiddenCount).toBe(2);
  });
});
