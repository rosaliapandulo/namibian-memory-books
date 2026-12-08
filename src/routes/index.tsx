import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HomeLinenSample } from "@/components/site/HomeLinenSample";
import { BookCoverArtwork } from "@/components/site/BookCoverArtwork";
import { LINEN_COVER_ILLUSTRATION } from "@/components/site/LinenProductPreview";
import { DeliveryStrip } from "@/components/site/DeliveryStrip";
import { BTN_INK, PAGE_WIDTH, SECTION_RHYTHM } from "@/components/site/layout";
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

const STEPS = [
  { title: "Choose your cover", text: "Pick an occasion and a cover design for your memories." },
  { title: "Add your photos", text: "Upload straight from your phone or computer. Tap to place, drag to adjust." },
  { title: "Make it yours", text: "Add captions, switch layouts, reorder pages and preview every spread." },
  { title: "We print and deliver", text: "Pay by EFT. We print locally and courier it anywhere in Namibia." },
];

const FEATURED_FORMATS = [
  { slug: "linen-photo-book", title: "Linen Hardcover", description: "A cloth-covered book for stories worth keeping.", photo: LINEN_COVER_ILLUSTRATION, tone: "linen" },
  { slug: "photo-hardcover-book", title: "Photo Hardcover", description: "Put your favourite photo right on the cover.", photo: "/samples/thumb/walvis-bay-coast.webp", tone: "ink" },
  { slug: "softcover-photo-book", title: "Softcover", description: "A lighter book for little trips and everyday moments.", photo: "/samples/thumb/red-dune-crest-sunrise.webp", tone: "rose" },
] as const;

const FEATURED_OCCASIONS = [
  { slug: "wedding", title: "Weddings", photo: "wedding-field" },
  { slug: "baby", title: "Baby’s first year", photo: "baby-feet-held" },
  { slug: "travel", title: "Travel", photo: "walvis-bay-coast" },
] as const;

function Home() {
  return (
    <>
      <section data-hero aria-labelledby="home-title" className="border-b border-border bg-card">
        <div className={`${PAGE_WIDTH} home-landing-hero`}>
          <div className="min-w-0">
            <p className="home-editorial-label">The linen collection</p>
            <h1 id="home-title" className="home-editorial-title mt-4 max-w-xl font-display font-medium">Make a book worth keeping.</h1>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">Your photos, made into a book you'll reach for again.</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Button asChild size="lg" className={BTN_INK}><Link to="/product/$slug" params={{ slug: "linen-photo-book" }} search={{ sample: true }} hash="linen-sample">Open the sample <ArrowRight aria-hidden="true" className="size-4" /></Link></Button>
              <a href="#home-formats" className="home-section-link hidden min-h-11 items-center text-sm font-medium underline underline-offset-4 sm:inline-flex">Browse books</a>
            </div>
          </div>
          <figure className="w-full min-w-0 overflow-hidden rounded-xl bg-[#eadaca]">
            <img src={LINEN_COVER_ILLUSTRATION} width={1000} height={750} alt="Illustrated linen-style hardcover with cloth texture and a framed dune photograph" decoding="async" fetchPriority="high" className="block h-auto w-full" />
          </figure>
        </div>
      </section>
      <DeliveryStrip />

      <div className="home-editorial-sample"><HomeLinenSample /></div>

      <section id="home-formats" data-section className={`${SECTION_RHYTHM} scroll-mt-24`} aria-labelledby="home-find">
        <div className={PAGE_WIDTH}>
          <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
            <div>
              <p className="home-editorial-label">Book formats</p>
              <h2 id="home-find" className="home-editorial-heading">Find a book for your story</h2>
            </div>
            <Link to="/shop" hash="book-formats" className="home-section-link inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Compare all formats <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
          <ul role="list" className="home-format-shelf mt-5">
            {FEATURED_FORMATS.map((format) => (
              <li key={format.slug} className="min-w-0">
                <Link to="/product/$slug" params={{ slug: format.slug }} className="home-section-link group block">
                  <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-[#eadaca]">
                    {format.tone === "linen"
                      ? <img src={format.photo} width={1000} height={750} loading="lazy" decoding="async" alt="" className="size-full object-contain" />
                      : <BookCoverArtwork title={format.tone === "ink" ? "On the Coast" : "Days Away"} tone={format.tone} photo={format.photo} className="w-[52%]" />}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">Illustrated cover</p>
                  <h3 className="mt-1 font-display text-2xl group-hover:underline group-focus-visible:underline">{format.title}</h3>
                </Link>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{format.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="home-occasions" data-section aria-labelledby="home-occasions-title" className={`${SECTION_RHYTHM} border-y border-border bg-card`}>
        <div className={PAGE_WIDTH}>
          <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
            <h2 id="home-occasions-title" className="home-editorial-heading">Browse by occasion</h2>
            <Link to="/occasions" className="home-section-link inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">See all occasions <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
          <ul role="list" className="mt-5 grid gap-5 sm:grid-cols-3">
            {FEATURED_OCCASIONS.map((occasion) => (
              <li key={occasion.slug} className="min-w-0">
                <Link to="/occasions/$slug" params={{ slug: occasion.slug }} data-occasion-tile className="home-section-link group block">
                  <span className="home-occasion-picture block overflow-hidden rounded-xl">
                    <img src={`/samples/thumb/${occasion.photo}.webp`} width={640} height={426} loading="lazy" decoding="async" alt="" className="aspect-[3/2] w-full object-cover sm:aspect-[2/1]" />
                  </span>
                  <span data-occasion-name className="mt-2 block text-sm font-medium group-hover:underline group-focus-visible:underline">{occasion.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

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
