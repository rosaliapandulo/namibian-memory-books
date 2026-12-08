import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SampleBook } from "@/components/site/SampleBook";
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

function Home() {
  return (
    <>
      <section data-hero className="border-b border-border bg-card py-7 md:py-12">
        <div className={`${PAGE_WIDTH} grid items-center gap-x-10 gap-y-5 md:grid-cols-[.8fr_1.2fr]`}>
          <div>
            <p className="home-editorial-label">The linen collection</p>
            <h1 className="home-editorial-title mt-4 max-w-xl font-display font-medium">Make a book worth keeping.</h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">Your photos, made into a book you’ll reach for again.</p>
          </div>
          <figure className="row-start-2 w-full overflow-hidden rounded-xl bg-[#eadaca] md:col-start-2 md:row-span-2 md:row-start-1">
            <img src="/samples/linen-hardcover-concept.webp" width={1000} height={750} alt="Illustrated linen-style hardcover with cloth texture and a framed dune photograph" decoding="async" fetchPriority="high" className="h-auto w-full" />
          </figure>
          <div className="flex flex-wrap items-center gap-3 md:self-start">
            <Button asChild size="lg" className={BTN_INK}><Link to="/product/$slug" params={{ slug: "linen-photo-book" }} search={{ sample: true }} hash="linen-sample">Open the sample <ArrowRight aria-hidden="true" className="size-4" /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/shop">Shop photo books</Link></Button>
            <p className="basis-full text-sm text-muted-foreground">See the cover and open pages before you begin.</p>
          </div>
        </div>
      </section>
      <DeliveryStrip />
      <section className={SECTION_RHYTHM} aria-labelledby="home-find">
        <div className={PAGE_WIDTH}>
          <h2 id="home-find" className="home-editorial-heading">Find a book for your story</h2>
          <p className="mt-3 text-muted-foreground">Compare covers or start with the moment you want to remember.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild variant="outline" size="lg"><Link to="/shop" hash="book-formats">Browse book formats</Link></Button>
            <Button asChild variant="outline" size="lg"><Link to="/shop" hash="shop-occasions">Browse by occasion</Link></Button>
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
