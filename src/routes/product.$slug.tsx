import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Minus, Plus, ShieldCheck, Truck, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FINISHES, PRODUCT_CHOICE_KEY, SHOP_PRODUCTS, getShopProduct, type FinishId } from "@/lib/shop";
import { orderableSizes, parseStoredChoice, resolveChoice } from "@/lib/order-choice";
import { SIZES, MAX_QUANTITY, MIN_PAGES, getCover, type SizeId } from "@/lib/catalog";
import { PAGE_COUNTS, trimById, trimDimensions, trimsForKind } from "@/lib/book/trims";
import { TrimPicker } from "@/components/book/TrimPicker";
import { usePriceSettings } from "@/lib/pricing/price-store";
import { bookPriceLabel } from "@/lib/pricing/price-display";
import { BookCoverArtwork, OCCASION_COVERS } from "@/components/site/BookCoverArtwork";
import { getOccasion } from "@/lib/occasions";
import { ProductCard } from "@/components/site/ShopBits";
import { STUDIO_ORDER_SIZES } from "@/lib/book/cloud-save";
import { cn } from "@/lib/utils";
import { SuggestButton } from "@/components/site/SuggestButton";
import { BTN_FLAT, BTN_INK, PAGE_WIDTH, SECTION_RHYTHM } from "@/components/site/layout";

import { LinenProductGallery, LinenProductReader } from "@/components/site/LinenProductPreview";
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
  validateSearch: (s: Record<string, unknown>): { size?: string; finish?: string; sample?: true } => ({
    ...(typeof s["size"] === "string" ? { size: s["size"] } : {}),
    ...(typeof s["finish"] === "string" ? { finish: s["finish"] } : {}),
    ...(s["sample"] === true ? { sample: true } : {}),
  }),
  component: ProductPage,
});

const COVER_PHOTO_CREDIT: Record<string, string> = {
  "/samples/thumb/dunes.webp": "lineknipst",
  "/samples/thumb/wedding-field.webp": "ISKRA Photography",
  "/samples/thumb/baby-feet-held.webp": "Omar Lopez",
};

function ProductPage() {
  const { product } = Route.useLoaderData();
  const linen = product.slug === "linen-photo-book";
  const occasion = product.occasion ? getOccasion(product.occasion) : undefined;
  const coverArtwork = occasion ? OCCASION_COVERS[occasion.id] : {
    title: product.name,
    tone: product.cover === "linen" ? "linen" as const : "ink" as const,
    photo: product.cover === "linen" ? "/samples/thumb/wedding-field.webp" : "/samples/thumb/dunes.webp",
  };
  const credit = "photo" in coverArtwork ? COVER_PHOTO_CREDIT[coverArtwork.photo] : undefined;
  const kind = product.kind ?? "photo";
  const kindSizes: SizeId[] = trimsForKind(kind).map((t) => t.id);
  const navigate = useNavigate();
  const [image, setImage] = useState(0);
  // Start on the first size the editor can order and Matte, so the Start creating button is live on arrival.
  const search = Route.useSearch();
  // The first render must match the server's HTML, so it never reads the browser: the stored choice is applied right after (see the effect below).
  const readInitial = (useStored: boolean) => {
    let stored = null;
    if (useStored) { try { stored = parseStoredChoice(localStorage.getItem(PRODUCT_CHOICE_KEY)); } catch { /* no stored choice */ } }
    // A stored choice for another book still carries the size and finish, which are not tied to a product.
    const choice = resolveChoice({ url: search, stored, orderable: kindSizes, maxQuantity: MAX_QUANTITY });
    // Pages: a children's book picks one of its counts; a photo book starts at its minimum.
    const storedPages = (stored as { pages?: unknown } | null)?.pages;
    const pages = kind === "children" ? (PAGE_COUNTS.children.find((n) => n === storedPages) ?? PAGE_COUNTS.children[0]!) : MIN_PAGES;
    return { ...choice, pages };
  };
  const [initial] = useState(() => readInitial(false));
  const [pages, setPages] = useState(initial.pages);
  const [size, setSize] = useState<SizeId | null>(initial.size);
  const [finish, setFinish] = useState<FinishId | null>(initial.finish);
  const { hiddenCount } = orderableSizes(SIZES, STUDIO_ORDER_SIZES);
  const shownTrims = trimsForKind(kind);
  const [qty, setQty] = useState(initial.quantity);
  useEffect(() => {
    const saved = readInitial(true);
    setPages(saved.pages); setSize(saved.size); setFinish(saved.finish); setQty(saved.quantity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ready = size !== null && finish !== null;
  const priceSettings = usePriceSettings();
  const price = size ? bookPriceLabel(priceSettings, { size, cover: product.cover, pages, kind }) : null;
  const related = SHOP_PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4);
  const sizeObj = size ? trimById(size) : undefined;

  function start() {
    if (!ready) return;
    try {
      localStorage.setItem(PRODUCT_CHOICE_KEY, JSON.stringify({ product: product.slug, size, cover: product.cover, finish, quantity: qty, kind, pages }));
    } catch {
      /* storage unavailable: the order step just starts without a pre-selection */
    }
    navigate({ to: "/themes", search: { ...(product.occasion ? { occasion: product.occasion } : {}), ...(size ? { size } : {}), ...(finish ? { finish } : {}) } });
  }

  return (
    <>
      <div className={`${PAGE_WIDTH} product-editorial-grid`}>
        <div className="product-editorial-visual">
          {linen ? <LinenProductGallery /> : <>
          <figure>
            <div className="product-editorial-stage" data-cover={product.cover}>
              <span aria-hidden="true" className="product-editorial-stage-label">Cover study</span>
              <BookCoverArtwork {...coverArtwork} className="product-editorial-cover" />
            </div>
            <figcaption className="product-editorial-caption">
              Sample cover for {product.name}. Your book uses your own design.
              {credit && <span className="block text-muted-foreground">Photograph by {credit}.</span>}
            </figcaption>
          </figure>
          <details className="product-editorial-gallery mt-4 border-b border-border pb-3">
            <summary className="min-h-11 cursor-pointer py-3 text-sm underline underline-offset-4">
              View product illustrations
            </summary>
            <p className="mb-3 text-sm text-muted-foreground">These illustrations include generated images.</p>
            <div className="overflow-hidden rounded-xl bg-muted ring-1 ring-border">
              <img src={product.images[image]!.src} srcSet={product.images[image]!.srcSet} sizes="(min-width: 768px) 55vw, 100vw" alt={product.name} loading="lazy" decoding="async" style={{ objectPosition: product.images[image]!.position }} className="aspect-square w-full object-cover" />
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img.src + i}
                  onClick={() => setImage(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-pressed={i === image}
                  type="button"
                  className={cn("overflow-hidden rounded-[4px] border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", i === image ? "border-foreground" : "border-transparent opacity-70 hover:opacity-100")}
                >
                  <img src={img.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: img.position }} className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          </details>
          </>}
        </div>

        <div className="product-editorial-info" data-linen={linen || undefined}>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
            <Link to="/" className="inline-flex min-h-11 items-center hover:text-foreground">Home</Link><span aria-hidden="true">/</span><Link to="/shop" className="inline-flex min-h-11 items-center hover:text-foreground">Photo books</Link>
          </nav>
          <p className="product-editorial-kicker">{occasion?.name ?? (kind === "children" ? "Children's books" : "Personalised photo books")}</p>
          <h1 className="product-editorial-title font-display">{product.name}</h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">{product.short}</p>
          {!linen && <Link to="/" hash="sample-book" className="product-editorial-sample-link inline-flex min-h-11 items-center underline underline-offset-4">
            Flip through a sample
          </Link>}

          <div className="product-editorial-options !rounded-2xl border border-border bg-secondary/25 p-4 sm:p-5" id="book-options">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div><p className="text-xs font-semibold uppercase tracking-[.15em] text-primary">Make it yours</p><h2 className="mt-1 text-2xl">Choose your book options</h2></div>
              <Link to="/shop" hash="compare-covers" className="inline-flex min-h-11 shrink-0 items-center text-xs underline underline-offset-4">Compare covers</Link>
            </div>
            <div className="border-b border-border pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider">
                Size{sizeObj && <span className="font-normal text-muted-foreground"> : {sizeObj.name} ({trimDimensions(sizeObj)})</span>}
              </p>
              <TrimPicker className="mt-3" trims={shownTrims} value={size ?? undefined} onChange={(id) => setSize(id)} />
              {!linen && hiddenCount > 0 && <p className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">More sizes coming. <SuggestButton label="Need another size?" panel="Product page" kind="size" template={product.name} /></p>}
            </div>

            {kind === "children" && (
              <div className="mt-4 border-b border-border pb-4">
                <p className="text-xs font-semibold uppercase tracking-wider">Pages<span className="font-normal text-muted-foreground"> : {pages}</span></p>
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
                        pages === n ? "border-2 border-foreground text-foreground" : "border-border text-muted-foreground hover:border-foreground/40",
                      )}
                    >
                      {pages === n && <Check aria-hidden="true" className="size-3.5" />}{n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 border-b border-border pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider">
                Finish{finish && <span className="font-normal text-muted-foreground"> : {FINISHES.find((f) => f.id === finish)?.name}</span>}
              </p>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Finish">
                {FINISHES.map((f) => (
                  <button
                    key={f.id}
                    role="radio"
                    aria-checked={finish === f.id}
                    title={linen ? undefined : f.description}
                    onClick={() => setFinish(f.id)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-[4px] border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      finish === f.id ? "border-2 border-foreground text-foreground" : "border-border text-muted-foreground hover:border-foreground/40",
                    )}
                  >
                    {finish === f.id && <Check aria-hidden="true" className="size-3.5" />}{f.name}
                  </button>
                ))}
              </div>
            </div>

          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl border border-border bg-card px-4 py-3">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Your selection</p>
              <p className="mt-1 text-sm" aria-live="polite">{[getCover(product.cover)?.name, sizeObj?.name, FINISHES.find((f) => f.id === finish)?.name, `${pages} pages`].filter(Boolean).join(" · ")}</p>
            </div>
            {price && <p className="font-display text-xl tabular-nums">{price}</p>}
          </div>
          {!ready && <p className="mt-5 text-sm text-foreground">Choose a size and finish to start.</p>}
          <div className="product-editorial-actions mt-5 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-[4px] border border-border">
              <Button variant="ghost" size="icon-sm" className="h-11 w-11" aria-label="Fewer copies" disabled={qty <= 1} onClick={() => setQty(qty - 1)}><Minus /></Button>
              <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{qty}</span>
              <Button variant="ghost" size="icon-sm" className="h-11 w-11" aria-label="More copies" disabled={qty >= MAX_QUANTITY} onClick={() => setQty(qty + 1)}><Plus /></Button>
            </div>
            <Button size="lg" className={`flex-1 min-w-[10rem] min-h-11 ${BTN_FLAT} ${BTN_INK}`} disabled={!ready} onClick={start}>
              Start this book
            </Button>
          </div>

          {linen && <LinenProductReader onStart={start} canStart={ready} openFromLink={search.sample === true} />}
          <p className="mt-3 text-sm text-muted-foreground">Starting a book makes a draft. You can review it before placing an order.</p>
          <ul className="mt-6 grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
            <li className="rounded-[4px] border border-border p-3"><Truck aria-hidden="true" className="mx-auto mb-1 size-4" />Nationwide delivery</li>
            <li className="rounded-[4px] border border-border p-3"><ShieldCheck aria-hidden="true" className="mx-auto mb-1 size-4" />Checked before print</li>
            <li className="rounded-[4px] border border-border p-3"><Undo2 aria-hidden="true" className="mx-auto mb-1 size-4" />Saves as you design</li>
          </ul>

          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="details">
              <AccordionTrigger className="text-xs font-semibold uppercase tracking-wider">About this book</AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {product.details.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <section className="mt-8" aria-labelledby="product-specs">
            <h2 id="product-specs" className="mb-3 text-3xl">What you will receive</h2>
            <dl className="divide-y divide-border text-sm">
              {product.specs.map((s) => (
                <div key={s.label} className="flex justify-between gap-4 py-2">
                  <dt className="text-muted-foreground">{s.label}</dt>
                  <dd className="text-right">{s.value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-muted-foreground">Sizes</dt>
                <dd className="text-right">{shownTrims.map((t) => trimDimensions(t)).join(", ")}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <section className={`${PAGE_WIDTH} border-t border-border ${SECTION_RHYTHM}`}>
        <h2 className="mb-6 text-3xl md:text-4xl">Related products</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {related.map((p) => <ProductCard key={p.slug} product={p} showImage={false} />)}
        </div>
      </section>
    </>
  );
}
