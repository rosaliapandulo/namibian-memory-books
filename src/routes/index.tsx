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
import "./home-book-hero.css";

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
  birthday: "birthday",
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
const SECTION_LINK = "home-section-link inline-flex min-h-11 shrink-0 items-center gap-1 text-[15px] text-primary underline underline-offset-4";

function Home() {
  return (
    <>
      <section data-hero className="home-editorial-hero border-b border-border bg-card">
        <div className={`${PAGE_WIDTH} home-editorial-grid`}>
          <div>
            <p className="home-editorial-label">Personalised photo books</p>
            <h1 className="home-editorial-title mt-4 max-w-xl font-display font-medium">
              Your photos, beautifully bound.
            </h1>
            <p className="home-editorial-intro mt-6 max-w-sm text-base leading-relaxed text-muted-foreground">
              Design your photo book online. We print it in Namibia and deliver it anywhere in the country.
            </p>
            <div className="home-editorial-actions mt-8 flex flex-col items-start gap-x-6 gap-y-2 sm:flex-row sm:items-center">
              <Button asChild size="lg" className={`${BTN_INK} home-editorial-primary`}>
                <Link to="/themes" search={{}}>Create a book <ArrowRight aria-hidden="true" className="size-4" /></Link>
              </Button>
              <a href="#sample-book" className="home-editorial-text-link inline-flex min-h-11 items-center underline underline-offset-4">
                Flip through a sample
              </a>
            </div>
          </div>
          <figure className="w-full">
            <div className="home-book-stage" aria-hidden="true">
              <span className="home-book-stage-label">The photo book</span>
              <BookCoverArtwork title="Our wedding" photo="/samples/thumb/wedding-field.webp" tone="linen" className="home-book-support" />
              <div className="home-book-spread">
                <div className="home-book-leaf home-book-leaf-left">
                  <img src="/samples/thumb/dunes.webp" alt="" width={640} height={426} decoding="async" fetchPriority="high" />
                  <span className="home-book-folio">02</span>
                </div>
                <div className="home-book-leaf home-book-leaf-right">
                  <div className="home-book-leaf-title">Our travels</div>
                  <img src="/samples/thumb/dune-hikers.webp" alt="" width={640} height={426} decoding="async" />
                  <span className="home-book-folio">03</span>
                </div>
              </div>
            </div>
            <figcaption className="home-book-credit mt-3 text-foreground">
              Sample cover designs and an open spread, with photographs by lineknipst, Joshua Kettle and ISKRA Photography.
            </figcaption>
          </figure>
        </div>
      </section>

      <DeliveryStrip />

      {/* Occasions */}
      <section data-section className={SECTION_RHYTHM}>
        <div className={PAGE_WIDTH}>
          <div className={SECTION_HEAD}>
            <div><p className="home-editorial-label">The collections</p>
              <h2 className="home-editorial-heading">Shop by occasion</h2></div>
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
                <div className="home-occasion-picture aspect-[4/5] overflow-hidden rounded-[4px] bg-muted">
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

      <div className="home-editorial-sample"><SampleBook /></div>

      {/* Steps: plain numbers over hairlines */}
      <section data-section aria-labelledby="home-process-title" className={SECTION_RHYTHM}>
        <div className={PAGE_WIDTH}>
          <p className="home-editorial-label">From screen to shelf</p>
          <h2 id="home-process-title" className="home-editorial-heading">How it works</h2>
          <ol role="list" className="home-process-grid mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title} data-step className="home-process-card">
                <span aria-hidden="true" className="home-process-number">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 font-display text-[23px] font-medium leading-[1.2]">{step.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>



      <section data-section className={`${SECTION_RHYTHM} bg-ink text-ink-foreground`}>
        <div className={PAGE_WIDTH}>
          <h2 className="home-editorial-heading">After you order</h2>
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
            <div><p className="home-editorial-label">Find your format</p>
              <h2 id="home-popular-title" className="home-editorial-heading">Popular books</h2></div>
            <Link to="/shop" className={SECTION_LINK}>
              Shop all books <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul aria-labelledby="home-popular-title" role="list" className="home-popular-grid mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-4 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible">
            {POPULAR_BOOKS.map((p) => <li key={p.slug} className="w-[72%] max-w-72 shrink-0 snap-start md:w-auto md:max-w-none"><ProductCard product={p} /></li>)}
          </ul>
        </div>
      </section>

      {/* Closing call */}
      <section data-section className={SECTION_RHYTHM}>
        <div className={PAGE_WIDTH}>
          <div className="home-editorial-end md:flex md:items-end md:justify-between md:gap-8">
            <div className="max-w-xl">
              <h2 className="home-editorial-heading">Ready to make your book?</h2>
              <p className="mt-3 text-muted-foreground">Pick a theme, add your photos and see every page before you order.</p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 md:mt-0">
              <Button asChild size="lg" className={BTN_INK}>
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
