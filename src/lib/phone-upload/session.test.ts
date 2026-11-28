import { describe, expect, it } from "vitest";
import { SESSION_TTL_MS, isSessionExpired, newSessionCode, phoneUploadUrl, planResize } from "./session";

describe("phone upload session", () => {
  it("makes short codes without look-alike characters", () => {
    const code = newSessionCode(() => 0.3);
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
    expect(newSessionCode()).not.toBe(newSessionCode());
  });
  it("expires after the time limit", () => {
    const made = new Date("2026-11-28T10:00:00Z");
    expect(isSessionExpired(made, new Date(made.getTime() + SESSION_TTL_MS - 1))).toBe(false);
    expect(isSessionExpired(made, new Date(made.getTime() + SESSION_TTL_MS))).toBe(true);
  });
  it("builds the link the QR code opens, on the same site, with the code only", () => {
    expect(phoneUploadUrl("https://shop.example/", "ABCD2345")).toBe("https://shop.example/phone-upload?s=ABCD2345");
  });
});

describe("resize before upload", () => {
  it("shrinks big photos so the longest side is at most the limit, keeping the shape", () => {
    expect(planResize({ width: 6000, height: 4000 }, 2400)).toEqual({ width: 2400, height: 1600, resized: true });
    expect(planResize({ width: 3000, height: 4500 }, 2400)).toEqual({ width: 1600, height: 2400, resized: true });
  });
  it("never enlarges a photo", () => {
    expect(planResize({ width: 1000, height: 800 }, 2400)).toEqual({ width: 1000, height: 800, resized: false });
  });
});
