import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookStudio } from "@/components/book/BookStudio";
import { OrderBookDialog } from "@/components/book/OrderBookDialog";
import { DesignGallery } from "@/components/book/DesignGallery";
import { getDesignTemplate, selectCoverDesign, type DesignTemplate } from "@/lib/book/design-templates";
import { getBookTheme, getThemeTemplates } from "@/lib/book/themes";
import { migrateStudio, padStudioPages, removeStudioPhoto, type StudioDesign } from "@/lib/book/studio";
import { MIN_PAGES } from "@/lib/catalog";
import { PRODUCT_CHOICE_KEY } from "@/lib/shop";
import { useAuth } from "@/lib/auth";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { STUDIO_ORDER_SIZES, printedPageCount, saveDesignToAccount } from "@/lib/book/cloud-save";
import { prepareCreationDraft, type CreationPhoto } from "@/lib/book/creation-draft";
import { loadLocalDraft, saveLocalDraft, startNewDraft, type PageLayout, type StoredDraft } from "@/lib/book/local-draft";
import { DraftsButton } from "@/components/book/DraftsButton";

export const Route = createFileRoute("/create")({
  validateSearch: (search: Record<string, unknown>): { occasion?: string; template?: string; blank?: boolean; fresh?: boolean } => ({
    ...(search['fresh'] === true || search['fresh'] === "true" ? { fresh: true } : {}),
    ...(search['blank'] === true || search['blank'] === "true" || search['blank'] === 1 ? { blank: true } : {}),
    ...(typeof search['occasion'] === "string" ? { occasion: search['occasion'] } : {}),
    ...(typeof search['template'] === "string" ? { template: search['template'] } : {}),
  }),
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
  const search = Route.useSearch();
  const navigate = useNavigate();
  const handledSelection = useRef("");
  const [themeId, setThemeId] = useState<string | undefined>();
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
  const [cloudProjectId, setCloudProjectId] = useState<string | undefined>();
  const [orderOpen, setOrderOpen] = useState(false);
  const urls = useRef(new Set<string>());
  const { user } = useAuth();

  const makeUrl = (file: Blob) => {
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return url;
  };

  /** Shows a stored book in the editor (used on first load and when switching books). */
  const applyDraft = (d: StoredDraft) => {
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    urls.current.clear();
    setTitle(d.title);
    setPhotos(d.photos.map((p) => ({ id: p.id, name: p.name, file: p.file as File, url: makeUrl(p.file) })));
    setOrder(d.order);
    setLayouts(d.layouts);
    setStep(d.step);
    const migrated = migrateStudio(d);
    setStudio(migrated);
    setThemeId(migrated.occasionId);
    setCloudProjectId(d.cloudProjectId);
  };

  // Restore a draft saved in this browser.
  useEffect(() => {
    const activeUrls = urls.current;
    loadLocalDraft()
      .then((d) => { if (d) applyDraft(d); })
      .catch(() => setSaveStatus("Your saved draft could not be loaded in this browser."))
      .finally(() => setLoaded(true));
    return () => {
      activeUrls.forEach((url) => URL.revokeObjectURL(url));
      activeUrls.clear();
    };
  }, []);

  // Wait for the browser draft before applying a linked cover: never overwrite customer work silently.
  useEffect(() => {
    if (!loaded) return;
    const theme = getBookTheme(search.occasion);
    const template = getDesignTemplate(search.template);
    const key = `${search.occasion ?? ""}:${search.template ?? ""}:${search.blank ? "blank" : ""}`;
    if (handledSelection.current === key) return;
    handledSelection.current = key;
    if (!theme || !template || !getThemeTemplates(theme).some((t) => t.id === template.id)) {
      if (search.blank) {
        // The theme picker already asked before replacing a draft in progress.
        // A blank book starts with the minimum page count, all empty, like a fresh printed book.
        const blank = migrateStudio({ title: "", order: [], layouts: [] });
        setStudio({ ...blank, ...productChoice(), pages: padStudioPages([], MIN_PAGES) });
        setTitle("");
        setStep("editor");
        void navigate({ to: "/create", search: {}, replace: true });
        return;
      }
      if (!studio) void navigate({ to: "/themes" });
      return;
    }
    if (!search.fresh && studio?.templateId && studio.templateId !== template.id && !window.confirm(`Use "${template.name}" for your saved book? Cover styling will change. Your photos, text and interior pages are kept.`)) return;
    const base = search.fresh || !studio ? migrateStudio({ title: search.fresh ? template.name : title || template.name, order: search.fresh ? [] : order, layouts: search.fresh ? [] : layouts }) : studio;
    const next = { ...selectCoverDesign(base, template, theme.id, order), ...(search.fresh || !studio ? productChoice() : {}) };
    setStudio(next);
    setTitle(next.front.title);
    setThemeId(theme.id);
    setStep("editor");
    void navigate({ to: "/create", search: {}, replace: true });
    // Apply the incoming selection once, after draft restoration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, search.occasion, search.template, search.blank]);

  const persist = async (manual: boolean) => {
    try {
      await saveLocalDraft({
        title, step, order, layouts,
        ...(studio ? { studio } : {}),
        ...(cloudProjectId ? { cloudProjectId } : {}),
        photos: photos.map((p) => ({ id: p.id, name: p.name, file: p.file })),
        savedAt: new Date().toISOString(),
      });
      if (manual) setSaveStatus(`Draft saved in this browser at ${new Date().toLocaleTimeString()}.`);
    } catch {
      setSaveStatus("Could not save your draft. Your browser may be out of space or in private mode.");
    }
  };

  /** Size, cover and finish picked on a product page, applied to a newly started book. */
  const productChoice = (): Partial<Pick<StudioDesign, "sizeId" | "finish" | "binding">> => {
    try {
      const c = JSON.parse(localStorage.getItem(PRODUCT_CHOICE_KEY) ?? "null") as { size?: string; finish?: string; cover?: string } | null;
      return {
        ...(c?.size === "square-20" || c?.size === "square-30" ? { sizeId: c.size } : {}),
        ...(c?.finish === "gloss" || c?.finish === "matte" ? { finish: c.finish } : {}),
        ...(c?.cover === "softcover" ? { binding: "softcover" as const } : c?.cover ? { binding: "hardcover" as const } : {}),
      };
    } catch { return {}; }
  };

  /** Manual save: always to this browser, and to the account too when the visitor is signed in. */
  const saveEverywhere = async () => {
    await persist(true);
    if (!user || AUTH_BYPASS || !studio) return;
    const pages = printedPageCount(studio.pages.length);
    if (pages === null) { setSaveStatus("Saved in this browser. Books over 100 pages can't be saved to your account yet."); return; }
    try {
      setSaveStatus("Saving to your account…");
      const id = await saveDesignToAccount({
        userId: user.id, existingId: cloudProjectId, title, design: studio,
        photos: photos.map((p) => ({ id: p.id, file: p.file })),
        options: { size: STUDIO_ORDER_SIZES[0]!, cover: studio.binding, pages },
        onProgress: ({ done, total }) => total && setSaveStatus(`Uploading photos to your account: ${done} of ${total}`),
      });
      setCloudProjectId(id);
      setSaveStatus(`Saved to your account at ${new Date().toLocaleTimeString()}. Open it from My books on any device.`);
    } catch (err) {
      setSaveStatus(`Saved in this browser only. Account save failed: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  };

  // Autosave so refreshing keeps the work: debounced (400 ms) so typing or dragging writes once,
  // and flushed straight away when the tab is hidden or closed.
  const persistRef = useRef(persist);
  persistRef.current = persist;
  const pendingSave = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (pendingSave.current) clearTimeout(pendingSave.current);
    pendingSave.current = setTimeout(() => { pendingSave.current = null; void persistRef.current(false); }, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, title, photos, order, layouts, step, studio, cloudProjectId]);
  /** Writes any unsaved change now, so a book is complete in the store before it is put away or swapped. */
  const saveNow = async () => {
    if (pendingSave.current) { clearTimeout(pendingSave.current); pendingSave.current = null; }
    if (loaded) await persistRef.current(false);
  };
  useEffect(() => {
    const flush = () => {
      if (!pendingSave.current) return;
      clearTimeout(pendingSave.current);
      pendingSave.current = null;
      void persistRef.current(false);
    };
    const onVisibility = () => { if (document.visibilityState === "hidden") flush(); };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { window.removeEventListener("pagehide", flush); document.removeEventListener("visibilitychange", onVisibility); flush(); };
  }, []);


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
    if (studio.templateId && studio.templateId !== t.id &&
      !window.confirm(`Apply "${t.name}"? Cover styling will change. Your title, photos, captions and interior pages are kept.`)) return;
    setStudio(selectCoverDesign(studio, t, themeId ?? studio.occasionId ?? "general", order));
    setStep("editor");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  if (step === "designs" && studio) {
    return <DesignGallery currentId={studio.templateId} initialThemeId={themeId ?? studio.occasionId} onThemeChange={setThemeId} onUse={useDesign} onBack={() => setStep(studio.templateId ? "editor" : "photos")} />;
  }

  if (step === "editor" && studio) {
    return <>
      <BookStudio design={studio} photos={photos} order={order} saveStatus={saveStatus}
      onChange={(next) => { setStudio(next); setTitle(next.front.title); }}
      onOrderChange={setOrder} onSave={saveEverywhere} onBack={() => setStep("photos")} onDesigns={() => setStep("designs")} onAddPhotos={addPhotos} onOrder={() => setOrderOpen(true)}
      draftsSlot={<DraftsButton beforeSwitch={saveNow} onOpened={(d) => { applyDraft(d); setSaveStatus(`Opened "${d.studio?.front.title || d.title || "Untitled book"}".`); }} onNew={async () => { await saveNow(); await startNewDraft(); void navigate({ to: "/themes" }); }} />} />
      <OrderBookDialog open={orderOpen} onOpenChange={setOrderOpen} title={title} design={studio}
        photos={photos.map((p) => ({ id: p.id, file: p.file }))} cloudProjectId={cloudProjectId} onSaved={setCloudProjectId}
        onFillPages={(target) => setStudio((s) => s ? { ...s, pages: padStudioPages(s.pages, target) } : s)} />
    </>;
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
