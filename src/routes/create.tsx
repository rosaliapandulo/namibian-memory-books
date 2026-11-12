import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookStudio } from "@/components/book/BookStudio";
import { DesignGallery } from "@/components/book/DesignGallery";
import { applyDesignTemplate, hasCustomStyling, type DesignTemplate } from "@/lib/book/design-templates";
import { migrateStudio, removeStudioPhoto, type StudioDesign } from "@/lib/book/studio";
import { prepareCreationDraft, type CreationPhoto } from "@/lib/book/creation-draft";
import { loadLocalDraft, saveLocalDraft, type PageLayout } from "@/lib/book/local-draft";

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



function CreateBookPage() {
  const [title, setTitle] = useState("");
  const [photos, setPhotos] = useState<CreationPhoto[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [layouts, setLayouts] = useState<PageLayout[]>([]);
  const [step, setStep] = useState<"photos" | "designs" | "editor">("photos");
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [studio, setStudio] = useState<StudioDesign | null>(null);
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
        setStudio(migrateStudio(d));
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
        ...(studio ? { studio } : {}),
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
  }, [loaded, title, photos, order, layouts, step, studio]);


  const addPhotos = (files: File[]) => {
    const added = files.filter((f) => f.type.startsWith("image/")).map((file) => ({ id: crypto.randomUUID(), name: file.name, url: makeUrl(file), file }));
    setPhotos((current) => [...current, ...added]);
    setOrder((current) => [...current, ...added.map((a) => a.id)]);
    return added.map((a) => a.id);
  };

  const removePhoto = (photo: CreationPhoto) => {
    URL.revokeObjectURL(photo.url);
    urls.current.delete(photo.url);
    setPhotos((c) => c.filter((p) => p.id !== photo.id));
    setOrder((c) => c.filter((id) => id !== photo.id));
    setStudio((current) => current ? removeStudioPhoto(current, photo.id) : null);
  };

  if (!loaded) return <section className="container-page py-16"><p role="status">Loading your draft…</p></section>;

  const useDesign = (t: DesignTemplate) => {
    if (!studio) return;
    if (studio.templateId !== t.id && hasCustomStyling(studio) &&
      !window.confirm(`Apply "${t.name}"? Your cover colours, fonts and page layouts will be replaced. Your title, photos and captions are kept.`)) return;
    setStudio(applyDesignTemplate(studio, t, order));
    setStep("editor");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  if (step === "designs" && studio) {
    return <DesignGallery currentId={studio.templateId} onUse={useDesign} onBack={() => setStep(studio.templateId ? "editor" : "photos")} />;
  }

  if (step === "editor" && studio) {
    return <BookStudio design={studio} photos={photos} order={order} saveStatus={saveStatus}
      onChange={(next) => { setStudio(next); setTitle(next.front.title); }}
      onOrderChange={setOrder} onSave={() => persist(true)} onBack={() => setStep("photos")} onDesigns={() => setStep("designs")} onAddPhotos={addPhotos} />;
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
            setStudio((current) => current ? { ...current, front: { ...current.front, title: result.draft.title } } : migrateStudio({ title: result.draft.title, order, layouts }));
            setStep(studio?.templateId ? "editor" : "designs");
            window.scrollTo({ top: 0, behavior: "instant" });
          }}>Continue to editor <ArrowRight /></Button>
        </div>
      </div>
    </section>
  );
}
