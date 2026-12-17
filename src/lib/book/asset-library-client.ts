import { useQuery } from "@tanstack/react-query";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { type AssetKind, type LibraryAsset } from "./asset-library";

export const assetLibraryKey = ["book-assets"] as const;

export function useBookAssets(view: "admin" | "picker" = "picker", enabled = true) {
  return useQuery({
    queryKey: [...assetLibraryKey, view] as const,
    enabled,
    queryFn: async ({ signal }) => {
      const response = await fetch(view === "admin" ? "/api/book-assets?view=admin" : "/api/book-assets?view=picker", view === "admin" ? { signal, headers: await adminHeaders() } : { signal });
      if (!response.ok) throw new Error("Could not open the asset library.");
      return response.json() as Promise<LibraryAsset[]>;
    },
  });
}

async function adminHeaders() {
  const headers = new Headers();
  if (!AUTH_BYPASS) {
    const { supabase } = await import("@/integrations/supabase/client");
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    if (token) headers.set("authorization", "Bearer " + token);
  }
  return headers;
}

type LibraryChange = { title: string; kind: AssetKind; file: File }
  | { id: string; title: string } | { id: string; archived: boolean }
  | { id: string; removed: boolean } | { id: string; file: File };

export async function editBookAsset(change: LibraryChange) {
  const headers = await adminHeaders();
  const params = new URLSearchParams();
  if ("id" in change) params.set("id", change.id);
  if ("kind" in change) params.set("kind", change.kind);
  if ("title" in change) params.set("title", change.title);
  if ("archived" in change) params.set("archived", String(change.archived));
  const remove = "removed" in change && change.removed;
  if (remove) params.set("scope", "library");
  else if ("removed" in change) params.set("removed", "false");
  const response = await fetch("/api/book-assets?" + params, {
    method: remove ? "DELETE" : "id" in change ? "PATCH" : "POST",
    headers,
    body: "file" in change ? change.file : null,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(data?.error ?? "Could not update the asset library.");
  }
}
