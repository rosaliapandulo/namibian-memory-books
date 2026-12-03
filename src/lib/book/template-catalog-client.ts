import { useEffect, useState } from "react";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import type { CatalogChange, TemplateCatalog } from "./template-catalog";

export async function fetchTemplateCatalog(): Promise<TemplateCatalog> {
  const response = await fetch("/api/templates", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load templates.");
  return response.json() as Promise<TemplateCatalog>;
}

export async function publishTemplate(change: CatalogChange): Promise<TemplateCatalog> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (!AUTH_BYPASS) {
    const { supabase } = await import("@/integrations/supabase/client");
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    if (token) headers["authorization"] = `Bearer ${token}`;
  }
  const response = await fetch("/api/templates", { method: "PUT", headers, body: JSON.stringify(change) });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? "Could not save the template.");
  }
  return response.json() as Promise<TemplateCatalog>;
}

const EMPTY: TemplateCatalog = {};
export function useTemplateCatalog(enabled = true) {
  const [catalog, setCatalog] = useState<TemplateCatalog>();
  useEffect(() => {
    if (!enabled) return;
    let current = true;
    void fetchTemplateCatalog().then(
      (next) => { if (current) setCatalog(next); },
      () => { if (current) setCatalog(EMPTY); },
    );
    return () => { current = false; };
  }, [enabled]);
  return { catalog: catalog ?? EMPTY, ready: !enabled || catalog !== undefined };
}
