import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { Check, ImagePlus, Minus, Plus, ShieldCheck, Truck, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  FINISHES,
  PRODUCT_CHOICE_KEY,
  PRODUCT_SLIDE_LABELS,
  SHOP_PRODUCTS,
  getShopProduct,
  type FinishId,
  type ShopProduct,
} from "@/lib/shop";
import { orderableSizes, parseStoredChoice, resolveChoice } from "@/lib/order-choice";
import { SIZES, MAX_QUANTITY, MIN_PAGES, getCover, type SizeId } from "@/lib/catalog";
import { PAGE_COUNTS, trimById, trimDimensions, trimsForKind } from "@/lib/book/trims";
import {
  DEFAULT_LINEN_PHOTO_ID,
  FOIL_COLOURS,
  LINEN_COLOUR_SPECS,
  LINEN_COVER_STYLES,
  LINEN_SAMPLE_PHOTOS,
  defaultLinenConfig,
  getLinenColour,
  getLinenSamplePhoto,
  normalizeLinenConfig,
  type FoilColourId,
  type LinenColourId,
  type LinenConfig,
  type LinenCoverStyle,
} from "@/lib/book/linen";
import {
  clearPendingProductPhoto,
  loadPendingProductPhoto,
  savePendingProductPhoto,
} from "@/lib/book/local-draft";
import { TrimPicker } from "@/components/book/TrimPicker";
import { usePriceSettings } from "@/lib/pricing/price-store";
import { bookPriceLabel } from "@/lib/pricing/price-display";
import { getOccasion } from "@/lib/occasions";
import { ProductCard } from "@/components/site/ShopBits";
import { ProductImageCarousel } from "@/components/site/ProductImageCarousel";
import { LinenHardcoverPreview } from "@/components/site/LinenHardcoverPreview";
import { CoverFinishPreview } from "@/components/site/CoverFinishPreview";
import { STUDIO_ORDER_SIZES } from "@/lib/book/cloud-save";
import { cn } from "@/lib/utils";
import { SuggestButton } from "@/components/site/SuggestButton";
import { BTN_FLAT, PAGE_WIDTH, SECTION_RHYTHM } from "@/components/site/layout";
import { LinenProductReader } from "@/components/site/LinenProductPreview";
import "./product-book-editorial.css";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const product = getShopProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.product.name ?? "Photo book"} | Goodness Bindery` },
      { name: "description", content: loaderData?.product.short ?? "" },
    ],
  }),
  validateSearch: (
    s: Record<string, unknown>,
  ): { size?: string; finish?: string; sample?: true } => ({
    ...(typeof s["size"] === "string" ? { size: s["size"] } : {}),
    ...(typeof s["finish"] === "string" ? { finish: s["finish"] } : {}),
    ...(s["sample"] === true ? { sample: true } : {}),
  }),
  component: ProductPage,
});

const COVER_PREVIEW_PHOTOS: Record<string, string> = {
  wedding: "/samples/wedding-field.jpg",
  baby: "/samples/baby-feet-held.jpg",
  birthday: "/samples/adult-birthday-friends.webp",
  graduation: "/samples/graduation-cap-toss.webp",
  travel: "/samples/walvis-bay-coast.webp",
  "softcover-photo-book": "/samples/red-dune-crest-sunrise.webp",
  "photo-hardcover-book": "/samples/walvis-bay-coast.webp",
  "childrens-picture-book": "/samples/baby-feet-held.jpg",
};

const CORE_FORMAT_SLUGS = new Set([
  "linen-photo-book",
  "photo-hardcover-book",
  "softcover-photo-book",
]);

function previewPhotoForProduct(product: ShopProduct): string {
  if (product.occasion && COVER_PREVIEW_PHOTOS[product.occasion]) {
    return COVER_PREVIEW_PHOTOS[product.occasion]!;
  }
  return COVER_PREVIEW_PHOTOS[product.slug] ?? "/samples/walvis-bay-coast.webp";
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const linen = product.slug === "linen-photo-book";
  const occasion = product.occasion ? getOccasion(product.occasion) : undefined;
  const kind = product.kind ?? "photo";
  const kindSizes: SizeId[] = trimsForKind(kind).map((t) => t.id);
  const navigate = useNavigate();
  const search = Route.useSearch();

  const readInitial = (useStored: boolean) => {
    let stored = null;
    if (useStored) {
      try {
        stored = parseStoredChoice(localStorage.getItem(PRODUCT_CHOICE_KEY));
      } catch {
        /* no stored choice */
      }
    }
    const storedForProduct = stored
      ? {
          ...stored,
          cover: product.cover,
          product: product.slug,
          finish: linen ? undefined : stored.finish,
        }
      : null;
    const choice = resolveChoice({
      url: linen ? { ...search, finish: undefined } : search,
      stored: storedForProduct,
      orderable: kindSizes,
      fallbackCover: product.cover,
      maxQuantity: MAX_QUANTITY,
    });
    const storedPages = (stored as { pages?: unknown } | null)?.pages;
    const pages =
      kind === "children"
        ? (PAGE_COUNTS.children.find((n) => n === storedPages) ?? PAGE_COUNTS.children[0]!)
        : MIN_PAGES;
    const storedLinen =
      stored?.linen && typeof stored.linen === "object"
        ? normalizeLinenConfig(stored.linen)
        : defaultLinenConfig();
    return { ...choice, pages, linenConfig: storedLinen };
  };

  const [initial] = useState(() => readInitial(false));
  const [pages, setPages] = useState(initial.pages);
  const [size, setSize] = useState<SizeId | null>(initial.size);
  const [finish, setFinish] = useState<FinishId | null>(linen ? null : (initial.finish ?? "matte"));
  const [qty, setQty] = useState(initial.quantity);
  const [linenConfig, setLinenConfig] = useState<LinenConfig>(initial.linenConfig);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");
  const [foilError, setFoilError] = useState<string>("");

  const uploadedUrlRef = useRef<string | null>(null);
  const foilNameRef = useRef<HTMLInputElement>(null);
  const foilDateRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const replaceUploadedUrl = (nextUrl: string | null) => {
    if (uploadedUrlRef.current && uploadedUrlRef.current !== nextUrl) {
      URL.revokeObjectURL(uploadedUrlRef.current);
    }
    uploadedUrlRef.current = nextUrl;
    setUploadedPhotoUrl(nextUrl);
  };

  useEffect(() => {
    return () => {
      if (uploadedUrlRef.current) {
        URL.revokeObjectURL(uploadedUrlRef.current);
        uploadedUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const saved = readInitial(true);
    setPages(saved.pages);
    setSize(saved.size);
    setFinish(linen ? null : (saved.finish ?? "matte"));
    setQty(saved.quantity);
    setLinenConfig(saved.linenConfig);
    setFoilError("");
    setUploadError("");
    let cancelled = false;
    if (linen && saved.linenConfig.coverStyle === "photo-window") {
      loadPendingProductPhoto()
        .then((blob) => {
          if (cancelled) return;
          if (!blob) {
            replaceUploadedUrl(null);
            setUploadedFileName("");
            if (saved.linenConfig.photoId === "uploaded") {
              setLinenConfig((prev) =>
                prev.coverStyle === "photo-window" && prev.photoId === "uploaded"
                  ? { ...prev, photoId: DEFAULT_LINEN_PHOTO_ID }
                  : prev,
              );
            }
            return;
          }
          const objectUrl = URL.createObjectURL(blob);
          replaceUploadedUrl(objectUrl);
          setUploadedFileName("Uploaded cover photo");
        })
        .catch(() => {
          if (cancelled) return;
          if (saved.linenConfig.photoId === "uploaded") {
            setLinenConfig((prev) =>
              prev.coverStyle === "photo-window" && prev.photoId === "uploaded"
                ? { ...prev, photoId: DEFAULT_LINEN_PHOTO_ID }
                : prev,
            );
          }
        });
    } else {
      replaceUploadedUrl(null);
      setUploadedFileName("");
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.slug, linen]);

  const { hiddenCount } = orderableSizes(SIZES, STUDIO_ORDER_SIZES);
  const shownTrims = trimsForKind(kind);
  const ready = size !== null && (linen || finish !== null);
  const priceSettings = usePriceSettings();
  const price = size
    ? bookPriceLabel(priceSettings, { size, cover: product.cover, pages, kind })
    : null;
  const related = SHOP_PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4);
  const sizeObj = size ? trimById(size) : undefined;

  const activeColourSpec = getLinenColour(linenConfig.colour);
  const activeStyleSpec =
    LINEN_COVER_STYLES.find((s) => s.id === linenConfig.coverStyle) ?? LINEN_COVER_STYLES[0]!;
  const activeFoilSpec =
    FOIL_COLOURS.find((f) => f.id === linenConfig.foilColour) ?? FOIL_COLOURS[0]!;
  const selectedSamplePhoto = getLinenSamplePhoto(linenConfig.photoId);
  const linenPhotoUrl = uploadedPhotoUrl ?? selectedSamplePhoto?.url ?? LINEN_SAMPLE_PHOTOS[0]!.url;
  const linenPhotoAlt = uploadedPhotoUrl
    ? "Uploaded cover photograph preview"
    : `${selectedSamplePhoto?.label ?? "Sample"} cover photograph preview`;

  const nonLinenCover: "hardcover" | "softcover" =
    product.cover === "softcover" ? "softcover" : "hardcover";
  const nonLinenFinish: FinishId = finish ?? "matte";
  const nonLinenCoverPhoto = previewPhotoForProduct(product);
  const slideLabels = CORE_FORMAT_SLUGS.has(product.slug)
    ? PRODUCT_SLIDE_LABELS
    : (["Cover view", "Inside view", "Detail view"] as const);

  function selectLinenColour(colour: LinenColourId) {
    setLinenConfig((prev) => ({ ...prev, colour }));
  }

  function selectLinenCoverStyle(coverStyle: LinenCoverStyle) {
    setFoilError("");
    setUploadError("");
    if (coverStyle === "foil-imprint") {
      replaceUploadedUrl(null);
      setUploadedFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      void clearPendingProductPhoto();
      setLinenConfig((prev) => ({
        ...prev,
        coverStyle: "foil-imprint",
        photoId: null,
      }));
      return;
    }
    setLinenConfig((prev) => ({
      ...prev,
      coverStyle: "photo-window",
      photoId: prev.photoId ?? DEFAULT_LINEN_PHOTO_ID,
    }));
  }

  function selectFoilColour(foilColour: FoilColourId) {
    setLinenConfig((prev) => ({ ...prev, foilColour }));
  }

  function selectSamplePhoto(photoId: string) {
    setUploadError("");
    replaceUploadedUrl(null);
    setUploadedFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    void clearPendingProductPhoto();
    setLinenConfig((prev) => ({ ...prev, coverStyle: "photo-window", photoId }));
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file (JPG, PNG, or WebP).");
      event.currentTarget.value = "";
      return;
    }
    setUploadError("");
    try {
      await savePendingProductPhoto(file);
      const nextUrl = URL.createObjectURL(file);
      replaceUploadedUrl(nextUrl);
      setUploadedFileName(file.name);
      setLinenConfig((prev) => ({ ...prev, coverStyle: "photo-window", photoId: "uploaded" }));
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Could not store your cover photograph.",
      );
    }
  }

  function clearUploadedPhoto() {
    replaceUploadedUrl(null);
    setUploadedFileName("");
    setUploadError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    void clearPendingProductPhoto();
    setLinenConfig((prev) => ({
      ...prev,
      coverStyle: "photo-window",
      photoId: DEFAULT_LINEN_PHOTO_ID,
    }));
  }

  function start() {
    if (!ready) return;
    if (linen && linenConfig.coverStyle === "foil-imprint") {
      const missingName = !linenConfig.foilName.trim();
      const missingDate = !linenConfig.foilDate.trim();
      if (missingName || missingDate) {
        setFoilError("Enter both a name and a date for your foil imprint.");
        if (missingName) {
          foilNameRef.current?.focus();
        } else {
          foilDateRef.current?.focus();
        }
        return;
      }
    }
    setFoilError("");
    if (!linen || linenConfig.coverStyle === "foil-imprint") {
      void clearPendingProductPhoto();
    }
    try {
      const payload = linen
        ? {
            product: product.slug,
            size,
            cover: product.cover,
            quantity: qty,
            kind,
            pages,
            linen: linenConfig,
          }
        : {
            product: product.slug,
            size,
            cover: product.cover,
            finish: nonLinenFinish,
            quantity: qty,
            kind,
            pages,
          };
      localStorage.setItem(PRODUCT_CHOICE_KEY, JSON.stringify(payload));
    } catch {
      /* storage unavailable: the editor still opens with URL options */
    }
    void navigate({
      to: "/create",
      search: {
        product: product.slug,
        fresh: true,
        ...(size ? { size } : {}),
        ...(!linen && finish ? { finish } : {}),
        ...(product.occasion ? { occasion: product.occasion } : {}),
      },
    });
  }

  const selectionSummary = linen
    ? [
        getCover(product.cover)?.name,
        sizeObj?.name,
        `${activeColourSpec.name} linen`,
        linenConfig.coverStyle === "foil-imprint"
          ? `Foil imprint (${activeFoilSpec.name})`
          : "Photo window",
        `${pages} pages`,
      ]
        .filter(Boolean)
        .join(" · ")
    : [
        getCover(product.cover)?.name,
        sizeObj?.name,
        FINISHES.find((f) => f.id === finish)?.name,
        `${pages} pages`,
      ]
        .filter(Boolean)
        .join(" · ");

  return (
    <>
      <div className={`${PAGE_WIDTH} product-editorial-grid`}>
        <div className="product-editorial-visual space-y-6">
          {linen ? (
            <>
              <section aria-label="Live Linen Hardcover preview">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Live cover preview
                </p>
                <LinenHardcoverPreview
                  colour={linenConfig.colour}
                  coverStyle={linenConfig.coverStyle}
                  foilColour={linenConfig.foilColour}
                  foilName={linenConfig.foilName}
                  foilDate={linenConfig.foilDate}
                  photoUrl={linenPhotoUrl}
                  photoAlt={linenPhotoAlt}
                  {...(sizeObj
                    ? { sizeLabel: `${sizeObj.name} (${trimDimensions(sizeObj)})` }
                    : {})}
                />
              </section>
              <section aria-label="Linen Hardcover product gallery">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Book views
                </p>
                <ProductImageCarousel
                  images={product.images}
                  name={product.name}
                  labels={slideLabels}
                  priority
                />
              </section>
            </>
          ) : (
            <>
              <section aria-label="Live cover finish preview">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Live finish preview
                </p>
                <CoverFinishPreview
                  cover={nonLinenCover}
                  finish={nonLinenFinish}
                  photoUrl={nonLinenCoverPhoto}
                  photoAlt={`${product.name} preview`}
                  label={`${nonLinenCover === "softcover" ? "Softcover" : "Photo Hardcover"} in ${FINISHES.find((f) => f.id === nonLinenFinish)?.name ?? "Matte"} finish`}
                />
              </section>
              <section
                aria-label="Compare Gloss and Matte finishes"
                className="rounded-xl border border-border bg-card p-4"
              >
                <h2 className="font-display text-2xl">Compare Gloss and Matte finishes</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Same cover photograph, dimensions, viewing angle, and lighting.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <CoverFinishPreview
                    compact
                    cover={nonLinenCover}
                    finish="gloss"
                    photoUrl={nonLinenCoverPhoto}
                    photoAlt={`${product.name} in Gloss finish`}
                    label="Gloss: crisp specular reflection and higher contrast"
                  />
                  <CoverFinishPreview
                    compact
                    cover={nonLinenCover}
                    finish="matte"
                    photoUrl={nonLinenCoverPhoto}
                    photoAlt={`${product.name} in Matte finish`}
                    label="Matte: smooth velvet surface with soft diffused highlights"
                  />
                </div>
              </section>
              <section aria-label={`${product.name} gallery`}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Book views
                </p>
                <ProductImageCarousel
                  images={product.images}
                  name={product.name}
                  labels={slideLabels}
                  priority
                />
              </section>
            </>
          )}
        </div>

        <div className="product-editorial-info" data-linen={linen || undefined}>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground"
          >
            <Link to="/" className="inline-flex min-h-11 items-center hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/shop" className="inline-flex min-h-11 items-center hover:text-foreground">
              Photo books
            </Link>
          </nav>
          <p className="product-editorial-kicker">
            {occasion?.name ??
              (kind === "children" ? "Children's books" : "Personalised photo books")}
          </p>
          <h1 className="product-editorial-title font-display">{product.name}</h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
            {product.short}
          </p>
          {!linen && (
            <Link
              to="/"
              hash="sample-book"
              className="product-editorial-sample-link inline-flex min-h-11 items-center underline underline-offset-4"
            >
              Flip through a sample
            </Link>
          )}

          <div
            className="product-editorial-options !rounded-2xl border border-border bg-secondary/25 p-4 sm:p-5"
            id="book-options"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.15em] text-primary">
                  Make it yours
                </p>
                <h2 className="mt-1 text-2xl">Choose your book options</h2>
              </div>
              <Link
                to="/shop"
                hash="compare-covers"
                className="inline-flex min-h-11 shrink-0 items-center text-xs underline underline-offset-4"
              >
                Compare covers
              </Link>
            </div>

            <div className="border-b border-border pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider">
                Size
                {sizeObj && (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    : {sizeObj.name} ({trimDimensions(sizeObj)})
                  </span>
                )}
              </p>
              <TrimPicker
                className="mt-3"
                trims={shownTrims}
                value={size ?? undefined}
                onChange={(id) => setSize(id)}
              />
              {!linen && hiddenCount > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                  More sizes coming.{" "}
                  <SuggestButton
                    label="Need another size?"
                    panel="Product page"
                    kind="size"
                    template={product.name}
                  />
                </p>
              )}
            </div>

            {kind === "children" && (
              <div className="mt-4 border-b border-border pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider">
                  Pages<span className="font-normal text-muted-foreground"> : {pages}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Pages">
                  {PAGE_COUNTS.children.map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={pages === n}
                      onClick={() => setPages(n)}
                      className={cn(
                        "inline-flex min-h-11 min-w-14 items-center justify-center gap-2 rounded-[4px] border px-4 text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        pages === n
                          ? "border-2 border-foreground text-foreground"
                          : "border-border text-muted-foreground hover:border-foreground/40",
                      )}
                    >
                      {pages === n && <Check aria-hidden="true" className="size-3.5" />}
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {linen ? (
              <>
                <div className="mt-4 border-b border-border pb-4">
                  <p className="text-xs font-semibold uppercase tracking-wider">
                    Linen colour
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      : {activeColourSpec.name}
                    </span>
                  </p>
                  <div
                    className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3"
                    role="radiogroup"
                    aria-label="Linen colour"
                  >
                    {LINEN_COLOUR_SPECS.map((spec) => {
                      const active = linenConfig.colour === spec.id;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => selectLinenColour(spec.id)}
                          className={cn(
                            "inline-flex min-h-11 items-center gap-2.5 rounded-[4px] border px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            active
                              ? "border-2 border-foreground bg-background text-foreground"
                              : "border-border text-muted-foreground hover:border-foreground/40",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="linen-swatch-chip size-5 shrink-0 rounded-[4px]"
                            style={{ backgroundColor: spec.swatchHex }}
                          />
                          <span className="min-w-0 flex-1 truncate font-medium">{spec.name}</span>
                          {active && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 border-b border-border pb-4">
                  <p className="text-xs font-semibold uppercase tracking-wider">
                    Cover style
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      : {activeStyleSpec.name}
                    </span>
                  </p>
                  <div
                    className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                    role="radiogroup"
                    aria-label="Cover style"
                  >
                    {LINEN_COVER_STYLES.map((styleOption) => {
                      const active = linenConfig.coverStyle === styleOption.id;
                      return (
                        <button
                          key={styleOption.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => selectLinenCoverStyle(styleOption.id)}
                          className={cn(
                            "flex min-h-11 flex-col items-start justify-center rounded-[4px] border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            active
                              ? "border-2 border-foreground bg-background text-foreground"
                              : "border-border text-muted-foreground hover:border-foreground/40",
                          )}
                        >
                          <span className="flex w-full items-center justify-between gap-2 text-sm font-medium">
                            {styleOption.name}
                            {active && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
                          </span>
                          <span className="mt-0.5 text-xs font-normal text-muted-foreground">
                            {styleOption.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {linenConfig.coverStyle === "photo-window" ? (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider">
                      Window photograph
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Pick a sample photograph or upload your own for the recessed linen window.
                    </p>
                    <div
                      className="mt-3 grid grid-cols-3 gap-2"
                      role="group"
                      aria-label="Sample window photographs"
                    >
                      {LINEN_SAMPLE_PHOTOS.map((sample) => {
                        const selected = !uploadedPhotoUrl && linenConfig.photoId === sample.id;
                        return (
                          <button
                            key={sample.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => selectSamplePhoto(sample.id)}
                            className={cn(
                              "group relative min-h-11 overflow-hidden rounded-[4px] border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                              selected
                                ? "border-2 border-foreground"
                                : "border-border hover:border-foreground/40",
                            )}
                          >
                            <img
                              src={sample.thumbUrl}
                              alt={sample.label}
                              loading="lazy"
                              decoding="async"
                              className="aspect-[3/2] w-full object-cover"
                            />
                            <span className="block truncate bg-background px-1.5 py-1 text-xs font-medium text-foreground">
                              {sample.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <input
                          ref={fileInputRef}
                          id="linen-photo-upload"
                          type="file"
                          accept="image/*"
                          onChange={(event) => void handlePhotoUpload(event)}
                          className="peer sr-only"
                        />
                        <label
                          htmlFor="linen-photo-upload"
                          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[4px] border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:border-foreground/50 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"
                        >
                          <ImagePlus aria-hidden="true" className="size-4" />
                          Upload your own photo
                        </label>
                      </div>
                      {uploadedPhotoUrl && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="min-h-11"
                          onClick={clearUploadedPhoto}
                        >
                          <X aria-hidden="true" className="size-4" />
                          Remove upload
                        </Button>
                      )}
                    </div>
                    {uploadedPhotoUrl && (
                      <p role="status" className="mt-2 text-xs text-muted-foreground">
                        Using uploaded photo: {uploadedFileName || "Custom image"}
                      </p>
                    )}
                    {uploadError && (
                      <p role="alert" className="mt-2 text-xs font-medium text-destructive">
                        {uploadError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider">
                        Foil colour
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          : {activeFoilSpec.name}
                        </span>
                      </p>
                      <div
                        className="mt-3 flex flex-wrap gap-2"
                        role="radiogroup"
                        aria-label="Foil colour"
                      >
                        {FOIL_COLOURS.map((foil) => {
                          const active = linenConfig.foilColour === foil.id;
                          return (
                            <button
                              key={foil.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => selectFoilColour(foil.id)}
                              className={cn(
                                "inline-flex min-h-11 items-center gap-2 rounded-[4px] border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                active
                                  ? "border-2 border-foreground bg-background text-foreground"
                                  : "border-border text-muted-foreground hover:border-foreground/40",
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className="size-3.5 rounded-full border border-foreground/30"
                                style={{
                                  backgroundColor: foil.id === "gold" ? "#C99A2E" : "#C5CCD4",
                                }}
                              />
                              {foil.name}
                              {active && <Check aria-hidden="true" className="size-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="linen-foil-name"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider"
                        >
                          Name <span aria-hidden="true">*</span>
                        </label>
                        <Input
                          ref={foilNameRef}
                          id="linen-foil-name"
                          type="text"
                          required
                          aria-required="true"
                          aria-invalid={Boolean(foilError && !linenConfig.foilName.trim())}
                          value={linenConfig.foilName}
                          onChange={(event) => {
                            const foilName = event.currentTarget.value;
                            setLinenConfig((prev) => ({ ...prev, foilName }));
                            if (foilError && foilName.trim() && linenConfig.foilDate.trim()) {
                              setFoilError("");
                            }
                          }}
                          placeholder="Clara & Lukas"
                          className="min-h-11 bg-background"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="linen-foil-date"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider"
                        >
                          Date <span aria-hidden="true">*</span>
                        </label>
                        <Input
                          ref={foilDateRef}
                          id="linen-foil-date"
                          type="text"
                          required
                          aria-required="true"
                          aria-invalid={Boolean(foilError && !linenConfig.foilDate.trim())}
                          value={linenConfig.foilDate}
                          onChange={(event) => {
                            const foilDate = event.currentTarget.value;
                            setLinenConfig((prev) => ({ ...prev, foilDate }));
                            if (foilError && foilDate.trim() && linenConfig.foilName.trim()) {
                              setFoilError("");
                            }
                          }}
                          placeholder="14 October 2026"
                          className="min-h-11 bg-background"
                        />
                      </div>
                    </div>
                    {(!linenConfig.foilName.trim() || !linenConfig.foilDate.trim()) &&
                      !foilError && (
                        <p role="status" className="text-xs text-muted-foreground">
                          Both Name and Date are required for Foil imprint covers.
                        </p>
                      )}
                    {foilError && (
                      <p role="alert" className="text-xs font-medium text-destructive">
                        {foilError}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wider">
                  Finish
                  {finish && (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      : {FINISHES.find((f) => f.id === finish)?.name}
                    </span>
                  )}
                </p>
                <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Finish">
                  {FINISHES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={finish === f.id}
                      title={f.description}
                      onClick={() => setFinish(f.id)}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-2 rounded-[4px] border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        finish === f.id
                          ? "border-2 border-foreground bg-background text-foreground"
                          : "border-border text-muted-foreground hover:border-foreground/40",
                      )}
                    >
                      {finish === f.id && <Check aria-hidden="true" className="size-3.5" />}
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl border border-border bg-card px-4 py-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Your selection
              </p>
              <p className="mt-1 text-sm" aria-live="polite">
                {selectionSummary}
              </p>
            </div>
            {price && <p className="font-display text-xl tabular-nums">{price}</p>}
          </div>
          {!ready && (
            <p className="mt-5 text-sm text-foreground">
              {linen ? "Choose a size to start." : "Choose a size and finish to start."}
            </p>
          )}
          <div className="product-editorial-actions mt-5 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-[4px] border border-border">
              <Button
                variant="ghost"
                size="icon-sm"
                className="h-11 w-11"
                aria-label="Fewer copies"
                disabled={qty <= 1}
                onClick={() => setQty(qty - 1)}
              >
                <Minus />
              </Button>
              <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                {qty}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                className="h-11 w-11"
                aria-label="More copies"
                disabled={qty >= MAX_QUANTITY}
                onClick={() => setQty(qty + 1)}
              >
                <Plus />
              </Button>
            </div>
            <Button
              size="lg"
              className={`flex-1 min-w-[10rem] min-h-11 ${BTN_FLAT}`}
              disabled={!ready}
              onClick={start}
            >
              Start this book
            </Button>
          </div>

          {linen && (
            <LinenProductReader
              onStart={start}
              canStart={ready}
              openFromLink={search.sample === true}
            />
          )}
          <p className="mt-3 text-sm text-muted-foreground">
            Starting a book makes a draft. You can review it before placing an order.
          </p>
          <ul className="mt-6 grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
            <li className="rounded-[4px] border border-border p-3">
              <Truck aria-hidden="true" className="mx-auto mb-1 size-4" />
              Nationwide delivery
            </li>
            <li className="rounded-[4px] border border-border p-3">
              <ShieldCheck aria-hidden="true" className="mx-auto mb-1 size-4" />
              Checked before print
            </li>
            <li className="rounded-[4px] border border-border p-3">
              <Undo2 aria-hidden="true" className="mx-auto mb-1 size-4" />
              Saves as you design
            </li>
          </ul>

          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="details">
              <AccordionTrigger className="text-xs font-semibold uppercase tracking-wider">
                About this book
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {product.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <section className="mt-8" aria-labelledby="product-specs">
            <h2 id="product-specs" className="mb-3 text-3xl">
              What you will receive
            </h2>
            <dl className="divide-y divide-border text-sm">
              {product.specs.map((s) => (
                <div key={s.label} className="flex justify-between gap-4 py-2">
                  <dt className="text-muted-foreground">{s.label}</dt>
                  <dd className="text-right">{s.value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-muted-foreground">Sizes</dt>
                <dd className="text-right">
                  {shownTrims.map((t) => trimDimensions(t)).join(", ")}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <section className={`${PAGE_WIDTH} border-t border-border ${SECTION_RHYTHM}`}>
        <h2 className="mb-6 text-3xl md:text-4xl">Related products</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} showImage={false} />
          ))}
        </div>
      </section>
    </>
  );
}
