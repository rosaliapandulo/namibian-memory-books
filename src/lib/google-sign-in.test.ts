import { beforeEach, describe, expect, it, vi } from "vitest";

const { signInWithOAuth } = vi.hoisted(() => ({ signInWithOAuth: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signInWithOAuth } } }));

import { signInWithGoogle } from "./google-sign-in";

describe("signInWithGoogle", () => {
  beforeEach(() => signInWithOAuth.mockReset());

  it("asks the backend for Google and comes back to the given page", async () => {
    signInWithOAuth.mockResolvedValue({ data: {}, error: null });
    const result = await signInWithGoogle("https://goodnessbindery.com/auth");
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: "https://goodnessbindery.com/auth" },
    });
    expect(result.error).toBeNull();
  });

  it("returns the error when the backend refuses", async () => {
    const failure = new Error("provider is not enabled");
    signInWithOAuth.mockResolvedValue({ data: {}, error: failure });
    const result = await signInWithGoogle("https://goodnessbindery.com/auth");
    expect(result.error).toBe(failure);
  });
});
