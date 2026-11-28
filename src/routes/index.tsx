import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO_IMAGE } from "@/lib/site-images";
import { OCCASIONS } from "@/lib/occasions";
import { ProductCard } from "@/components/site/ShopBits";
import { SampleBook } from "@/components/site/SampleBook";
import { DeliveryStrip } from "@/components/site/DeliveryStrip";
import { PAGE_WIDTH, SECTION_RHYTHM } from "@/components/site/layout";
import { POPULAR_BOOKS } from "@/lib/shop";

export const Route = createFileRoute("/")({
  head: () => ({
    // Fetch the right hero width before the page's scripts run; same widths and sizes as the <img> below.
    links: [{ rel: "preload", as: "image", imageSrcSet: HERO_IMAGE.srcSet, imageSizes: "100vw", fetchPriority: "high" }],
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Namibian Memory Books | Personalised photo books, printed in Namibia" },
      {
        name: "description",
        content:
          "Turn your photos into a printed photo book. Weddings, birthdays, babies, graduations, travel and family, designed online, delivered across Namibia.",
      },
      { property: "og:title", content: "Namibian Memory Books | Personalised photo books" },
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
      {/* Hero: one photograph, text bottom-left; from tablet up the photo sits right and fades into the ink on the left so the headline never covers the family, one terracotta button. */}
      <section data-hero className="relative isolate h-[80dvh] min-h-[460px] max-h-[640px] overflow-hidden bg-ink text-ink-foreground">
        <img
          src={HERO_IMAGE.src}
          srcSet={HERO_IMAGE.srcSet}
          sizes="100vw"
          alt="A family sitting on the tailgate of a bakkie, looking through a photo book in front of red dunes"
          width={HERO_IMAGE.width}
          height={HERO_IMAGE.height}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[32%_50%] max-md:bottom-auto max-md:h-[62%] md:left-auto md:right-0 md:w-[74%] md:object-[40%_55%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 md:hidden" style={{ backgroundImage: "linear-gradient(to top, rgb(24,17,12) 0%, rgb(24,17,12) 38%, rgba(24,17,12,0) 66%)" }} />
        <div aria-hidden="true" className="absolute inset-0 -z-10 max-md:hidden" style={{ backgroundImage: "linear-gradient(90deg, rgb(24,17,12) 0%, rgb(24,17,12) 25%, rgba(24,17,12,0.9) 31%, rgba(24,17,12,0.6) 38%, rgba(24,17,12,0.3) 46%, rgba(24,17,12,0.1) 54%, rgba(24,17,12,0) 62%)" }} />
        <div className={`${PAGE_WIDTH} flex h-full items-end pb-12 md:pb-16`}>
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase leading-[1.4] tracking-[0.14em] text-ink-foreground/75">Printed in Namibia</p>
            <h1 className="mt-3 font-display text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.01em]">
              Your photos, in a <span className="whitespace-nowrap"><span className="text-accent-on-ink">printed book</span>.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-[1.6] text-ink-foreground">
              Upload your photos, choose a template and we print your book.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Button asChild size="lg">
                <Link to="/shop">Shop photo books</Link>
              </Button>
              <a href="#sample-book" className="inline-flex h-11 items-center gap-1 text-base text-ink-foreground underline-offset-4 hover:underline">
                Flip through a sample <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Delivery dates: renders only while the business has an upcoming last-order date in business.ts. */}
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
                <div className="aspect-[4/5] overflow-hidden rounded-[4px] bg-paper">
                  <img
                    src={o.image.src}
                    srcSet={o.image.srcSet}
                    sizes="(min-width: 1264px) 282px, (min-width: 768px) 23vw, 45vw"
                    alt={`${o.name} photo book`}
                    width={o.image.width}
                    height={o.image.height}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: o.image.position }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p data-occasion-name className="mt-3 font-display text-[22px] font-medium leading-[1.25] underline-offset-4 group-hover:underline group-focus-visible:underline">{o.name}</p>
              </Link>
            ))}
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
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {POPULAR_BOOKS.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </div>
      </section>

      <SampleBook />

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
