import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";
import { OCCASIONS } from "@/lib/occasions";
import { BookCoverArtwork } from "@/components/site/BookCoverArtwork";
import { ProductCard } from "@/components/site/ShopBits";
import { PAGE_WIDTH } from "@/components/site/layout";

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: [{ title: "Shop photo books | Goodness Bindery" }, { name: "description", content: "Compare photo book covers or browse by occasion." }] }),
  component: Shop,
});
const formats = ["linen-photo-book", "photo-hardcover-book", "softcover-photo-book"].flatMap((slug) => SHOP_PRODUCTS.filter((product) => product.slug === slug));
const occasions = [{ id: "wedding", label: "Weddings", photo: "wedding-field" }, { id: "baby", label: "Baby’s first year", photo: "baby-feet-held" }, { id: "travel", label: "Travel", photo: "walvis-bay-coast" }] as const;
const linkStyle = "inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4";
const buttonStyle = "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-background/95 text-foreground shadow-sm hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-0";
function CoverGallery({ product }: { product: ShopProduct }) {
  const [view, setView] = useState(0);
  const [ref, carousel] = useEmblaCarousel({ loop: true, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } });
  useEffect(() => {
    if (!carousel) return;
    const sync = () => setView(carousel.selectedScrollSnap());
    sync();
    carousel.on("select", sync);
    return () => { carousel.off("select", sync); };
  }, [carousel]);
  const linen = product.cover === "linen", soft = product.cover === "softcover";
  const name = linen ? "Linen Hardcover" : soft ? "Softcover" : "Photo Hardcover";
  const photos = soft ? ["red-dune-crest-sunrise", "dune-hikers"] : ["walvis-bay-coast", "zebra-waterhole"];
  return <article className="min-w-0">
    <figure className="relative overflow-hidden rounded-xl bg-[#eaddd2]">
      <div ref={ref} className="overflow-hidden">
        <div className="flex aspect-[4/3] touch-pan-y">
          {[0, 1].map((i) => <div key={i} aria-hidden={view !== i} className="grid min-w-0 flex-[0_0_100%] place-items-center">
            {linen && i === 0 ? <img src="/samples/linen-hardcover-concept.webp" alt="Illustrated linen-style cover with a framed dune photo" width={1000} height={750} loading="lazy" decoding="async" className="size-full object-contain" />
            : linen ? <div role="img" aria-label="Illustrated opening spread with dune and coastal photography" className="grid w-[77%] grid-cols-2 gap-1 rounded-sm border border-[#b49f91] bg-[#fff9ef] p-2 shadow-lg">
                {["red-dune-crest-sunrise", "walvis-bay-coast"].map((p) => <img key={p} src={`/samples/thumb/${p}.webp`} alt="" width={640} height={426} loading="lazy" className="aspect-square w-full object-cover" />)}
              </div>
            : <BookCoverArtwork title={soft ? "Days Away" : "On the Coast"} photo={`/samples/thumb/${photos[i]}.webp`} tone={soft ? "rose" : "ink"} className={soft ? "w-[52%]" : "w-[49%]"} />}
          </div>)}
        </div>
      </div>
      <button type="button" aria-label={`Previous ${name} image`} disabled={!carousel} onClick={() => carousel?.scrollPrev()} className={`${buttonStyle} left-2`}><ChevronLeft className="size-4" aria-hidden="true" /></button>
      <button type="button" aria-label={`Next ${name} image`} disabled={!carousel} onClick={() => carousel?.scrollNext()} className={`${buttonStyle} right-2`}><ChevronRight className="size-4" aria-hidden="true" /></button>
    </figure>
    <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">{linen ? (view === 0 ? "Cover illustration" : "Open pages illustration") : "Illustrated cover concept"} · {view + 1} of 2</p>
    <h3 className="mt-2 font-display text-3xl">{name}</h3>
    <p className="mt-1 text-sm text-muted-foreground">{product.short}</p>
    <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={`View details for ${name}`} className={linkStyle}>View details <ChevronRight className="ml-1 size-4" aria-hidden="true" /></Link>
  </article>;
}
function Shop() {
  return <div className={`${PAGE_WIDTH} py-10 md:py-16`}>
    <h1 className="text-5xl md:text-7xl">Shop photo books</h1>
    <p className="mt-3 text-muted-foreground">See what each cover looks like before you start a book.</p>
    <nav aria-label="Shop sections" className="mt-6 flex flex-wrap items-center gap-2">
      <a href="#book-formats" className="inline-flex min-h-11 items-center rounded-full bg-foreground px-4 text-sm text-background">Book formats</a>
      <a href="#shop-occasions" className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm">By occasion</a>
      <Link to="/create" search={{ blank: true }} className={`${linkStyle} px-2 sm:ml-auto`}>Start from blank <ChevronRight className="ml-1 size-4" aria-hidden="true" /></Link>
    </nav>
    <section id="book-formats" aria-labelledby="shop-format-title" className="mt-9 scroll-mt-24">
      <h2 id="shop-format-title" className="mb-5 text-3xl">Choose a cover</h2>
      <div className="grid gap-8 md:grid-cols-3 md:gap-5">{formats.map((product) => <CoverGallery key={product.slug} product={product} />)}</div>
      <Link to="/product/$slug" params={{ slug: "childrens-picture-book" }} className={`${linkStyle} mt-3`}>Explore Children’s Picture Books</Link>
    </section>
    <section id="shop-occasions" aria-labelledby="shop-occasion-title" className="mt-9 scroll-mt-24 border-t border-border pt-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="shop-occasion-title" className="text-3xl">Browse by occasion</h2>
        <Link to="/occasions" className={linkStyle}>All occasions</Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {occasions.filter((item) => OCCASIONS.some((occasion) => occasion.id === item.id)).map((item) => <Link to="/occasions/$slug" params={{ slug: item.id }} key={item.id} className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          <img src={`/samples/thumb/${item.photo}.webp`} alt="" width={640} height={426} loading="lazy" decoding="async" className="aspect-[3/1] w-full rounded-lg object-cover" />
          <span className="mt-2 block text-sm font-medium group-hover:underline">{item.label}</span>
        </Link>)}
      </div>
      <details className="mt-6 rounded-lg border border-border p-4">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">See occasion book options</summary>
        <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3">{SHOP_PRODUCTS.filter((p) => p.category === "occasion").map((p) => <ProductCard key={p.slug} product={p} showImage={false} />)}</div>
      </details>
    </section>
  </div>;
}
