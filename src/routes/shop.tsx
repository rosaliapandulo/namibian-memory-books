import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SHOP_PRODUCTS } from "@/lib/shop";
import { OCCASIONS } from "@/lib/occasions";
import { BookCoverArtwork } from "@/components/site/BookCoverArtwork";
import { ProductCard } from "@/components/site/ShopBits";
import { cn } from "@/lib/utils";
import { PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop photo books | Goodness Bindery" },
      { name: "description", content: "Hardcover, softcover and linen photo books, plus books for every occasion." },
    ],
  }),
  component: Shop,
});

const FILTERS = [
  { id: "all", label: "All books" },
  { id: "photobooks", label: "Photo books" },
  { id: "occasion", label: "By occasion" },
] as const;

const COVER_PHOTOS: Record<string, string> = {
  "wedding-photo-book": "wedding-field",
  "baby-photo-book": "baby-feet-held",
  "travel-photo-book": "dunes",
};

function Shop() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const products = SHOP_PRODUCTS.filter((p) => filter === "all" || p.category === filter);
  return (
    <>
      <section className="border-b border-border bg-card">
        <div className={`${PAGE_WIDTH} grid gap-8 ${PAGE_PAD}`}>
          <div>
            <h1 className="max-w-3xl text-5xl md:text-7xl">Photo books for the moments worth keeping</h1>
            <p className="mt-3 max-w-md text-muted-foreground">
              Choose a book to see its options, then make it yours in the editor.
            </p>
          </div>
          <nav aria-label="Shop by occasion" className="flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-3">
            {OCCASIONS.slice(0, 6).map((o) => (
              <Link
                key={o.id}
                to="/occasions/$slug"
                params={{ slug: o.id }}
                className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {o.name}
              </Link>
            ))}
            <Link to="/occasions" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">All occasions</Link>
          </nav>
        </div>
      </section>
      <section className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter books">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-[4px] border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  filter === f.id ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="text-sm text-muted-foreground">{products.length} books</p>
        </div>
        <h2 className="sr-only">Books</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {products.map((p) => (
            <ProductCard
              key={p.slug}
              product={p}
              showImage={p.cover === "linen"}
              artwork={p.cover === "linen" ? undefined :
                <div className="grid aspect-[4/5] place-items-center rounded-[4px] bg-muted">
                  <BookCoverArtwork
                    title={p.name}
                    photo={COVER_PHOTOS[p.slug] ? `/samples/thumb/${COVER_PHOTOS[p.slug]}.webp` : undefined}
                    tone={p.slug === "baby-photo-book" || p.slug === "birthday-photo-book" ? "rose" : p.slug === "wedding-photo-book" || p.slug === "linen-photo-book" ? "linen" : "ink"}
                    className="w-[58%]"
                  />
                </div>
              }
            />
          ))}
          <Link to="/create" search={{ blank: true }} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            <span className="grid aspect-[4/5] place-items-center rounded-[4px] border border-dashed border-input p-4 text-center text-muted-foreground">
              Design your own from scratch.
            </span>
            <span className="mt-3 block font-display text-[22px] underline-offset-4 group-hover:underline">Start a blank book</span>
          </Link>
        </div>
      </section>
    </>
  );
}
