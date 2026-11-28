import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const h = vi.hoisted(() => ({ bypass: true }));
vi.mock("@/lib/dev-auth", () => ({ get AUTH_BYPASS() { return h.bypass; }, PREVIEW_USER: { id: "p" } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: async () => ({ data: false, error: null }), auth: {} } }));
const router = {};
vi.mock("@tanstack/react-router", () => ({ useRouter: () => router }));

const host = vi.hoisted(() => ({ name: "localhost" }));
vi.mock("@/lib/local-request", async () => {
  const real = await vi.importActual<typeof import("@/lib/local-request")>("@/lib/local-request");
  return { ...real, browserHostIsLocal: () => real.isLocalHostname(host.name) };
});

import { AuthProvider, useIsAdmin } from "./auth";

const setHost = (hostname: string) => { host.name = hostname; };
const client = new QueryClient();
const wrap = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}><AuthProvider>{children}</AuthProvider></QueryClientProvider>
);

describe("useIsAdmin in preview mode", () => {
  it.each(["localhost", "127.0.0.1", "[::1]"])("is admin on %s", (host) => {
    setHost(host);
    const { result } = renderHook(() => useIsAdmin(), { wrapper: wrap });
    expect(result.current).toEqual({ isAdmin: true, loading: false });
  });
  it.each(["peso-backup-tipped.ngrok-free.dev", "192.168.1.5", "localhost.evil.com"])("is not admin on %s", (host) => {
    setHost(host);
    const { result } = renderHook(() => useIsAdmin(), { wrapper: wrap });
    expect(result.current).toEqual({ isAdmin: false, loading: false });
  });
});
