import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { NamibiaClipart } from "@/components/book/NamibiaClipart";
import { CLIPART_CATEGORIES, CLIPART_LIBRARY, type ClipartId } from "@/lib/book/studio";
import { photoUrl, SAMPLE_PHOTOS, thumbUrl } from "@/lib/book/sample-photos";
import { ASSET_MAX_BYTES, assetUrl, type AssetKind, type LibraryAsset } from "@/lib/book/asset-library";
import { assetLibraryKey, editBookAsset, useBookAssets } from "@/lib/book/asset-library-client";

type Tile = {
  id: string;
  title: string;
  group: "uploads" | "photos" | "clipart" | "retired";
  detail: string;
  preview?: string;
  original?: string;
  artwork?: ClipartId;
  upload?: LibraryAsset;
};
const groups = [["all", "All assets"], ["uploads", "Uploads"], ["photos", "Sample images"], ["clipart", "Clip art"], ["retired", "Retired artwork"]] as const;
const builtIn: Tile[] = [
  ...Object.keys(SAMPLE_PHOTOS).map((id): Tile => ({
    id: "photo-" + id, title: id.replaceAll("-", " "), group: "photos",
    detail: photoUrl(id).endsWith(".jpg") ? "Sample photograph" : "Generated sample image", preview: thumbUrl(id), original: photoUrl(id),
  })),
  ...["anniversary", "birthday", "family", "friends", "graduation", "keepsakes", "wedding"].map((name): Tile => ({
    id: "theme-" + name, title: name + " theme", group: "photos", detail: "Generated theme preview",
    preview: "/samples/themes/" + name + "-640.webp", original: "/samples/themes/" + name + ".webp",
  })),
  ...CLIPART_LIBRARY.map((art): Tile => ({
    id: "art-" + art.id, title: art.name, group: /^(st-|wc-|open-)/.test(art.id) ? "clipart" : "retired",
    detail: CLIPART_CATEGORIES.find((category) => category.id === art.category)?.name ?? "Clip art", artwork: art.id,
  })),
];
const PAGE_SIZE = 24;

function Artwork({ item, large = false }: { item: Tile; large?: boolean }) {
  return <div className={large ? "grid aspect-[4/3] place-items-center overflow-hidden rounded-sm bg-[#f2eade]" : "grid aspect-[4/3] place-items-center overflow-hidden bg-[#f2eade]"}>
    {item.artwork ? <NamibiaClipart id={item.artwork} className="h-[70%] w-[70%]" style={{ color: "#57483c" }} />
      : <img src={large ? item.original : item.preview} alt="" loading={large ? "eager" : "lazy"} className="h-full w-full object-contain" />}
  </div>;
}

export default function AssetsPanel() {
  const assets = useBookAssets();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File>();
  const [uploadPreview, setUploadPreview] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  useEffect(() => {
    if (!uploadOpen || !uploadFile) { setUploadPreview(""); return; }
    const url = URL.createObjectURL(uploadFile);
    setUploadPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadFile, uploadOpen]);
  const [selectedId, setSelectedId] = useState<string>();
  const [removing, setRemoving] = useState(false);
  const [group, setGroup] = useState<(typeof groups)[number][0]>("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const uploads: Tile[] = (assets.data ?? []).map((asset) => ({
    id: asset.id, title: asset.title, group: "uploads", detail: asset.kind === "clipart" ? "Shared clip art" : "Shared image",
    preview: assetUrl(asset.id), original: assetUrl(asset.id), upload: asset,
  }));
  const library = [...uploads, ...builtIn];
  const selection = library.find((item) => item.id === selectedId);
  const search = query.trim().toLowerCase();
  const visible = library.filter((item) => {
    const inGroup = group === "all" ? item.group !== "retired" : item.group === group;
    return inGroup && (item.title + " " + item.detail).toLowerCase().includes(search);
  });

  async function save(change: Parameters<typeof editBookAsset>[0]) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await editBookAsset(change);
      await client.invalidateQueries({ queryKey: assetLibraryKey });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the asset library.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get("asset");
    if (!(file instanceof File) || !file.size || file.size > ASSET_MAX_BYTES) {
      setError("Choose an image up to 1 MB.");
      return;
    }
    if (await save({ title: String(data.get("title")), kind: data.get("kind") as AssetKind, file })) {
      setUploadOpen(false);
      setGroup("uploads");
      setQuery("");
      setLimit(PAGE_SIZE);
      setMessage("Asset uploaded.");
    }
  }

  function closePreview() {
    setSelectedId(undefined);
    setRemoving(false);
    setError("");
  }

  return <section className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><h2 className="font-display text-4xl leading-tight">Asset library</h2>
        <p className="mt-2 text-sm text-muted-foreground">Browse the artwork and images available for books.</p></div>
      <Button className="min-h-11" onClick={() => { setError(""); setUploadTitle(""); setUploadFile(undefined); setUploadOpen(true); }}><Plus />Upload asset</Button>
    </header>
    <div className="space-y-3 border-y border-border py-3">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Asset collection">
        {groups.map(([id, label]) => <Button key={id} variant={group === id ? "default" : "ghost"} aria-pressed={group === id}
          className="min-h-11" onClick={() => { setGroup(id); setLimit(PAGE_SIZE); }}>{label}</Button>)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="relative block w-full sm:max-w-xs">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search assets" placeholder="Search by name or category" value={query}
            onChange={(event) => { setQuery(event.target.value); setLimit(PAGE_SIZE); }} className="min-h-11 pl-9" />
        </label>
        <p aria-live="polite" className="text-sm text-muted-foreground">{visible.length} {visible.length === 1 ? "asset" : "assets"}</p>
      </div>
    </div>
    {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    {assets.isError && <div className="flex flex-wrap items-center gap-3"><p role="status" className="text-sm">Uploads could not be loaded. Built-in artwork is still available.</p><Button variant="outline" onClick={() => void assets.refetch()}>Try again</Button></div>}
    {group === "retired" && <p className="text-sm text-muted-foreground">These designs remain visible in books that already use them.</p>}
    {!visible.length && <p className="rounded-sm border border-dashed border-border p-6 text-sm text-muted-foreground">
      {assets.isLoading && group === "uploads" ? "Loading uploads…" : search ? "No assets match your search." : "No uploads in this collection yet."}
    </p>}
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-4">
      {visible.slice(0, limit).map((item) => <li key={item.id} className="min-w-0">
        <button type="button" onClick={() => { setSelectedId(item.id); setError(""); }} className="group block h-full w-full cursor-pointer overflow-hidden rounded-sm border border-border bg-card text-left hover:border-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <Artwork item={item} />
          <span className="block space-y-0.5 p-3">
            <span className="block break-words font-medium capitalize">{item.title}</span>
            <span className="block text-xs text-muted-foreground">{item.detail}</span>
          </span>
        </button>
      </li>)}
    </ul>
    {limit < visible.length && <Button variant="outline" onClick={() => setLimit((previous) => previous + PAGE_SIZE)}>Show more assets</Button>}

    <Dialog open={uploadOpen} onOpenChange={(open) => { if (!busy) { setUploadOpen(open); setError(""); } }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader><DialogTitle>Upload an asset</DialogTitle><DialogDescription>Upload artwork you have permission to share with everyone using the editor.</DialogDescription></DialogHeader>
        <form onSubmit={upload} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="asset-title">Name</Label><Input id="asset-title" name="title" maxLength={100} value={uploadTitle} onChange={(event) => setUploadTitle(event.target.value)} required /></div>
          <div className="space-y-2"><Label htmlFor="asset-kind">Show in</Label><select id="asset-kind" name="kind" className="min-h-11 w-full rounded-sm border border-input bg-background px-3"><option value="clipart">Clip art</option><option value="image">Photos</option></select></div>
          <div className="space-y-2"><Label htmlFor="asset-file">PNG, JPEG or WebP up to 1 MB</Label><Input id="asset-file" name="asset" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
            const file = event.target.files?.[0];
            setUploadFile(file && file.size <= ASSET_MAX_BYTES && ["image/png", "image/jpeg", "image/webp"].includes(file.type) ? file : undefined);
            if (file && !uploadTitle) setUploadTitle(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 100));
          }} required /></div>
          {uploadPreview && <div className="grid h-32 place-items-center overflow-hidden rounded-sm bg-muted"><img className="h-full max-w-full object-contain" src={uploadPreview} alt="Selected asset preview" /></div>}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="min-h-11" disabled={busy}>{busy ? "Uploading…" : "Upload asset"}</Button>
        </form>
      </DialogContent>
    </Dialog>

    <Dialog open={!!selection} onOpenChange={(open) => { if (!open && !busy) closePreview(); }}>
      {selection && <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader><DialogTitle className="capitalize">{selection.title}</DialogTitle><DialogDescription>{selection.detail}{selection.upload ? " · Uploaded" : " · Built in"}</DialogDescription></DialogHeader>
        <Artwork item={selection} large />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {removing ? <div className="space-y-3">
          <p className="text-sm">Remove this asset from the library? Copies already in books will stay.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="destructive" disabled={busy} onClick={async () => {
              if (selection.upload && await save({ id: selection.upload.id })) { closePreview(); setMessage("Asset removed."); }
            }}>Remove asset</Button>
            <Button variant="outline" disabled={busy} onClick={() => setRemoving(false)}>Cancel</Button>
          </div>
        </div> : <div className="flex flex-wrap gap-2">
          {selection.original && <Button asChild variant="outline"><a href={selection.original} download><Download />Download</a></Button>}
          {selection.upload && <Button variant="ghost" onClick={() => setRemoving(true)}><Trash2 />Delete</Button>}
        </div>}
      </DialogContent>}
    </Dialog>
  </section>;
}
