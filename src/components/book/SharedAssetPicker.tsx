import { useState } from "react";
import { Button } from "@/components/ui/button";
import { assetUrl, type AssetKind, type LibraryAsset } from "@/lib/book/asset-library";
import { useBookAssets } from "@/lib/book/asset-library-client";

export function SharedAssetPicker({ kind, onAdd }: { kind: AssetKind; onAdd: (file: File) => void }) {
  const assets = useBookAssets();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const items = assets.data?.filter((asset) => asset.kind === kind) ?? [];
  async function add(asset: LibraryAsset) {
    setBusy(asset.id);
    setError("");
    try {
      const response = await fetch(assetUrl(asset.id));
      if (!response.ok) throw new Error("Asset unavailable");
      const blob = await response.blob();
      const suffix = asset.mime === "image/jpeg" ? "jpg" : asset.mime.split("/")[1];
      onAdd(new File([blob], asset.title + "." + suffix, { type: asset.mime }));
    } catch {
      setError("Could not add this asset. Try again.");
    } finally {
      setBusy(null);
    }
  }
  if (!items.length && !assets.isError) return null;
  return <details className="border-t border-border">
    <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">{kind === "clipart" ? "Shared clip art" : "Shared images"}</summary>
    {(assets.isError || error) && <p role="status" className="mb-2 text-sm text-muted-foreground">{error || "Could not load the asset library."}</p>}
    <div className="grid grid-cols-2 gap-2">
      {items.map((asset) => <Button key={asset.id} variant="outline" disabled={busy !== null} onClick={() => void add(asset)}
        className="h-auto min-w-0 flex-col whitespace-normal p-2" aria-label={"Add " + asset.title}>
        <img src={assetUrl(asset.id)} alt="" width={96} height={96} loading="lazy" className="aspect-square w-full object-contain" />
        <span className="break-all text-xs">{busy === asset.id ? "Adding…" : asset.title}</span>
      </Button>)}
    </div>
  </details>;
}
