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

const CHIP =
  "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-[4px] border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function Shop() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const countFor = (id: (typeof FILTERS)[number]["id"]) => SHOP_PRODUCTS.filter((p) => id === "all" || p.category === id).length;
  const products = SHOP_PRODUCTS.filter((p) => filter === "all" || p.category === filter);
  const current = FILTERS.find((f) => f.id === filter)!;
  return (
    <>
      <section className="border-b border-border">
        <div className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
          <p className="eyebrow text-xs! text-primary-deep">Shop</p>
          <h1 className="mt-4 text-balance text-[clamp(3rem,8vw,5.5rem)] font-medium leading-[1.02] tracking-[-0.015em]">Photo books</h1>
          <p className="mt-5 max-w-lg text-[17px] leading-[1.65] text-muted-foreground">
            Pick a book, choose your size and finish, then design it page by page in our free editor.
          </p>
        </div>
      </section>
      <section className={`${PAGE_WIDTH} py-8 md:py-12`}>
        <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter books">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(CHIP, filter === f.id ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground")}
              >
                {f.label}<span className="ml-2 tabular-nums opacity-80">{countFor(f.id)}</span>
              </button>
            ))}
          </div>
          <nav aria-label="Shop by occasion" className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            <span className="mr-1 shrink-0 text-sm text-muted-foreground">By occasion</span>
            {OCCASIONS.slice(0, 6).map((o) => (
              <Link key={o.id} to="/occasions/$slug" params={{ slug: o.id }} className={cn(CHIP, "border-transparent underline decoration-border underline-offset-4 hover:decoration-foreground")}>
                {o.name.split(" ")[0]}
              </Link>
            ))}
          </nav>
        </div>
        <h2 className="sr-only">{current.label}</h2>
        <p className="mt-6 text-sm text-muted-foreground" role="status">{products.length === 1 ? "1 book" : `${products.length} books`}</p>
        {products.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-12 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        ) : (
          <div className="mt-6 border-t border-border pt-10">
            <p className="font-display text-2xl">No books in this group yet.</p>
            <button type="button" onClick={() => setFilter("all")} className="mt-3 inline-flex min-h-11 items-center text-[15px] underline underline-offset-4">Show all books</button>
          </div>
        )}
      </section>
    </>
  );
}
