import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Plus, Search, Archive, Undo2 } from "lucide-react";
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

type DemoAsset = LibraryAsset & { source: string };
const demoKey = "nmb-design-review-assets-v1";
const demoSeed: DemoAsset[] = [
  { id: "demo-anniversary", title: "Anniversary artwork", kind: "image", mime: "image/webp", source: "/samples/themes/anniversary.webp" },
  { id: "demo-family", title: "Family sample", kind: "image", mime: "image/webp", source: "/samples/themes/family.webp" },
  { id: "demo-keepsakes", title: "Keepsakes artwork", kind: "image", mime: "image/webp", source: "/samples/themes/keepsakes.webp", archived: true },
];
// A deliberately limited set of fictional placements, identified by asset ID rather than title.
const demoPlacements = [
  { assetId: "demo-anniversary", book: "Sample: Our Year Together", placement: "Front cover" },
  { assetId: "demo-anniversary", book: "Sample: Our Year Together", placement: "Page 4" },
  { assetId: "demo-keepsakes", book: "Sample: Family Keepsakes", placement: "Page 2" },
] as const;

function AssetUsage({ assetId, demo }: { assetId: string; demo: boolean }) {
  const placements = demo ? demoPlacements.filter((item) => item.assetId === assetId) : null;
  return <section aria-labelledby="asset-usage-title" className="space-y-3 rounded-md border border-border bg-muted/40 p-4 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 id="asset-usage-title" className="font-semibold">Book usage</h3>
      <span className="rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium">
        {placements === null ? "Usage incomplete" : placements.length ? "Confirmed in sample" : "None found in sample"}
      </span>
    </div>
    {placements === null ? <p className="text-muted-foreground">
      No book references were checked. Some books are stored on individual devices, so usage across all books cannot be verified here.
    </p> : <>
      {placements.length ? <ul aria-label="Confirmed sample placements" className="divide-y divide-border rounded-sm border border-border bg-background px-3">
        {placements.map((item) => <li key={item.book + item.placement} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2">
          <span className="font-medium">{item.book}</span><span className="text-muted-foreground">{item.placement}</span>
        </li>)}
      </ul> : <p>No references to this asset were found in the checked sample books.</p>}
      <p className="text-xs text-muted-foreground">Coverage: fictional sample placements only. No customer books were checked.</p>
    </>}
  </section>;
}

function demoFileSource(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the artwork."));
    reader.onerror = () => reject(new Error("Could not read the artwork."));
    reader.readAsDataURL(file);
  });
}

export default function AssetsPanel({ demo = false }: { demo?: boolean }) {
  const assets = useBookAssets("admin", !demo);
  const [demoAssets, setDemoAssets] = useState<DemoAsset[]>(demoSeed);
  useEffect(() => {
    if (!demo) return;
    try {
      const previous = window.localStorage.getItem(demoKey);
      if (previous) setDemoAssets(JSON.parse(previous) as DemoAsset[]);
    } catch { /* The preview can still use in-memory samples. */ }
  }, [demo]);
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
  const [name, setName] = useState("");
  const [status, setStatus] = useState("all");
  const [group, setGroup] = useState<(typeof groups)[number][0]>("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const uploads: Tile[] = (demo ? demoAssets : assets.data ?? []).map((asset) => ({
    id: asset.id, title: asset.title, group: "uploads", detail: asset.kind === "clipart" ? "Shared clip art" : "Shared image",
    preview: demo ? (asset as DemoAsset).source : assetUrl(asset.id), original: demo ? (asset as DemoAsset).source : assetUrl(asset.id), upload: asset,
  }));
  const library = [...uploads, ...builtIn];
  const selection = library.find((item) => item.id === selectedId);
  const search = query.trim().toLowerCase();
  const visible = library.filter((item) => {
    const inGroup = group === "all" ? item.group !== "retired" : item.group === group;
    const archived = item.upload?.archived === true || item.group === "retired";
    return (inGroup || (group === "all" && status === "archived")) && (status === "all" || (status === "archived" ? archived : !archived)) && (item.title + " " + item.detail).toLowerCase().includes(search);
  });

  async function save(change: Parameters<typeof editBookAsset>[0]) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (demo) {
        const next: DemoAsset[] = "id" in change ? demoAssets.map((asset) => asset.id === change.id
          ? { ...asset, ...change } : asset) : [
          { id: "demo-" + Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join(""), title: change.title.trim(), kind: change.kind, mime: change.file.type, source: await demoFileSource(change.file) },
          ...demoAssets,
        ];
        try { window.localStorage.setItem(demoKey, JSON.stringify(next)); }
        catch { throw new Error("This browser could not save the sample change. Try a smaller image or check local storage."); }
        setDemoAssets(next);
      } else {
        await editBookAsset(change);
        await client.invalidateQueries({ queryKey: assetLibraryKey });
      }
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
    if (demo && (!String(data.get("title")).trim() || !["image/png", "image/jpeg", "image/webp"].includes(file.type))) {
      setError("Enter a name and select a PNG, JPEG or WebP image.");
      return;
    }
    if (await save({ title: String(data.get("title")), kind: data.get("kind") as AssetKind, file })) {
      setUploadOpen(false);
      setGroup("uploads");
      setStatus("active");
      setQuery("");
      setLimit(PAGE_SIZE);
      setMessage("Asset uploaded.");
    }
  }

  function closePreview() {
    setSelectedId(undefined);
    setName("");
    setError("");
  }

  return <section className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><h2 className="font-display text-4xl leading-tight">Asset library</h2>
        <p className="mt-2 text-sm text-muted-foreground">Browse the artwork and images available for books.</p></div>
      <Button className="min-h-11" onClick={() => { setError(""); setUploadTitle(""); setUploadFile(undefined); setUploadOpen(true); }}><Plus />Upload asset</Button>
    </header>
    {demo && <p className="rounded-md border border-border bg-muted/40 p-3 text-sm">Design preview. Changes stay in this browser and do not affect the shared library.</p>}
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
        <label className="flex items-center gap-2 text-sm">Status <select value={status} onChange={(e) => { setStatus(e.target.value); setLimit(PAGE_SIZE); }} className="min-h-11 rounded-sm border border-input bg-background px-3"><option value="all">All statuses</option><option value="active">Active</option><option value="archived">Archived or retired</option></select></label>
        <p aria-live="polite" className="text-sm text-muted-foreground">{visible.length} {visible.length === 1 ? "asset" : "assets"}</p>
      </div>
    </div>
    {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    {!demo && assets.isError && <div className="flex flex-wrap items-center gap-3"><p role="status" className="text-sm">Uploads could not be loaded. Built-in artwork is still available.</p><Button variant="outline" onClick={() => void assets.refetch()}>Try again</Button></div>}
    {group === "retired" && <p className="text-sm text-muted-foreground">These designs remain visible in books that already use them.</p>}
    {!visible.length && <p className="rounded-sm border border-dashed border-border p-6 text-sm text-muted-foreground">
      {!demo && assets.isLoading && group === "uploads" ? "Loading uploads…" : search ? "No assets match your search." : "No uploads in this collection yet."}
    </p>}
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-4">
      {visible.slice(0, limit).map((item) => <li key={item.id} className="min-w-0">
        <button type="button" onClick={() => { setSelectedId(item.id); setName(item.title); setMessage(""); setError(""); }} className="group block h-full w-full cursor-pointer overflow-hidden rounded-sm border border-border bg-card text-left hover:border-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <Artwork item={item} />
          <span className="block space-y-0.5 p-3">
            <span className="block break-words font-medium capitalize">{item.title}</span>
            <span className="block text-xs text-muted-foreground">{item.detail}</span>
            <span className="mt-2 inline-flex rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium">{item.upload?.archived ? "Archived" : item.group === "retired" ? "Retired" : item.upload ? "Active" : "Built in"}</span>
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
        <AssetUsage assetId={selection.id} demo={demo} />
        {selection.upload && <form className="space-y-2" onSubmit={async (event) => {
          event.preventDefault();
          if (selection.upload && await save({ id: selection.upload.id, title: name.trim() })) setMessage("Asset renamed.");
        }}>
          <Label htmlFor="edit-asset-name">Asset name</Label>
          <div className="flex flex-wrap gap-2">
            <Input id="edit-asset-name" className="min-h-11 flex-1" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required disabled={busy} />
            <Button type="submit" variant="outline" disabled={busy || !name.trim() || name.trim() === selection.title}>Save name</Button>
          </div>
        </form>}
        {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
        <div className="flex flex-wrap gap-2">
          {selection.original && <Button asChild variant="outline"><a href={selection.original} download><Download />Download</a></Button>}
          {selection.upload && <Button variant="outline" aria-describedby="asset-archive-help" disabled={busy} onClick={async () => {
            if (!selection.upload) return;
            const archived = !selection.upload.archived;
            if (await save({ id: selection.upload.id, archived })) setMessage(archived ? "Asset archived." : "Asset restored.");
          }}>{selection.upload.archived ? <><Undo2 />Restore</> : <><Archive />Archive</>}</Button>}
        </div>
        {selection.upload && <div id="asset-archive-help" className="space-y-1 text-xs text-muted-foreground">
          <p>{selection.upload.archived ? "Restore makes this asset available for new selections again." : "Archive hides this asset from new selections."} Existing book placements, the original file, and the asset ID stay unchanged.</p>
          <p>Permanent deletion is disabled because usage across all books is not known.</p>
        </div>}
      </DialogContent>}
    </Dialog>
  </section>;
}
