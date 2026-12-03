import { useQuery } from "@tanstack/react-query";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { assetUrl, type AssetKind, type LibraryAsset } from "./asset-library";

export const assetLibraryKey = ["book-assets"] as const;

export function useBookAssets() {
  return useQuery({
    queryKey: assetLibraryKey,
    queryFn: async ({ signal }) => {
      const response = await fetch("/api/book-assets", { signal });
      if (!response.ok) throw new Error("Could not open the asset library.");
      return response.json() as Promise<LibraryAsset[]>;
    },
  });
}

export async function editBookAsset(change: { title: string; kind: AssetKind; file: File } | { id: string }) {
  const headers = new Headers();
  if (!AUTH_BYPASS) {
    const { supabase } = await import("@/integrations/supabase/client");
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    if (token) headers.set("authorization", "Bearer " + token);
  }
  const response = "id" in change
    ? await fetch(assetUrl(change.id), { method: "DELETE", headers })
    : await fetch("/api/book-assets?" + new URLSearchParams({ title: change.title, kind: change.kind }), {
      method: "POST", headers, body: change.file,
    });
  if (!response.ok) {
    const data = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(data?.error ?? "Could not update the asset library.");
  }
}
