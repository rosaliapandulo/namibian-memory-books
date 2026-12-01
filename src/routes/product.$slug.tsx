import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FINISHES, PRODUCT_CHOICE_KEY, SHOP_PRODUCTS, getShopProduct, type FinishId } from "@/lib/shop";
import { orderableSizes, parseStoredChoice, resolveChoice } from "@/lib/order-choice";
import { SIZES, MAX_QUANTITY, MIN_PAGES, getCover, type SizeId } from "@/lib/catalog";
import { PAGE_COUNTS, describeCounts, trimById, trimDimensions, trimsForKind } from "@/lib/book/trims";
import { TrimPicker } from "@/components/book/TrimPicker";
import { usePriceSettings } from "@/lib/pricing/price-store";
import { bookPriceLabel } from "@/lib/pricing/price-display";
import { ProductCard } from "@/components/site/ShopBits";
import { STUDIO_ORDER_SIZES } from "@/lib/book/cloud-save";
import { cn } from "@/lib/utils";
import { SuggestButton } from "@/components/site/SuggestButton";
import { BTN_FLAT, PAGE_WIDTH, SECTION_RHYTHM } from "@/components/site/layout";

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
  validateSearch: (s: Record<string, unknown>): { size?: string; finish?: string } => ({
    ...(typeof s["size"] === "string" ? { size: s["size"] } : {}),
    ...(typeof s["finish"] === "string" ? { finish: s["finish"] } : {}),
  }),
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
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
  // Only values the catalogue already holds. The printer has not confirmed the paper weight or the print file details (docs/print-contract.md).
  const spec = (label: string) => product.specs.find((s) => s.label === label)?.value;
  const finishName = finish ? FINISHES.find((f) => f.id === finish)?.name : undefined;
  const receive: { label: string; value: string }[] = [
    { label: "Book", value: sizeObj ? `${sizeObj.name}, ${trimDimensions(sizeObj)}` : `Choose a size: ${shownTrims.map((t) => trimDimensions(t)).join(", ")}` },
    { label: "Pages", value: kind === "children" ? `${pages} pages` : `${pages} pages included. Books can have ${describeCounts(PAGE_COUNTS.photo)} pages.` },
    { label: "Cover", value: `${spec("Cover") ?? getCover(product.cover)?.name ?? ""}${finishName ? `, ${finishName.toLowerCase()} finish` : ", gloss or matte finish"}` },
    { label: "Paper", value: `${spec("Paper") ?? "Silk photo paper"}. Paper weight to be confirmed.` },
    { label: "Printed", value: spec("Printing") ?? "Printed in Namibia" },
    { label: "Delivery", value: `${spec("Delivery") ?? "Courier or collect"}. Delivery time to be confirmed.` },
  ];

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
      <div className={`${PAGE_WIDTH} grid gap-8 py-6 md:grid-cols-[1.1fr_1fr] md:gap-12 md:py-12`}>
        <div>
          <div className="overflow-hidden rounded-[4px] bg-muted">
            <img src={product.images[image]!.src} srcSet={product.images[image]!.srcSet} sizes="(min-width: 768px) 55vw, 100vw" alt={product.name} style={{ objectPosition: product.images[image]!.position }} className="aspect-square w-full object-cover" />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {product.images.map((img, i) => (
              <button
                key={img.src + i}
                onClick={() => setImage(i)}
                aria-label={`Show image ${i + 1}`}
                className={cn("overflow-hidden rounded-[4px] border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", i === image ? "border-foreground" : "border-transparent opacity-70 hover:opacity-100")}
              >
                <img src={img.src} alt="" style={{ objectPosition: img.position }} className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="md:sticky md:top-24 md:self-start">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
            <Link to="/" className="inline-flex min-h-11 items-center hover:text-foreground">Home</Link><span aria-hidden="true">/</span><Link to="/shop" className="inline-flex min-h-11 items-center hover:text-foreground">Photo books</Link>
          </nav>
          <h1 className="text-4xl leading-[1.1] tracking-tight md:text-5xl">{product.name}</h1>
          <div className="my-5 h-px w-12 bg-foreground" />
          <p className="text-muted-foreground">{product.short}</p>

          <div className="mt-6 border-b border-border pb-5">
            <p className="text-xs font-semibold uppercase tracking-wider">
              Size{sizeObj && <span className="font-normal text-muted-foreground"> : {sizeObj.name} ({trimDimensions(sizeObj)})</span>}
            </p>
            <TrimPicker className="mt-3" trims={shownTrims} value={size ?? undefined} onChange={(id) => setSize(id)} />
            {hiddenCount > 0 && <p className="mt-3 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">More sizes coming. <SuggestButton label="Need another size?" panel="Product page" kind="size" template={product.name} /></p>}
          </div>

          {kind === "children" && (
            <div className="mt-5 border-b border-border pb-5">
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

          <div className="mt-5 border-b border-border pb-5">
            <p className="text-xs font-semibold uppercase tracking-wider">
              Finish{finish && <span className="font-normal text-muted-foreground"> : {FINISHES.find((f) => f.id === finish)?.name}</span>}
            </p>
            <div className="mt-3 flex gap-2" role="radiogroup" aria-label="Finish">
              {FINISHES.map((f) => (
                <button
                  key={f.id}
                  role="radio"
                  aria-checked={finish === f.id}
                  title={f.description}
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

          {price && <p className="mt-5 text-2xl font-medium tabular-nums">{price}</p>}
          <p className="text-xs text-muted-foreground">{getCover(product.cover)?.name} · {pages} pages included</p>

          {!ready && <p className="mt-5 text-sm text-foreground">Choose a size and finish to start.</p>}
          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center rounded-[4px] border border-border">
              <Button variant="ghost" size="icon-sm" className="h-11 w-11" aria-label="Fewer copies" disabled={qty <= 1} onClick={() => setQty(qty - 1)}><Minus /></Button>
              <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{qty}</span>
              <Button variant="ghost" size="icon-sm" className="h-11 w-11" aria-label="More copies" disabled={qty >= MAX_QUANTITY} onClick={() => setQty(qty + 1)}><Plus /></Button>
            </div>
            <Button size="lg" className={`flex-1 ${BTN_FLAT}`} disabled={!ready} onClick={start}>
              Start creating
            </Button>
          </div>

          <section aria-labelledby="receive-title" className="mt-8 border-t border-foreground/30 pt-5">
            <h2 id="receive-title" className="text-[1.75rem] leading-[1.2]">What you will receive</h2>
            <dl className="mt-4 divide-y divide-border text-[15px]">
              {receive.map((r) => (
                <div key={r.label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
                  <dt className="text-muted-foreground">{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
          </section>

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
        </div>
      </div>

      <section className={`${PAGE_WIDTH} border-t border-border ${SECTION_RHYTHM}`}>
        <h2 className="mb-6 text-3xl md:text-4xl">Related products</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {related.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>
    </>
  );
}
