import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { SHOP_PRODUCTS, type ShopProduct } from "@/lib/shop";
import { OCCASIONS } from "@/lib/occasions";
import { ProductImageCarousel } from "@/components/site/ProductImageCarousel";
import { ProductCard } from "@/components/site/ShopBits";
import { PAGE_WIDTH } from "@/components/site/layout";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop photo books | Goodness Bindery" },
      { name: "description", content: "Compare photo book covers or browse by occasion." },
    ],
  }),
  component: Shop,
});

const formats = ["linen-photo-book", "photo-hardcover-book", "softcover-photo-book"].flatMap(
  (slug) => SHOP_PRODUCTS.filter((product) => product.slug === slug),
);
const linkStyle =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4";

function formatLabel(product: ShopProduct): string {
  if (product.cover === "linen") return "Linen Hardcover";
  if (product.cover === "softcover") return "Softcover";
  return "Photo Hardcover";
}

function Shop() {
  return (
    <div className={`${PAGE_WIDTH} py-10 md:py-16`}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[.19em] text-primary">
        The photo book collection
      </p>
      <h1 className="text-5xl md:text-7xl">Shop photo books</h1>
      <p className="mt-3 text-muted-foreground">
        See what each cover looks like before you start a book.
      </p>
      <nav aria-label="Shop sections" className="mt-6 flex flex-wrap items-center gap-2">
        <a
          href="#book-formats"
          className="inline-flex min-h-11 items-center rounded-full bg-foreground px-4 text-sm text-background"
        >
          Book formats
        </a>
        <a
          href="#shop-occasions"
          className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm"
        >
          By occasion
        </a>
        <a
          href="#compare-covers"
          className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm"
        >
          Compare covers
        </a>
        <Link to="/create" search={{ blank: true }} className={`${linkStyle} px-2 sm:ml-auto`}>
          Start from blank <ChevronRight className="ml-1 size-4" aria-hidden="true" />
        </Link>
      </nav>

      <section id="book-formats" aria-labelledby="shop-format-title" className="mt-9 scroll-mt-24">
        <h2 id="shop-format-title" className="mb-5 text-3xl">
          Choose a cover
        </h2>
        <div className="grid gap-8 md:grid-cols-3 md:gap-5">
          {formats.map((product) => {
            const name = formatLabel(product);
            return (
              <article
                key={product.slug}
                className="min-w-0 rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-4"
              >
                <ProductImageCarousel images={product.images} name={name} />
                <h3 className="mt-2 font-display text-3xl">{name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{product.short}</p>
                <Link
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  aria-label={`View details for ${name}`}
                  className={linkStyle}
                >
                  View details <ChevronRight className="ml-1 size-4" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
        <Link
          to="/product/$slug"
          params={{ slug: "childrens-picture-book" }}
          className={`${linkStyle} mt-3`}
        >
          Explore Children’s Picture Books
        </Link>
      </section>

      <section
        id="compare-covers"
        aria-labelledby="compare-title"
        className="mt-10 scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-card"
      >
        <div className="border-b border-border bg-secondary/50 px-5 py-5 sm:px-7">
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">
            Materials guide
          </p>
          <h2 id="compare-title" className="mt-1 text-3xl">
            Compare covers
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Three ways to bind the same story. Pick a cover, then choose your size.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sr-only">
              <tr>
                <th scope="col">Format</th>
                <th scope="col">Cover description</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {formats.map((p) => (
                <tr key={p.slug}>
                  <th scope="row" className="px-5 py-3 text-left font-medium sm:px-7">
                    {p.name}
                  </th>
                  <td className="px-2 py-3 text-muted-foreground">
                    {p.specs.find((spec) => spec.label === "Cover")?.value ?? p.short}
                  </td>
                  <td className="px-5 py-2 text-right sm:px-7">
                    <Link
                      to="/product/$slug"
                      params={{ slug: p.slug }}
                      aria-label={`Explore ${p.name}`}
                      className={linkStyle}
                    >
                      Explore <ChevronRight aria-hidden="true" className="size-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        id="shop-occasions"
        aria-labelledby="shop-occasion-title"
        className="mt-9 scroll-mt-24 border-t border-border pt-8"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id="shop-occasion-title" className="text-3xl">
            Browse by occasion
          </h2>
          <Link to="/occasions" className={linkStyle}>
            All occasions
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
          {OCCASIONS.map((item) => (
            <Link
              to="/occasions/$slug"
              params={{ slug: item.id }}
              key={item.id}
              className="group block overflow-hidden rounded-[4px] border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <div className="aspect-[3/2] overflow-hidden bg-muted">
                <img
                  src={item.image.src}
                  srcSet={item.image.srcSet}
                  sizes="(min-width: 1024px) 30vw, 46vw"
                  alt=""
                  width={item.image.width}
                  height={item.image.height}
                  loading="lazy"
                  decoding="async"
                  style={item.image.position ? { objectPosition: item.image.position } : undefined}
                  className="size-full object-cover"
                />
              </div>
              <div className="p-3 sm:p-4">
                <span className="block font-display text-xl font-medium leading-tight group-hover:underline sm:text-2xl">
                  {item.name}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {item.description}
                </span>
              </div>
            </Link>
          ))}
        </div>
        <details className="mt-6 rounded-lg border border-border p-4">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">
            See occasion book options
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3">
            {SHOP_PRODUCTS.filter((p) => p.category === "occasion").map((p) => (
              <ProductCard key={p.slug} product={p} showImage={false} />
            ))}
          </div>
        </details>
      </section>
    </div>
  );
}
