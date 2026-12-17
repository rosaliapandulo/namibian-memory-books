import { beforeEach, describe, expect, it, vi } from "vitest";

const lookup = vi.hoisted(() => vi.fn());
vi.mock("@/lib/shop/admin.server", () => ({ previewModeOn: () => false }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: lookup }) }) }) },
}));

import { loadTrackedOrder } from "./order-lookup.server";

describe("tracking lookup", () => {
  beforeEach(() => lookup.mockReset());

  it("returns no order for an unknown reference", async () => {
    lookup.mockResolvedValue({ data: null, error: null });
    await expect(loadTrackedOrder("PREVIEW-123456", "ABCDEFGH2345")).resolves.toBeNull();
  });

  it("reports a database failure without exposing its details", async () => {
    lookup.mockResolvedValue({ data: null, error: { message: "internal detail" } });
    await expect(loadTrackedOrder("PREVIEW-123456", "ABCDEFGH2345")).rejects.toThrow("Order lookup unavailable");
  });
});
