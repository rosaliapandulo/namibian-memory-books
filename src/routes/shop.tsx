import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SHOP_PRODUCTS } from "@/lib/shop";
import { OCCASIONS } from "@/lib/occasions";
import { ProductCard } from "@/components/site/ShopBits";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop photo books — Namibian Memory Books" },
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
      <section className="bg-ink text-ink-foreground">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-end md:py-14">
          <div>
            <p className="eyebrow text-gold">Shop</p>
            <h1 className="mt-2 text-5xl md:text-6xl">Photo books</h1>
            <p className="mt-3 max-w-md text-sm text-ink-muted">
              Pick a book, choose your size and finish, then design it page by page in our free editor.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.slice(0, 6).map((o) => (
              <Link
                key={o.id}
                to="/occasions/$slug"
                params={{ slug: o.id }}
                className="rounded-full border border-ink-foreground/30 px-4 py-2 text-xs uppercase tracking-wider hover:bg-ink-foreground hover:text-ink"
              >
                {o.name.split(" ")[0]}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="container-page py-10 md:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex gap-1" role="tablist" aria-label="Filter books">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition-colors",
                  filter === f.id ? "bg-foreground text-background" : "text-muted-foreground hover:bg-secondary",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{products.length} products</p>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
