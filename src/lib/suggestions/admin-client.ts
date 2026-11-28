/** Browser side of GET and PATCH /api/suggestions, for the admin console. The server decides who is an admin. */
import { useEffect, useState } from "react";
import type { Suggestion } from "./store.server";
import type { SuggestKind, SuggestStatus } from "./suggest-model";

export type AdminSuggestion = Omit<Suggestion, never> & { similar: number };
export interface AdminFilter { status?: SuggestStatus | ""; kind?: SuggestKind | "" }

async function authHeaders(): Promise<Record<string, string>> {
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { authorization: `Bearer ${token}` } : {};
  } catch { return {}; }
}

export async function fetchSuggestions(filter: AdminFilter = {}, fetchImpl: typeof fetch = fetch): Promise<AdminSuggestion[]> {
  const qs = new URLSearchParams();
  if (filter.status) qs.set("status", filter.status);
  if (filter.kind) qs.set("kind", filter.kind);
  const res = await fetchImpl(`/api/suggestions${qs.size ? `?${qs}` : ""}`, { headers: await authHeaders() });
  if (!res.ok) throw new Error(res.status === 403 ? "forbidden" : "failed");
  const body = (await res.json()) as { suggestions?: AdminSuggestion[] };
  return Array.isArray(body.suggestions) ? body.suggestions : [];
}

export async function patchSuggestion(id: string, change: { status?: SuggestStatus; note?: string }, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await fetchImpl("/api/suggestions", { method: "PATCH", headers: { "content-type": "application/json", ...(await authHeaders()) }, body: JSON.stringify({ id, ...change }) });
    return res.ok;
  } catch { return false; }
}

/** The number on the Overview card. null while loading or when it cannot be read. */
export function useNewSuggestionCount(): number | null {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    fetchSuggestions({ status: "new" }).then((r) => { if (live) setCount(r.length); }).catch(() => { if (live) setCount(null); });
    return () => { live = false; };
  }, []);
  return count;
}
