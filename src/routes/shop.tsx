import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SHOP_PRODUCTS } from "@/lib/shop";
import { OCCASIONS } from "@/lib/occasions";
import { ProductCard } from "@/components/site/ShopBits";
import { cn } from "@/lib/utils";
import { PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop photo books | Namibian Memory Books" },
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

function Shop() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const products = SHOP_PRODUCTS.filter((p) => filter === "all" || p.category === filter);
  return (
    <>
      <section className="border-b border-border">
        <div className={`${PAGE_WIDTH} flex flex-col items-start justify-between gap-6 ${PAGE_PAD} lg:flex-row lg:items-end`}>
          <div>
            <p className="eyebrow text-xs! text-primary-deep">Shop</p>
            <h1 className="mt-3 text-5xl md:text-6xl">Photo books</h1>
            <p className="mt-3 max-w-md text-muted-foreground">
              Pick a book, choose your size and finish, then design it page by page in our free editor.
            </p>
          </div>
          <nav aria-label="Shop by occasion" className="flex flex-wrap gap-2">
            {OCCASIONS.slice(0, 6).map((o) => (
              <Link
                key={o.id}
                to="/occasions/$slug"
                params={{ slug: o.id }}
                className="inline-flex min-h-11 items-center rounded-[4px] border border-border px-4 text-sm hover:border-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {o.name.split(" ")[0]}
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <section className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter books">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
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
          <p className="text-sm text-muted-foreground">{products.length} products</p>
        </div>
        <h2 className="sr-only">Books</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
