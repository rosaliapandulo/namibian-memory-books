import { describe, expect, it } from "vitest";
import { checkProofFile, messageFor, proofFileUrl } from "./client";

describe("proof client", () => {
  it("checks type and size before sending", () => {
    expect(checkProofFile({ name: "a.jpg", type: "image/jpeg", size: 100 })).toEqual({ ok: true });
    expect(checkProofFile({ name: "A.PDF", type: "", size: 100 })).toEqual({ ok: true });
    expect(checkProofFile({ name: "a.gif", type: "image/gif", size: 100 }).ok).toBe(false);
    expect(checkProofFile({ name: "a.jpg", type: "image/jpeg", size: 8 * 1024 * 1024 + 1 }).ok).toBe(false);
    expect(checkProofFile({ name: "a.jpg", type: "image/jpeg", size: 8 * 1024 * 1024 }).ok).toBe(true);
    expect(checkProofFile({ name: "a.jpg", type: "image/jpeg", size: 0 }).ok).toBe(false);
  });
  it("turns server codes into plain sentences", () => {
    for (const c of ["not-found", "rate-limited", "too-large", "unsupported-type", "limit", "unavailable", "weird"]) expect(messageFor(c)).toMatch(/\s/);
  });
  it("builds file links, leaving the token out for an administrator", () => {
    expect(proofFileUrl(3, "NMB-1042", "ABCDEFGH2345")).toBe("/api/order-proofs/3/file?order=NMB-1042&t=ABCDEFGH2345");
    expect(proofFileUrl(3, "NMB-1042")).toBe("/api/order-proofs/3/file?order=NMB-1042");
  });
});
