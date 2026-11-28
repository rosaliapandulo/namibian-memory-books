import { describe, expect, it, vi } from "vitest";
import { StorageFullError, isQuotaError, requestPersistence } from "./storage-quota";

describe("storage full handling", () => {
  it("recognises the browser's quota errors", () => {
    expect(isQuotaError(new DOMException("full", "QuotaExceededError"))).toBe(true);
    expect(isQuotaError({ name: "QuotaExceededError" })).toBe(true);
    expect(isQuotaError(new Error("other"))).toBe(false);
    expect(isQuotaError(null)).toBe(false);
  });
  it("gives a customer-friendly error that says nothing was lost", () => {
    const e = new StorageFullError();
    expect(e.message).toMatch(/full/i);
    expect(e.message).toMatch(/nothing is lost/i);
  });
  it("asks the browser to keep the drafts and tolerates refusal or no support", async () => {
    const persist = vi.fn().mockResolvedValue(true);
    expect(await requestPersistence({ storage: { persist } })).toBe(true);
    expect(persist).toHaveBeenCalledOnce();
    expect(await requestPersistence({})).toBe(false);
    expect(await requestPersistence({ storage: { persist: () => Promise.reject(new Error("no")) } })).toBe(false);
  });
});
