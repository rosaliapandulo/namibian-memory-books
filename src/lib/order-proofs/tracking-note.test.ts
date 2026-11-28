import { describe, expect, it } from "vitest";
import { buildTrackingNote, isOrderRef, newTrackingToken, parseTrackingToken, sameToken, stripTrackingNote, trackingPath, trackingUrl } from "./tracking-note";

describe("tracking note", () => {
  it("makes 12 character tokens from the readable alphabet", () => {
    for (let i = 0; i < 50; i++) expect(newTrackingToken()).toMatch(/^[A-HJ-NP-Z2-9]{12}$/);
    expect(newTrackingToken()).not.toBe(newTrackingToken());
  });

  it("writes and reads the notes line", () => {
    const line = buildTrackingNote("ABCDEFGH2345");
    expect(line).toBe("[Tracking: ABCDEFGH2345]");
    expect(parseTrackingToken(`Please wrap it\n[Discounts applied: bulk discount 500 cents]\n${line}`)).toBe("ABCDEFGH2345");
  });

  it("ignores notes without a proper token", () => {
    expect(parseTrackingToken(null)).toBeNull();
    expect(parseTrackingToken("[Tracking: short]")).toBeNull();
    expect(parseTrackingToken("[Tracking: abcdefgh2345]")).toBeNull();
    expect(buildTrackingNote("nope")).toBe("");
  });

  it("hides the line and keeps the customer's words", () => {
    expect(stripTrackingNote("Leave at the gate\n[Tracking: ABCDEFGH2345]")).toBe("Leave at the gate");
    expect(stripTrackingNote("[Tracking: ABCDEFGH2345]")).toBe("");
    expect(stripTrackingNote(null)).toBe("");
  });

  it("builds the link", () => {
    expect(trackingPath("NMB-1042", "ABCDEFGH2345")).toBe("/track?order=NMB-1042&t=ABCDEFGH2345");
    expect(trackingUrl("https://x.na/", "NMB-1042", "ABCDEFGH2345")).toBe("https://x.na/track?order=NMB-1042&t=ABCDEFGH2345");
    expect(trackingUrl(undefined, "NMB-1042", "ABCDEFGH2345")).toBeUndefined();
    expect(trackingUrl("https://x.na", "NMB-1042", null)).toBeUndefined();
  });

  it("checks order numbers and compares tokens", () => {
    expect(isOrderRef("PREVIEW-123456")).toBe(true);
    expect(isOrderRef("../etc")).toBe(false);
    expect(sameToken("ABCDEFGH2345", "ABCDEFGH2345")).toBe(true);
    expect(sameToken("ABCDEFGH2345", "ABCDEFGH2346")).toBe(false);
    expect(sameToken("A", "AB")).toBe(false);
  });
});
