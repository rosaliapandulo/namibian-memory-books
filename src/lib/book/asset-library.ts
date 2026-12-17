export type AssetKind = "clipart" | "image";
export type LibraryAsset = { id: string; title: string; kind: AssetKind; mime: string; archived?: boolean; removed?: boolean; revision?: string };
export const ASSET_MAX_BYTES = 1024 * 1024;
export const assetUrl = (id: string, revision?: string) => "/api/book-assets?id=" + encodeURIComponent(id) + (revision ? "&revision=" + encodeURIComponent(revision) : "");
