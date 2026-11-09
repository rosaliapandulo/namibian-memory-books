import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { prepareCreationDraft, type CreationPhoto } from "@/lib/book/creation-draft";
import { buildPages, loadLocalDraft, moveItem, saveLocalDraft, type PageLayout } from "@/lib/book/local-draft";

export const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "Start your book — Namibian Memory Books" },
      { name: "description", content: "Start your personalised photo book with a title and your favourite photos." },
      { property: "og:title", content: "Start your book — Namibian Memory Books" },
      { property: "og:description", content: "Choose a title and add photos to your personalised memory book." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CreateBookPage,
});

const LAYOUT_LABELS: Record<PageLayout, string> = { 1: "One large photo", 2: "Two photos", 3: "Three photos" };

function CreateBookPage() {
  const [title, setTitle] = useState("");
  const [photos, setPhotos] = useState<CreationPhoto[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [layouts, setLayouts] = useState<PageLayout[]>([]);
  const [step, setStep] = useState<"photos" | "editor">("photos");
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [loaded, setLoaded] = useState(false);
  const urls = useRef(new Set<string>());

  const makeUrl = (file: Blob) => {
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return url;
  };

  // Restore a draft saved in this browser.
  useEffect(() => {
    const activeUrls = urls.current;
    loadLocalDraft()
      .then((d) => {
        if (!d) return;
        setTitle(d.title);
        setPhotos(d.photos.map((p) => ({ id: p.id, name: p.name, file: p.file as File, url: makeUrl(p.file) })));
        setOrder(d.order);
        setLayouts(d.layouts);
        setStep(d.step);
      })
      .catch(() => setSaveStatus("Your saved draft could not be loaded in this browser."))
      .finally(() => setLoaded(true));
    return () => {
      activeUrls.forEach((url) => URL.revokeObjectURL(url));
      activeUrls.clear();
    };
  }, []);

  const persist = async (manual: boolean) => {
    try {
      await saveLocalDraft({
        title, step, order, layouts,
        photos: photos.map((p) => ({ id: p.id, name: p.name, file: p.file })),
        savedAt: new Date().toISOString(),
      });
      if (manual) setSaveStatus(`Draft saved in this browser at ${new Date().toLocaleTimeString()}.`);
    } catch {
      setSaveStatus("Could not save your draft. Your browser may be out of space or in private mode.");
    }
  };

  // Autosave so refreshing keeps the work.
  useEffect(() => {
    if (loaded) void persist(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, title, photos, order, layouts, step]);

  const byId = new Map(photos.map((p) => [p.id, p]));
  const pages = buildPages(order, layouts);

  const removePhoto = (photo: CreationPhoto) => {
    URL.revokeObjectURL(photo.url);
    urls.current.delete(photo.url);
    setPhotos((c) => c.filter((p) => p.id !== photo.id));
    setOrder((c) => c.filter((id) => id !== photo.id));
  };

  if (step === "editor") {
    return (
      <section className="container-page py-10 md:py-16">
        <h1 className="break-words text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Your draft is saved in this browser only (not in the cloud). Clearing browser data removes it.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setStep("photos")}><ArrowLeft /> Back to photos</Button>
          <Button onClick={() => void persist(true)}><Save /> Save draft</Button>
        </div>
        {saveStatus && <p role="status" className="mt-3 text-sm text-muted-foreground">{saveStatus}</p>}

        <h2 className="mt-10 text-2xl">Photo order</h2>
        <ol className="mt-4 space-y-2">
          {order.map((id, i) => {
            const p = byId.get(id);
            if (!p) return null;
            return (
              <li key={id} className="flex items-center gap-3 rounded-md border border-border bg-card p-2">
                <span className="w-6 text-center text-sm text-muted-foreground">{i + 1}</span>
                <img src={p.url} alt={p.name} className="h-12 w-12 rounded object-cover" />
                <span className="min-w-0 flex-1 break-all text-sm">{p.name}</span>
                <Button variant="ghost" size="icon" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => setOrder((c) => moveItem(c, i, i - 1))}><ArrowUp /></Button>
                <Button variant="ghost" size="icon" aria-label={`Move ${p.name} down`} disabled={i === order.length - 1} onClick={() => setOrder((c) => moveItem(c, i, i + 1))}><ArrowDown /></Button>
              </li>
            );
          })}
        </ol>

        <h2 className="mt-10 text-2xl">Pages ({pages.length})</h2>
        <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page, i) => (
            <li key={i} className="rounded-md border border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">Page {i + 1}</span>
                <select
                  aria-label={`Layout for page ${i + 1}`}
                  className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                  value={page.layout}
                  onChange={(e) => {
                    const v = Number(e.target.value) as PageLayout;
                    setLayouts(() => {
                      const next = pages.map((pg) => pg.layout);
                      next[i] = v;
                      return next;
                    });
                  }}
                >
                  {([1, 2, 3] as PageLayout[]).map((n) => <option key={n} value={n}>{LAYOUT_LABELS[n]}</option>)}
                </select>
              </div>
              <div className={`mt-3 grid aspect-square gap-1 bg-muted p-1 ${page.layout === 1 ? "grid-cols-1" : page.layout === 2 ? "grid-cols-2" : "grid-cols-2 grid-rows-2"}`}>
                {page.photoIds.map((id, j) => {
                  const p = byId.get(id);
                  return p ? <img key={id} src={p.url} alt={p.name} className={`h-full w-full object-cover ${page.layout === 3 && j === 0 ? "row-span-2" : ""}`} /> : null;
                })}
              </div>
              {page.photoIds.length < page.layout && <p className="mt-2 text-xs text-muted-foreground">Not enough photos left to fill this page.</p>}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="container-page py-10 md:py-16">
      <h1 className="text-4xl sm:text-5xl">Start your book</h1>
      <p className="mt-3 text-sm text-muted-foreground">Your title and photos are saved in this browser only (not in the cloud).</p>
      <div className="mt-8 max-w-xl space-y-6">
        <div className="space-y-2">
          <Label htmlFor="book-title">Book title</Label>
          <Input id="book-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="My favourite memories" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="book-photos">Add photos</Label>
          <Input
            id="book-photos"
            type="file"
            accept="image/*"
            multiple
            className="h-auto min-h-10 max-w-full"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              const images = files.filter((file) => file.type.startsWith("image/"));
              setError(images.length < files.length ? "Please choose image files only." : "");
              const added = images.map((file) => ({ id: crypto.randomUUID(), name: file.name, url: makeUrl(file), file }));
              setPhotos((current) => [...current, ...added]);
              setOrder((current) => [...current, ...added.map((a) => a.id)]);
              event.target.value = "";
            }}
          />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
      </div>
      <div className="mt-10 border-t border-border pt-6">
        <h2 className="break-words text-2xl">{title.trim() || "Your photos"}</h2>
        <p aria-live="polite" className="mt-2 text-sm text-muted-foreground">{photos.length} photos added</p>
        {photos.length === 0 ? (
          <p className="mt-6 text-muted-foreground">No photos added yet.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <li key={photo.id} className="min-w-0 overflow-hidden rounded-md border border-border bg-card">
                <img src={photo.url} alt={photo.name} className="aspect-square w-full object-contain bg-muted" />
                <div className="flex items-center gap-2 p-3">
                  <span className="min-w-0 flex-1 break-all text-sm">{photo.name}</span>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${photo.name}`} title={`Remove ${photo.name}`} onClick={() => removePhoto(photo)}><Trash2 /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8 space-y-3">
          {validationError && <p id="creation-validation" role="alert" className="text-sm text-destructive">{validationError}</p>}
          {saveStatus && <p role="status" className="text-sm text-muted-foreground">{saveStatus}</p>}
          <Button aria-describedby={validationError ? "creation-validation" : undefined} onClick={() => {
            const result = prepareCreationDraft(title, photos);
            if (!result.ok) {
              setValidationError(result.field === "title" ? "Please enter a book title." : "Please add at least one photo.");
              document.getElementById(result.field === "title" ? "book-title" : "book-photos")?.focus();
              return;
            }
            setValidationError("");
            setTitle(result.draft.title);
            setStep("editor");
            window.scrollTo({ top: 0, behavior: "instant" });
          }}>Continue to editor <ArrowRight /></Button>
        </div>
      </div>
    </section>
  );
}
