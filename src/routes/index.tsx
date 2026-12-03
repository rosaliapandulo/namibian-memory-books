import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OCCASIONS } from "@/lib/occasions";
import { BookCoverArtwork } from "@/components/site/BookCoverArtwork";
import { ProductCard } from "@/components/site/ShopBits";
import { SampleBook } from "@/components/site/SampleBook";
import { DeliveryStrip } from "@/components/site/DeliveryStrip";
import { BTN_INK, PAGE_WIDTH, SECTION_RHYTHM } from "@/components/site/layout";
import { POPULAR_BOOKS } from "@/lib/shop";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Goodness Bindery | Personalised photo books, printed in Namibia" },
      {
        name: "description",
        content:
          "Turn your photos into a printed photo book. Weddings, birthdays, babies, graduations, travel and family, designed online, delivered across Namibia.",
      },
      { property: "og:title", content: "Goodness Bindery | Personalised photo books" },
      {
        property: "og:description",
        content: "Design your photo book online in minutes. Printed in Namibia, priced in N$.",
      },
    ],
  }),
  component: Home,
});

/** The four occasions shown on the home page; the rest are one click away on the occasions page. */
const FEATURED_OCCASIONS = ["wedding", "birthday", "baby", "travel"];
const FEATURED = FEATURED_OCCASIONS.map((id) => OCCASIONS.find((o) => o.id === id)).filter((o): o is (typeof OCCASIONS)[number] => Boolean(o));

const OCCASION_PHOTOS: Record<string, string> = {
  wedding: "wedding-field",
  baby: "baby-feet-held",
  travel: "dune-hikers",
};

const STEPS = [
  { title: "Choose your cover", text: "Pick an occasion and a cover design for your memories." },
  { title: "Add your photos", text: "Upload straight from your phone or computer. Tap to place, drag to adjust." },
  { title: "Make it yours", text: "Add captions, switch layouts, reorder pages and preview every spread." },
  { title: "We print and deliver", text: "Pay by EFT. We print locally and courier it anywhere in Namibia." },
];

const SECTION_HEAD = "flex items-end justify-between gap-4";
const SECTION_LINK = "inline-flex h-11 items-center gap-1 text-[15px] text-primary underline-offset-4 hover:underline";

function Home() {
  return (
    <>
      <section data-hero className="border-b border-border bg-card">
        <div className={`${PAGE_WIDTH} grid items-center gap-8 py-10 md:grid-cols-2 md:gap-16 md:py-[5.5rem]`}>
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Printed in Namibia</p>
            <h1 className="mt-4 max-w-xl text-balance font-display text-[clamp(2.85rem,6.2vw,5.25rem)] font-medium leading-[0.93] tracking-[-0.035em]">
              Your photographs, beautifully bound.
            </h1>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-muted-foreground">
              Choose a cover, add your photos and turn through every page before you order.
            </p>
            <div className="mt-8 flex flex-col items-start gap-x-6 gap-y-2 sm:flex-row sm:items-center">
              <Button asChild size="lg" className={BTN_INK}>
                <Link to="/themes" search={{}}>Create a book</Link>
              </Button>
              <a href="#sample-book" className="inline-flex min-h-11 items-center underline underline-offset-4">
                Flip through a sample
              </a>
            </div>
          </div>
          <figure className="w-full">
            <div className="relative isolate aspect-[6/5] rounded-[4px] md:bg-muted">
              <BookCoverArtwork title="Our travels" photo="/samples/thumb/dunes.webp" tone="ink" className="absolute left-[8%] top-[14%] w-[45%] -rotate-5" />
              <BookCoverArtwork title="Our wedding" photo="/samples/thumb/wedding-field.webp" tone="linen" className="absolute bottom-[8%] right-[11%] w-[48%] rotate-2" />
            </div>
            <figcaption className="mt-3 text-center text-xs text-muted-foreground">
              Sample cover designs with photographs by lineknipst and ISKRA Photography.
            </figcaption>
          </figure>
        </div>
      </section>

      <DeliveryStrip />

      {/* Occasions */}
      <section data-section className={SECTION_RHYTHM}>
        <div className={PAGE_WIDTH}>
          <div className={SECTION_HEAD}>
            <h2 className="text-[1.75rem] leading-[1.2]">Shop by occasion</h2>
            <Link to="/occasions" className={SECTION_LINK}>
              All occasions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {FEATURED.map((o) => (
              <Link
                key={o.id}
                data-occasion-tile
                to="/occasions/$slug"
                params={{ slug: o.id }}
                className="group block rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <div className="aspect-[4/5] overflow-hidden rounded-[4px] bg-muted">
                  {OCCASION_PHOTOS[o.id] ? (
                    <img src={`/samples/thumb/${OCCASION_PHOTOS[o.id]}.webp`} alt="" width={640} height={426} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center">
                      <BookCoverArtwork title="Happy birthday" tone="rose" className="w-3/5" />
                    </div>
                  )}
                </div>
                <p data-occasion-name className="mt-3 font-display text-[22px] font-medium leading-[1.25] underline-offset-4 group-hover:underline group-focus-visible:underline">{o.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Steps: plain numbers over hairlines */}
      <section data-section className={SECTION_RHYTHM}>
        <div className={PAGE_WIDTH}>
          <h2 className="text-[1.75rem] leading-[1.2]">How it works</h2>
          <ol className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title} data-step className="border-t border-foreground/30 pt-5">
                <span aria-hidden="true" className="text-sm tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 font-display text-[22px] font-medium leading-[1.25]">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <SampleBook />

      <section data-section className={`${SECTION_RHYTHM} bg-ink text-ink-foreground`}>
        <div className={PAGE_WIDTH}>
          <h2 className="text-[1.75rem] leading-tight">After you order</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <p className="border-t border-current/30 pt-4">Pay by bank transfer</p>
            <p className="border-t border-current/30 pt-4">We confirm your payment</p>
            <p className="border-t border-current/30 pt-4">Your book is printed in Namibia</p>
            <Link to="/track" className="min-h-11 border-t border-current/30 pt-4 underline underline-offset-4">Track your order</Link>
          </div>
        </div>
      </section>

      {/* Popular books */}
      <section data-section className={SECTION_RHYTHM}>
        <div className={PAGE_WIDTH}>
          <div className={SECTION_HEAD}>
            <h2 className="text-[1.75rem] leading-[1.2]">Popular books</h2>
            <Link to="/shop" className={SECTION_LINK}>
              Shop all <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <details className="mt-4 border-t border-border">
            <summary className="min-h-11 cursor-pointer py-3 underline-offset-4 hover:underline">
              Browse featured books
            </summary>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {POPULAR_BOOKS.map((p) => <ProductCard key={p.slug} product={p} showImage={false} />)}
            </div>
          </details>
        </div>
      </section>

      {/* Closing call */}
      <section data-section className={SECTION_RHYTHM}>
        <div className={PAGE_WIDTH}>
          <div className="border-t border-border pt-12 md:flex md:items-end md:justify-between md:gap-8">
            <div className="max-w-xl">
              <h2 className="text-[1.75rem] leading-[1.2]">Ready to make your book?</h2>
              <p className="mt-3 text-muted-foreground">Pick a theme, add your photos and see every page before you order.</p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 md:mt-0">
              <Button asChild size="lg">
                <Link to="/themes" search={{}}>Choose a theme</Link>
              </Button>
              <Link to="/pricing" className="inline-flex h-11 items-center text-[15px] underline-offset-4 hover:underline">See sizes and prices</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
