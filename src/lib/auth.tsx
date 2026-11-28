import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { AUTH_BYPASS, PREVIEW_USER } from "@/lib/dev-auth";
import { browserHostIsLocal } from "@/lib/local-request";

interface AuthState {
  user: User | null;
  session: Session | null;
  ready: boolean;
}

const AuthContext = createContext<AuthState>({ user: null, session: null, ready: false });

/** Single app-wide auth listener. Mounted once in __root. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>({ user: null, session: null, ready: false });

  useEffect(() => {
    // TEMPORARY dev-only bypass (see src/lib/dev-auth.ts): pretend a preview visitor is signed in.
    if (AUTH_BYPASS) {
      setState({ user: PREVIEW_USER, session: null, ready: true });
      return;
    }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setState({ session: data.session, user: data.session?.user ?? null, ready: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setState({ session, user: session?.user ?? null, ready: true });
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [router, queryClient]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

const noSubscribe = () => () => {};
type HostKind = "unknown" | "local" | "remote";

/** "unknown" while rendering on the server or hydrating; then "local" only for localhost, 127.0.0.1 or [::1]. */
function useHostKind(): HostKind {
  return useSyncExternalStore<HostKind>(
    noSubscribe,
    () => (browserHostIsLocal() ? "local" : "remote"),
    () => "unknown",
  );
}

/** True when this page was opened on the computer that runs the site (preview mode only allows the admin there). */
export function useHostIsLocal(): boolean {
  return useHostKind() === "local";
}

export function useIsAdmin() {
  const { user } = useAuth();
  const host = useHostKind();
  const q = useQuery({
    queryKey: ["is-admin", user?.id],
    enabled: !!user && !AUTH_BYPASS,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", {
        _user_id: user!.id,
        _role: "admin",
      });
      if (error) throw error;
      return !!data;
    },
  });
  // Preview mode has no database role to check: the preview user is admin, but only on the computer that runs the site.
  // The server enforces the same rule (src/lib/shop/admin.server.ts), so this only decides what the page shows.
  if (AUTH_BYPASS) return { isAdmin: host === "local", loading: host === "unknown" };
  return { isAdmin: !!q.data, loading: q.isLoading };
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    router.navigate({ to: "/", replace: true });
  };
}

/** Only allow same-origin relative paths as post-login destinations. */
export function safeRedirect(value: unknown): string {
  if (typeof value !== "string") return "/books";
  // Only same-origin paths: reject protocol-relative ("//x") and backslash tricks ("/\x", "\x").
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/books";
  return value;
}
