import { beforeEach, describe, expect, it, vi } from "vitest";

const { signInWithIdToken } = vi.hoisted(() => ({ signInWithIdToken: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signInWithIdToken } } }));

import { GOOGLE_CLIENT_ID, createNonce, signInWithGoogleCredential } from "./google-sign-in";

describe("signInWithGoogleCredential", () => {
  beforeEach(() => signInWithIdToken.mockReset());

  it("gives Google's token and the raw nonce to the backend", async () => {
    signInWithIdToken.mockResolvedValue({ data: {}, error: null });
    const result = await signInWithGoogleCredential("token-from-google", "raw-nonce");
    expect(signInWithIdToken).toHaveBeenCalledWith({ provider: "google", token: "token-from-google", nonce: "raw-nonce" });
    expect(result.error).toBeNull();
  });

  it("returns the error when the backend refuses", async () => {
    const failure = new Error("nonce mismatch");
    signInWithIdToken.mockResolvedValue({ data: {}, error: failure });
    const result = await signInWithGoogleCredential("token", "nonce");
    expect(result.error).toBe(failure);
  });
});

describe("createNonce", () => {
  it("makes a fresh raw value each time and its SHA-256 in hex", async () => {
    const a = await createNonce();
    const b = await createNonce();
    expect(a.raw).not.toBe(b.raw);
    expect(a.raw).toMatch(/^[0-9a-f]{64}$/);
    expect(a.hashed).toMatch(/^[0-9a-f]{64}$/);
    const expected = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(a.raw));
    expect(a.hashed).toBe(Array.from(new Uint8Array(expected), (x) => x.toString(16).padStart(2, "0")).join(""));
  });
});

describe("GOOGLE_CLIENT_ID", () => {
  it("looks like a Google web client id", () => {
    expect(GOOGLE_CLIENT_ID).toMatch(/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/);
  });
});
