import { localUuid } from "@/lib/local-uuid";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Fragment, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EditorSkeleton, PanelSkeleton } from "@/components/book/EditorSkeleton";
import { createPanelLoader } from "@/lib/book/editor-panels";
import { catalogTemplate, catalogTemplates } from "@/lib/book/template-catalog";
import { useTemplateCatalog } from "@/lib/book/template-catalog-client";
import { applyLook, hasCustomStyling, lookWouldOverwrite, selectCoverDesign, type DesignTemplate } from "@/lib/book/design-templates";
import { getBookTheme } from "@/lib/book/themes";
import { getOccasion } from "@/lib/occasions";
import { getLinenSamplePhoto, normalizeLinenConfig } from "@/lib/book/linen";
import { buildStudioFromProductChoice } from "@/lib/book/product-launch";
import { migrateStudio, padStudioPages, removeStudioPhoto, syncLinenCover, withoutTemplatePainting, type StudioDesign } from "@/lib/book/studio";
import { isBookKind, isTrimId, bookLimits, PAGE_COUNTS } from "@/lib/book/trims";
import { getShopProduct, PRODUCT_CHOICE_KEY } from "@/lib/shop";
import { parseStoredChoice } from "@/lib/order-choice";
import { useAuth } from "@/lib/auth";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { STUDIO_ORDER_SIZES, printedPageCount, saveDesignToAccount } from "@/lib/book/cloud-save";
import { prepareCreationDraft, type CreationPhoto } from "@/lib/book/creation-draft";
import { consumePendingProductPhoto, loadLocalDraft, saveLocalDraft, startNewDraft, type PageLayout, type StoredDraft } from "@/lib/book/local-draft";
import { loadSamplePhotos } from "@/lib/book/sample-photo-files";
import { StorageFullError, requestPersistence } from "@/lib/book/storage-quota";
import { DraftsButton } from "@/components/book/DraftsButton";
import { StudioShell } from "@/components/book/StudioShell";
import { shellFromSearch } from "@/lib/book/studio-shell";
import { resolveStudioLocation, type StudioLocation } from "@/lib/book/studio-location";
import { TaskOutline } from "@/components/book/TaskOutline";
import { clearHistory, createHistory, recordChange, undoTo, type History } from "@/lib/book/design-history";

// The editor, the order dialog and the theme gallery are separate downloads: the editor starts loading
// at the same time as the saved draft is read, and the other two are fetched when the browser is idle.
const loadStudio = createPanelLoader(() => import("@/components/book/BookStudio"));
const loadOrder = createPanelLoader(() => import("@/components/book/OrderBookDialog"));
const loadGallery = createPanelLoader(() => import("@/components/book/DesignGallery"));
const BookStudio = lazy(() => loadStudio.load().then((m) => ({ default: m.BookStudio })));
const OrderBookDialog = lazy(() => loadOrder.load().then((m) => ({ default: m.OrderBookDialog })));
const DesignGallery = lazy(() => loadGallery.load().then((m) => ({ default: m.DesignGallery })));

export const Route = createFileRoute("/create")({
  validateSearch: (search: Record<string, unknown>): { product?: string; size?: string; finish?: string; occasion?: string; template?: string; blank?: boolean; fresh?: boolean; shell?: "classic" } => ({
    ...(shellFromSearch(search['shell']) === "classic" ? { shell: "classic" as const } : {}),
    ...(search['fresh'] === true || search['fresh'] === "true" ? { fresh: true } : {}),
    ...(search['blank'] === true || search['blank'] === "true" || search['blank'] === 1 ? { blank: true } : {}),
    ...(typeof search['product'] === "string" ? { product: search['product'] } : {}),
    ...(typeof search['size'] === "string" ? { size: search['size'] } : {}),
    ...(typeof search['finish'] === "string" ? { finish: search['finish'] } : {}),
    ...(typeof search['occasion'] === "string" ? { occasion: search['occasion'] } : {}),
    ...(typeof search['template'] === "string" ? { template: search['template'] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Start your book | Goodness Bindery" },
      { name: "description", content: "Start your personalised photo book with a title and your favourite photos." },
      { property: "og:title", content: "Start your book | Goodness Bindery" },
      { property: "og:description", content: "Choose a title and add photos to your personalised memory book." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CreateBookPage,
});



function CreateBookPage() {
  const search = Route.useSearch();
  const { catalog, ready: templatesReady } = useTemplateCatalog(!!search.template);
  const navigate = useNavigate();
  const { confirm, dialog: confirmDialog } = useConfirm();
  /** ?shell=classic keeps the older editor layout; it is carried through the clean-up navigations below. */
  const keepShell = search.shell === "classic" ? { shell: "classic" as const } : {};
  const classic = search.shell === "classic";
  const handledSelection = useRef("");
  const [themeId, setThemeId] = useState<string | undefined>();
  const themeTriggerRef = useRef<HTMLElement | null>(null);
  const [title, setTitle] = useState("");
  const [photos, setPhotos] = useState<CreationPhoto[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [layouts, setLayouts] = useState<PageLayout[]>([]);
  const [step, setStep] = useState<"photos" | "designs" | "editor">("photos");
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [loaded, setLoaded] = useState(false);
  const loadFailed = useRef(false);
  const initializingProduct = useRef(false);
  const pendingSave = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [studio, setStudio] = useState<StudioDesign | null>(null);
  const studioRef = useRef(studio);
  studioRef.current = studio;
  const [studioLocation, setStudioLocation] = useState<StudioLocation>();
  const [editorGeneration, setEditorGeneration] = useState(0);
  const rememberStudioLocation = useCallback((next: StudioLocation) => {
    setStudioLocation((previous) => previous?.section === next.section && previous?.pageId === next.pageId && previous?.pageIndex === next.pageIndex ? previous : next);
  }, []);
  const [cloudProjectId, setCloudProjectId] = useState<string | undefined>();
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderSeen, setOrderSeen] = useState(false);
  /** The theme gallery opens over the editor, so the page, tool and undo history stay exactly where they were. */
  const [themesOpen, setThemesOpen] = useState(false);
  const urls = useRef(new Set<string>());
  /** One undo list for the whole editor: a theme or look change made here is one step in it, like any edit in the editor. */
  const history = useRef<History<StudioDesign>>(createHistory());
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
    clearHistory(history.current); // a different book: Undo must never bring back the old one
    setStudioLocation(resolveStudioLocation(migrated.pages, d.studioLocation));
    setEditorGeneration((generation) => generation + 1);
    setStudio(migrated);
    setThemeId(migrated.occasionId);
    setCloudProjectId(d.cloudProjectId);
  };

  // Restore a draft saved in this browser.
  useEffect(() => {
    void loadStudio.preload();
    const activeUrls = urls.current;
    loadLocalDraft()
      .then((d) => { if (d) applyDraft(d); })
      .catch(() => {
        // Never autosave over a draft we could not read: the empty editor would replace the real book.
        loadFailed.current = true;
        setSaveStatus("Your saved draft could not be loaded in this browser. Saving is paused to protect it. Reload the page to try again.");
      })
      .finally(() => setLoaded(true));
    return () => {
      activeUrls.forEach((url) => URL.revokeObjectURL(url));
      activeUrls.clear();
    };
  }, []);

  // Wait for the browser draft before applying a linked product or cover: never overwrite customer work silently.
  useEffect(() => {
    if (!loaded) return;
    if (search.product) {
      const productKey = `product:${search.product}:${search.size ?? ""}:${search.finish ?? ""}:${search.occasion ?? ""}:${search.fresh ? "fresh" : ""}`;
      if (handledSelection.current === productKey) return;
      handledSelection.current = productKey;
      initializingProduct.current = true;
      if (pendingSave.current) {
        clearTimeout(pendingSave.current);
        pendingSave.current = null;
      }
      const productSlug = search.product;
      const sizeParam = search.size;
      const finishParam = search.finish;
      const occasionParam = search.occasion;
      void (async () => {
        try {
          await startNewDraft();
          urls.current.forEach((url) => URL.revokeObjectURL(url));
          urls.current.clear();
          setPhotos([]);
          setOrder([]);
          setLayouts([]);
          setCloudProjectId(undefined);
          clearHistory(history.current);

          const shopProduct = getShopProduct(productSlug);
          const rawStored = (() => {
            try {
              return parseStoredChoice(localStorage.getItem(PRODUCT_CHOICE_KEY));
            } catch {
              return null;
            }
          })();
          const storedChoice =
            rawStored && (!rawStored.product || rawStored.product === productSlug)
              ? rawStored
              : undefined;
          const isLinenProduct =
            productSlug === "linen-photo-book" ||
            shopProduct?.cover === "linen" ||
            (!shopProduct && storedChoice?.cover === "linen");

          const validSize = isTrimId(sizeParam) ? sizeParam : undefined;
          const validFinish =
            !isLinenProduct && (finishParam === "gloss" || finishParam === "matte")
              ? finishParam
              : undefined;
          const validOccasion =
            occasionParam && getOccasion(occasionParam) ? occasionParam : undefined;

          const linenConfig = isLinenProduct
            ? normalizeLinenConfig(storedChoice?.linen)
            : undefined;

          let nextPhotos: CreationPhoto[] = [];
          let nextOrder: string[] = [];
          let coverPhotoId: string | null = null;

          const pendingBlob = await consumePendingProductPhoto();
          if (pendingBlob && (!isLinenProduct || linenConfig?.coverStyle === "photo-window")) {
            const file =
              pendingBlob instanceof File
                ? pendingBlob
                : new File([pendingBlob], "cover-photo.jpg", {
                    type: pendingBlob.type || "image/jpeg",
                  });
            const id = localUuid();
            nextPhotos = [{ id, name: file.name, file, url: makeUrl(file) }];
            nextOrder = [id];
            coverPhotoId = id;
          } else if (
            isLinenProduct &&
            linenConfig?.coverStyle === "photo-window" &&
            linenConfig.photoId?.startsWith("sample:")
          ) {
            const sample = getLinenSamplePhoto(linenConfig.photoId);
            if (sample) {
              const [loadedFile] = await loadSamplePhotos(fetch, [sample.url]);
              if (loadedFile) {
                const named = new File([loadedFile], `Sample - ${sample.label}.jpg`, {
                  type: loadedFile.type || "image/jpeg",
                });
                const id = localUuid();
                nextPhotos = [{ id, name: named.name, file: named, url: makeUrl(named) }];
                nextOrder = [id];
                coverPhotoId = id;
              }
            }
          }

          const nextStudio = buildStudioFromProductChoice({
            productSlug,
            size: validSize,
            finish: validFinish,
            occasion: validOccasion,
            linen: linenConfig,
            coverPhotoId,
            storedChoice,
          });

          setPhotos(nextPhotos);
          setOrder(nextOrder);
          setLayouts([]);
          setCloudProjectId(undefined);
          clearHistory(history.current);
          studioRef.current = nextStudio;
          setStudio(nextStudio);
          setTitle(nextStudio.front.title);
          setThemeId(nextStudio.occasionId);
          setStep("editor");
          setStudioLocation({ section: "front" });
          setEditorGeneration((generation) => generation + 1);

          await navigate({ to: "/create", search: keepShell, replace: true });
        } finally {
          initializingProduct.current = false;
          if (pendingSave.current) clearTimeout(pendingSave.current);
          pendingSave.current = setTimeout(() => {
            pendingSave.current = null;
            if (!initializingProduct.current) void persistRef.current(false);
          }, 0);
        }
      })();
      return;
    }

    if (initializingProduct.current || !templatesReady) return;
    const theme = getBookTheme(search.occasion);
    const template = catalogTemplate(search.template, catalog);
    const key = `${search.occasion ?? ""}:${search.template ?? ""}:${search.blank ? "blank" : ""}:${search.fresh ? "fresh" : ""}`;
    if (handledSelection.current === key) return;
    handledSelection.current = key;
    if (!theme || !template || !catalogTemplates(catalog, theme).some((t) => t.id === template.id)) {
      if (search.blank || !studioRef.current) {
        // A blank book starts with the minimum page count, all empty, like a fresh printed book.
        const blank = migrateStudio({ title: "", order: [], layouts: [] });
        const chosenProduct = productChoice();
        const baseChosen = { ...blank, ...chosenProduct };
        const chosen =
          chosenProduct.coverStock === "linen"
            ? syncLinenCover({ ...baseChosen, binding: "hardcover" }, chosenProduct.linen ?? {})
            : baseChosen;
        clearHistory(history.current);
        setStudioLocation(undefined);
        setEditorGeneration((generation) => generation + 1);
        const initialized = { ...chosen, pages: padStudioPages([], startPagesFor(chosen)) };
        studioRef.current = initialized;
        setStudio(initialized);
        setTitle(initialized.front.title);
        setStep("editor");
        if (search.blank) void navigate({ to: "/create", search: keepShell, replace: true });
        return;
      }
      return;
    }
    const existingTemplate = !search.fresh && studio?.templateId ? studio.templateId : undefined;
    const sameTemplate = existingTemplate === template.id;
    const sameEdition = (studio?.coverEdition ?? undefined) === (template.coverEdition ?? undefined) && !template.activeArt;
    const hasLegacyPainting = !!studio && withoutTemplatePainting(studio.front) !== studio.front;
    if (existingTemplate && sameTemplate && sameEdition && !hasLegacyPainting) {
      if (studio && studio.occasionId !== theme.id) setStudio({ ...studio, occasionId: theme.id });
      setThemeId(theme.id);
      setStep("editor");
      void navigate({ to: "/create", search: keepShell, replace: true });
      return;
    }
    const ask = existingTemplate && !sameTemplate
      ? { title: `Use "${template.name}" for your saved book?`, description: "Cover styling will change. Your photos, text and interior pages are kept.", confirmLabel: "Use this design" }
      : existingTemplate && sameTemplate && !sameEdition && studio && hasCustomStyling(studio)
        ? { title: `Apply this cover edition of "${template.name}"?`, description: "Cover styling will change. Your photos, text and interior pages are kept.", confirmLabel: "Apply edition" }
        : null;
    const apply = () => {
    const base = search.fresh || !studio ? migrateStudio({ title: search.fresh ? template.name : title || template.name, order: search.fresh ? [] : order, layouts: search.fresh ? [] : layouts }) : studio;
    const isNew = search.fresh || !studio;
    // The shape, kind and page count picked on the product page apply to a new book before the theme lays its pages out.
    const shaped = isNew ? { ...base, ...productChoice() } : base;
    const themed = selectCoverDesign(shaped, template, theme.id, order);
    const next = isNew ? { ...themed, pages: padStudioPages(themed.pages, startPagesFor(themed)) } : themed;
    if (isNew) {
      clearHistory(history.current);
      setStudioLocation(undefined);
      setEditorGeneration((generation) => generation + 1);
    } else if (studio) recordChange(history.current, studio);
    setStudio(next);
    setTitle(next.front.title);
    setThemeId(theme.id);
    setStep("editor");
    void navigate({ to: "/create", search: keepShell, replace: true });
    };
    if (ask) { void confirm(ask).then((ok) => { if (ok) apply(); }); return; }
    apply();
    // Apply the incoming selection once, after draft restoration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, templatesReady, catalog, search.product, search.size, search.finish, search.occasion, search.template, search.blank, search.fresh]);

  const persist = async (manual: boolean) => {
    if (loadFailed.current) return false;
    try {
      await saveLocalDraft({
        title, step, order, layouts,
        ...(studio ? { studio } : {}),
        ...(studioLocation ? { studioLocation } : {}),
        ...(cloudProjectId ? { cloudProjectId } : {}),
        photos: photos.map((p) => ({ id: p.id, name: p.name, file: p.file })),
        savedAt: new Date().toISOString(),
      });
      if (manual) {
        setSaveStatus(`Saved on this device at ${new Date().toLocaleTimeString()}.`);
        void requestPersistence(); // asked after a deliberate save, not on page load
      }
      return true;
    } catch (e) {
      const message = e instanceof StorageFullError ? e.message : "Could not save your draft. Your browser may be out of space or in private mode.";
      setSaveStatus(message);
      return false;
    }
  };

  /** Page count a new book starts with: the count picked on the product page when it suits the kind, else the kind's smallest. */
  const startPagesFor = (design: Pick<StudioDesign, "sizeId" | "kind">): number => {
    const { min, kind } = bookLimits(design);
    try {
      const c = JSON.parse(localStorage.getItem(PRODUCT_CHOICE_KEY) ?? "null") as { pages?: number } | null;
      if (typeof c?.pages === "number" && PAGE_COUNTS[kind].includes(c.pages)) return c.pages;
    } catch { /* no stored choice */ }
    return min;
  };

  /** Size, cover and finish picked on a product page, applied to a newly started book. */
  const productChoice = (): Partial<Pick<StudioDesign, "sizeId" | "kind" | "finish" | "binding" | "coverStock" | "linen">> => {
    try {
      const c = parseStoredChoice(localStorage.getItem(PRODUCT_CHOICE_KEY));
      const isLinen = c?.cover === "linen" || c?.product === "linen-photo-book";
      return {
        ...(isTrimId(c?.size) ? { sizeId: c.size } : {}),
        ...(isBookKind(c?.kind) ? { kind: c.kind } : {}),
        ...(!isLinen && (c?.finish === "gloss" || c?.finish === "matte") ? { finish: c.finish } : {}),
        ...(isLinen ? { coverStock: "linen" as const, binding: "hardcover" as const, linen: normalizeLinenConfig(c?.linen) } : {}),
        ...(!isLinen && c?.cover === "softcover" ? { binding: "softcover" as const, coverStock: "softcover" as const } : !isLinen && c?.cover ? { binding: "hardcover" as const, coverStock: "hardcover" as const } : {}),
      };
    } catch { return {}; }
  };

  /** Manual save: always to this browser, and to the account too when the visitor is signed in. */
  const saveEverywhere = async () => {
    // Never replace a book (even through a manual Save) after an incomplete restore.
    if (loadFailed.current) return;
    const savedLocally = await persist(true);
    if (!user || AUTH_BYPASS || !studio) return;
    const pages = printedPageCount(studio.pages.length, bookLimits(studio).kind);
    if (pages === null) {
      if (savedLocally) setSaveStatus("Saved on this device. Books over 100 pages can't be saved to your account yet.");
      return;
    }
    try {
      setSaveStatus("Saving to your account…");
      const id = await saveDesignToAccount({
        userId: user.id, existingId: cloudProjectId, title, design: studio,
        photos: photos.map((p) => ({ id: p.id, file: p.file })),
        options: { size: studio.sizeId ?? STUDIO_ORDER_SIZES[0]!, cover: studio.coverStock ?? studio.binding, pages },
        onProgress: ({ done, total }) => total && setSaveStatus(`Uploading photos to your account: ${done} of ${total}`),
      });
      setCloudProjectId(id);
      const accountConfirmation = `Saved to your account at ${new Date().toLocaleTimeString()}.`;
      setSaveStatus(savedLocally
        ? `${accountConfirmation} Open it from My books on any device.`
        : `${accountConfirmation} Could not save a copy in this browser. Open the account copy from My books.`);
    } catch {
      setSaveStatus(savedLocally
        ? "Saved on this device only. Could not save to your account. Check your connection and try Save again."
        : "Could not save this draft on this device or to your account. Keep the editor open, check browser storage and your connection, then try Save again.");
    }
  };

  useEffect(() => {
    if (!loaded) return;
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const warm = () => { void loadOrder.preload(); void loadGallery.preload(); };
    if (ric) { const id = ric(warm, { timeout: 3000 }); return () => window.cancelIdleCallback?.(id); }
    const timer = setTimeout(warm, 800);
    return () => clearTimeout(timer);
  }, [loaded]);

  // Autosave so refreshing keeps the work: debounced (400 ms) so typing or dragging writes once,
  // and flushed straight away when the tab is hidden or closed.
  const persistRef = useRef(persist);
  persistRef.current = persist;
  useEffect(() => {
    if (!loaded || initializingProduct.current) return;
    if (pendingSave.current) clearTimeout(pendingSave.current);
    pendingSave.current = setTimeout(() => {
      pendingSave.current = null;
      if (!initializingProduct.current) void persistRef.current(false);
    }, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, title, photos, order, layouts, step, studio, studioLocation, cloudProjectId]);
  /** Writes any unsaved change now, so a book is complete in the store before it is put away or swapped. */
  const saveNow = async () => {
    if (pendingSave.current) { clearTimeout(pendingSave.current); pendingSave.current = null; }
    if (initializingProduct.current) return;
    if (loaded && !(await persistRef.current(false))) {
      throw new Error("The active draft could not be saved before switching books.");
    }
  };
  useEffect(() => {
    const flush = () => {
      if (!pendingSave.current || initializingProduct.current) return;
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
    const added = files.filter((f) => f.type.startsWith("image/")).map((file) => ({ id: localUuid(), name: file.name, url: makeUrl(file), file }));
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

  if (!loaded) return <EditorSkeleton />;

  const useDesign = async (t: DesignTemplate) => {
    if (!studio) return;
    if (studio.templateId && studio.templateId !== t.id &&
      !(await confirm({ title: `Apply "${t.name}"?`, description: "Cover styling will change. Your title, photos, captions and interior pages are kept.", confirmLabel: "Apply design" }))) return;
    recordChange(history.current, studio);
    setStudio(selectCoverDesign(studio, t, themeId ?? studio.occasionId ?? "general", order));
    setStep("editor");
    if (themesOpen) setThemesOpen(false);
    else window.scrollTo({ top: 0, behavior: "instant" });
  };

  // Change look: the same book in another template's colours, fonts, paper and corner art. One step, with an Undo that puts the whole book back.
  const changeLook = async (t: DesignTemplate) => {
    if (!studio) return;
    if (lookWouldOverwrite(studio) && !(await confirm({ title: `Change the look to "${t.name}"?`, description: "Colours and fonts you picked yourself will be replaced. Your photos, words and pages stay.", confirmLabel: "Change look" }))) return;
    const before = studio;
    const after = applyLook(studio, t);
    recordChange(history.current, before);
    setStudio(after);
    setThemesOpen(false);
    toast(`The look is now "${t.name}".`, { action: { label: "Undo", onClick: () => { undoTo(history.current, before, after); setStudio(before); } } });
  };

  if (step === "designs" && studio) {
    return <><Suspense fallback={<EditorSkeleton />}><DesignGallery currentId={studio.templateId} currentEditionId={studio.coverEdition} initialThemeId={themeId ?? studio.occasionId} onThemeChange={setThemeId} onUse={useDesign} onBack={() => setStep(studio.templateId ? "editor" : "photos")} /></Suspense>{confirmDialog}</>;
  }

  if (step === "editor" && studio) {
    const Frame = classic ? Fragment : StudioShell;
    return <>
      {confirmDialog}
      <Frame>
      <Suspense fallback={<EditorSkeleton />}>
      <BookStudio key={editorGeneration} initialLocation={studioLocation} onLocationChange={rememberStudioLocation} history={history.current} shell={classic ? "classic" : "studio"} onLeave={() => void navigate({ to: "/shop" })} design={studio} photos={photos} order={order} saveStatus={saveStatus}
      onChange={(next) => { setStudio(next); setTitle(next.front.title); }}
      onOrderChange={setOrder} onSave={saveEverywhere} onBack={() => setStep("photos")} onDesigns={() => { themeTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setThemesOpen(true); }} onAddPhotos={addPhotos} onOrder={() => { setOrderSeen(true); setOrderOpen(true); }}
      draftsSlot={<DraftsButton beforeSwitch={saveNow} onOpened={(d) => { applyDraft(d); setSaveStatus(`Opened "${d.studio?.front.title || d.title || "Untitled book"}".`); }} onNew={async () => { await saveNow(); await startNewDraft(); void navigate({ to: "/themes" }); }} />} />
      </Suspense>
      </Frame>
      <DialogPrimitive.Root open={themesOpen} onOpenChange={setThemesOpen}>
      <DialogPrimitive.Portal>
      <DialogPrimitive.Content aria-describedby={undefined} className="fixed inset-0 z-50 overflow-y-auto bg-background" onCloseAutoFocus={(event) => { event.preventDefault(); themeTriggerRef.current?.focus(); }}>
        <DialogPrimitive.Title className="sr-only">Choose a theme</DialogPrimitive.Title>
        <div className="sticky top-0 z-10 border-b border-border bg-background">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 md:px-8">
            <p className="text-sm leading-relaxed text-muted-foreground">Your book is kept. Close this to return to the same page.</p>
            <Button variant="ghost" size="sm" className="shrink-0" onClick={() => setThemesOpen(false)}><X />Back to editor</Button>
          </div>
        </div>
        <Suspense fallback={<div className="container-page py-8"><PanelSkeleton label="Opening themes" /></div>}>
          <DesignGallery currentId={studio.templateId} currentEditionId={studio.coverEdition} initialThemeId={themeId ?? studio.occasionId} onThemeChange={setThemeId} onUse={useDesign} onLook={changeLook} onBack={() => setThemesOpen(false)} />
        </Suspense>
      </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
      {orderSeen && <Suspense fallback={null}>
      <OrderBookDialog open={orderOpen} onOpenChange={setOrderOpen} title={title} design={studio}
        photos={photos.map((p) => ({ id: p.id, file: p.file }))} cloudProjectId={cloudProjectId} onSaved={setCloudProjectId}
        onFillPages={(target) => setStudio((s) => s ? { ...s, pages: padStudioPages(s.pages, target) } : s)} />
      </Suspense>}
    </>;
  }

  return (
    <section className="container-page py-10 md:py-16">
      {confirmDialog}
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
              const added = images.map((file) => ({ id: localUuid(), name: file.name, url: makeUrl(file), file }));
              setPhotos((current) => [...current, ...added]);
              setOrder((current) => [...current, ...added.map((a) => a.id)]);
              event.target.value = "";
            }}
          />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <TaskOutline id="upload-photos" />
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
                <img src={photo.url} alt={`Photo ${photos.indexOf(photo) + 1}`} width={320} height={320} loading="lazy" decoding="async" className="aspect-square w-full object-contain bg-muted" />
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
