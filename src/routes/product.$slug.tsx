import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Minus, Plus, ShieldCheck, Truck, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FINISHES, PRODUCT_CHOICE_KEY, SHOP_PRODUCTS, getShopProduct, type FinishId } from "@/lib/shop";
import { SIZES, MAX_QUANTITY, MIN_PAGES, bookPriceCents, priceLabel, getCover, type SizeId } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ShopBits";
import { STUDIO_ORDER_SIZES } from "@/lib/book/cloud-save";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const product = getShopProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.product.name ?? "Photo book"} — Namibian Memory Books` },
      { name: "description", content: loaderData?.product.short ?? "" },
    ],
  }),
  component: ProductPage,
});

function SizeIcon({ aspect, scale }: { aspect: number; scale: number }) {
  const max = 26 * scale;
  const w = aspect >= 1 ? max : max * aspect;
  const h = aspect >= 1 ? max / aspect : max;
  return <span className="block rounded-[2px] border-2 border-current" style={{ width: w, height: h }} />;
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const navigate = useNavigate();
  const [image, setImage] = useState(0);
  const [size, setSize] = useState<SizeId | null>(null);
  const [finish, setFinish] = useState<FinishId | null>(null);
  const [qty, setQty] = useState(1);
  const ready = size !== null && finish !== null;
  const price = size ? priceLabel(bookPriceCents({ size, cover: product.cover, pages: MIN_PAGES })) : null;
  const related = SHOP_PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4);
  const sizeObj = SIZES.find((s) => s.id === size);

  function start() {
    if (!ready) return;
    try {
      localStorage.setItem(PRODUCT_CHOICE_KEY, JSON.stringify({ product: product.slug, size, cover: product.cover, finish, quantity: qty }));
    } catch {
      /* storage unavailable: the order step just starts without a pre-selection */
    }
    navigate({ to: "/themes", search: product.occasion ? { occasion: product.occasion } : {} });
  }

  return (
    <>
      <div className="container-page grid gap-8 py-6 md:grid-cols-[1.1fr_1fr] md:gap-12 md:py-12">
        <div>
          <div className="overflow-hidden rounded-md bg-muted">
            <img src={product.images[image]} alt={product.name} className="aspect-square w-full object-cover" />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {product.images.map((src, i) => (
              <button
                key={src + i}
                onClick={() => setImage(i)}
                aria-label={`Show image ${i + 1}`}
                className={cn("overflow-hidden rounded-md border-2", i === image ? "border-primary" : "border-transparent opacity-70 hover:opacity-100")}
              >
                <img src={src} alt="" className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="md:sticky md:top-24 md:self-start">
          <nav className="text-[11px] uppercase tracking-wider text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link> / <Link to="/shop" className="hover:text-foreground">Photo books</Link>
          </nav>
          <h1 className="mt-3 font-sans text-3xl font-medium leading-tight md:text-4xl">{product.name}</h1>
          <div className="my-4 h-0.5 w-8 bg-border" />
          <p className="text-muted-foreground">{product.short}</p>

          <div className="mt-6 border-b border-border pb-5">
            <p className="text-xs font-semibold uppercase tracking-wider">
              Size{sizeObj && <span className="font-normal text-muted-foreground"> : {sizeObj.name} ({sizeObj.dimensions})</span>}
            </p>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
              {SIZES.map((s) => (
                <button
                  key={s.id}
                  role="radio"
                  aria-checked={size === s.id}
                  // The editor lays out square pages only; other shapes are shown but not orderable yet.
                  disabled={!STUDIO_ORDER_SIZES.includes(s.id)}
                  title={STUDIO_ORDER_SIZES.includes(s.id) ? `${s.name} (${s.dimensions})` : `${s.name}: coming soon`}
                  onClick={() => setSize(s.id)}
                  className={cn(
                    "relative flex h-[72px] w-[72px] flex-col items-center justify-center gap-1.5 rounded-md border text-[10px] text-muted-foreground transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                    size === s.id ? "border-primary text-primary ring-1 ring-primary" : "border-border hover:border-foreground/40",
                  )}
                >
                  {!STUDIO_ORDER_SIZES.includes(s.id) && <span className="absolute -top-2 rounded-full bg-gold px-1.5 text-[9px] font-semibold uppercase text-ink">Soon</span>}
                  <SizeIcon aspect={s.aspect} scale={s.id === "square-30" ? 1.15 : s.id === "square-20" ? 0.8 : 1} />
                  {s.dimensions.replace(/ cm$/, "")}
                </button>
              ))}
            </div>
          </div>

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
                    "rounded-md border px-4 py-3 text-xs transition-colors",
                    finish === f.id ? "border-primary text-primary ring-1 ring-primary" : "border-border hover:border-foreground/40",
                  )}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-5 text-xl font-medium">{price ?? "Choose a size to see the price"}</p>
          <p className="text-xs text-muted-foreground">{getCover(product.cover)?.name} · {MIN_PAGES} pages included</p>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center rounded-md border border-border">
              <Button variant="ghost" size="icon-sm" aria-label="Fewer copies" disabled={qty <= 1} onClick={() => setQty(qty - 1)}><Minus /></Button>
              <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{qty}</span>
              <Button variant="ghost" size="icon-sm" aria-label="More copies" disabled={qty >= MAX_QUANTITY} onClick={() => setQty(qty + 1)}><Plus /></Button>
            </div>
            <Button size="lg" className="flex-1 uppercase tracking-wider" disabled={!ready} onClick={start}>
              Start creating
            </Button>
          </div>
          {!ready && <p className="mt-2 text-xs text-muted-foreground">Choose a size and finish to start.</p>}

          <ul className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] text-muted-foreground">
            <li className="rounded-md bg-secondary/60 p-3"><Truck className="mx-auto mb-1 size-4" />Nationwide delivery</li>
            <li className="rounded-md bg-secondary/60 p-3"><ShieldCheck className="mx-auto mb-1 size-4" />Checked before print</li>
            <li className="rounded-md bg-secondary/60 p-3"><Undo2 className="mx-auto mb-1 size-4" />Saves as you design</li>
          </ul>

          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="details">
              <AccordionTrigger className="text-xs font-semibold uppercase tracking-wider">The details</AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {product.details.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="specs">
              <AccordionTrigger className="text-xs font-semibold uppercase tracking-wider">Specifications</AccordionTrigger>
              <AccordionContent>
                <dl className="divide-y divide-border text-sm">
                  {product.specs.map((s) => (
                    <div key={s.label} className="flex justify-between gap-4 py-2">
                      <dt className="text-muted-foreground">{s.label}</dt>
                      <dd className="text-right">{s.value}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-muted-foreground">Sizes</dt>
                    <dd className="text-right">{SIZES.map((s) => s.dimensions).join(", ")}</dd>
                  </div>
                </dl>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <section className="container-page border-t border-border py-12">
        <h2 className="mb-6 font-sans text-sm font-semibold uppercase tracking-[0.2em]">Related products</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {related.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>
    </>
  );
}
