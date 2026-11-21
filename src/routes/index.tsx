import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookHeart, Images, LayoutTemplate, PackageCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-photobook.jpg";
import coversStack from "@/assets/covers-stack.jpg";
import { OCCASIONS } from "@/lib/occasions";
import { DESIGN_TEMPLATES, getDesignTemplate } from "@/lib/book/design-templates";
import { COVERS, PRICES_SHOWN, priceLabel, startingPriceCents } from "@/lib/catalog";
import { StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import { Countdown, ProductCard } from "@/components/site/ShopBits";
import { SampleBook } from "@/components/site/SampleBook";
import { BEST_SELLERS, COUNTDOWN, SHOP_CATEGORIES } from "@/lib/shop";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Namibian Memory Books — Personalised photo books, printed in Namibia" },
      {
        name: "description",
        content:
          "Turn your photos into a beautifully printed photo book. Weddings, birthdays, babies, graduations, travel and family — designed online, delivered across Namibia.",
      },
      { property: "og:title", content: "Namibian Memory Books — Personalised photo books" },
      {
        property: "og:description",
        content: "Design your photo book online in minutes. Printed in Namibia, priced in N$.",
      },
    ],
  }),
  component: Home,
});

const SAMPLE_COVERS = [
  { templateId: "golden-vows", occasion: "wedding" },
  { templateId: "red-dunes", occasion: "travel" },
  { templateId: "little-steps", occasion: "baby" },
  { templateId: "confetti-pop", occasion: "birthday" },
];

function Home() {
  return (
    <>
      {/* Hero: dark banner with a seasonal countdown. The copy sits on the dark left side; the family stays clear on the right. */}
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <img src={hero} alt="A family in sun hats smiling beside an open Namibian photo book of dunes" width={1600} height={1200} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[78%_40%] opacity-60 md:opacity-90" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-ink/95 via-ink/80 to-ink/60 md:bg-gradient-to-r md:from-ink md:via-ink/90 md:to-transparent md:to-[62%]" />
        <div className="relative container-page py-12 md:py-24">
          <div className="max-w-xl animate-rise">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-primary">Made in Namibia · Designed by you</p>
            <h1 className="mt-4 font-sans text-5xl font-extrabold uppercase leading-[0.95] sm:text-7xl lg:text-8xl">
              Your story,
              <br />
              <span className="text-primary">bound.</span>
            </h1>
            <p className="mt-6 max-w-sm text-base text-ink-foreground/90">
              Upload your photos, choose a template and we'll print a keepsake you can hold — with delivery nationwide.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full px-7 uppercase tracking-wider">
                <Link to="/shop">Shop photo books</Link>
              </Button>
              <Button asChild size="lg" variant="outline-ink" className="rounded-full border-dashed px-7 uppercase tracking-wider">
                <Link to="/create" search={{ blank: true }}>Start a blank book</Link>
              </Button>
            </div>
            <div className="mt-8">
              <p className="mb-2 text-[10px] uppercase tracking-[0.2em] opacity-70">Countdown to {COUNTDOWN.label}</p>
              <Countdown to={COUNTDOWN.date} />
            </div>
          </div>
        </div>
      </section>

      <SampleBook />

      {/* Category tiles */}
      <section className="container-page grid grid-cols-2 gap-3 py-6 sm:gap-4 md:grid-cols-4">
        {SHOP_CATEGORIES.map((c) => {
          const inner = (
            <>
              <img src={c.image} alt={c.alt} loading="lazy" style={c.position ? { objectPosition: c.position } : undefined} className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                <h2 className="font-sans text-lg font-bold uppercase tracking-wide text-ink-foreground sm:text-xl">{c.name}</h2>
                {c.soon && <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase text-ink">Soon</span>}
              </div>
            </>
          );
          return c.to ? (
            <Link key={c.id} to={c.to as "/shop"} className="group relative overflow-hidden rounded-md bg-muted">{inner}</Link>
          ) : (
            <div key={c.id} className="group relative overflow-hidden rounded-md bg-muted" aria-label={`${c.name}, coming soon`}>{inner}</div>
          );
        })}
      </section>

      {/* Delivery dates strip */}
      <section className="container-page">
        <div className="flex flex-col items-center justify-between gap-3 rounded-md bg-secondary px-6 py-5 text-center sm:flex-row sm:text-left">
          <p className="font-sans text-sm font-semibold uppercase tracking-wider">Order in time so your book arrives before the big day</p>
          <Button asChild variant="outline" className="rounded-full uppercase tracking-wider">
            <Link to="/delivery">View delivery dates</Link>
          </Button>
        </div>
      </section>

      {/* Best sellers */}
      <section className="container-page py-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-sans text-2xl font-bold uppercase tracking-wide md:text-3xl">Best sellers</h2>
          <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            Shop all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {BEST_SELLERS.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      {/* Occasions */}
      <section className="container-page py-16 md:py-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-primary-deep">Shop by occasion</p>
            <h2 className="mt-3 text-4xl md:text-5xl">A book for every chapter</h2>
          </div>
          <Link to="/occasions" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            All occasions <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {OCCASIONS.map((o, i) => {
            // An odd last tile (Memorial books, a flat studio shot) spans the whole row as a wide banner so the grid stays balanced.
            const wide = OCCASIONS.length % 2 === 1 && i === OCCASIONS.length - 1;
            return (
            <Link
              key={o.id}
              to="/occasions/$slug"
              params={{ slug: o.id }}
              className={`group relative overflow-hidden rounded-lg bg-muted${wide ? " col-span-2 lg:col-span-3" : ""}`}
            >
              <img
                src={o.image}
                alt={`${o.name} photo book`}
                width={1024}
                height={1280}
                loading={i < 2 ? "eager" : "lazy"}
                className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${wide ? "aspect-[16/9] object-[50%_32%] sm:aspect-[21/8]" : "aspect-[4/5]"}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                <h3 className="text-2xl text-ink-foreground sm:text-3xl">{o.name}</h3>
                <p className="mt-1 hidden text-sm text-ink-foreground/80 sm:block">{o.tagline}</p>
              </div>
            </Link>
            );
          })}
        </div>
      </section>

      {/* Templates */}
      <section className="bg-secondary/60">
        <div className="container-page py-16 md:py-24">
          <div className="max-w-xl">
            <p className="eyebrow text-primary-deep">Sample books</p>
            <h2 className="mt-3 text-4xl md:text-5xl">Start from a beautiful template</h2>
            <p className="mt-4 text-muted-foreground">
              {DESIGN_TEMPLATES.length} cover designs for your favourite memories.
            </p>
          </div>
          <div className="no-scrollbar -mx-5 mt-10 flex snap-x gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {SAMPLE_COVERS.map((s) => {
              const t = getDesignTemplate(s.templateId);
              if (!t) return null;
              return (
                <Link
                  key={s.templateId}
                  to="/occasions/$slug"
                  params={{ slug: s.occasion }}
                  className="group w-[62vw] shrink-0 snap-start sm:w-[40vw] md:w-auto"
                >
                  <div className="transition-transform duration-500 group-hover:-translate-y-1">
                    <StudioTemplatePreview template={t} />
                  </div>
                  <p className="mt-4 font-display text-xl">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-page py-16 md:py-24">
        <div className="text-center">
          <p className="eyebrow text-primary-deep">Simple from the first page</p>
          <h2 className="mt-3 text-4xl md:text-5xl">How it works</h2>
        </div>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: LayoutTemplate, title: "Choose your cover", text: "Pick an occasion and a cover design for your memories." },
            { icon: Images, title: "Add your photos", text: "Upload straight from your phone or computer. Tap to place, drag to adjust." },
            { icon: BookHeart, title: "Make it yours", text: "Add captions, switch layouts, reorder pages and preview every spread." },
            { icon: Truck, title: "We print & deliver", text: "Pay by EFT. We print locally and courier it anywhere in Namibia." },
          ].map((step, i) => (
            <li key={step.title} className="relative rounded-lg border border-border bg-card p-6 shadow-soft">
              <span aria-hidden="true" className="font-display text-5xl text-primary-deep/70">0{i + 1}</span>
              <step.icon className="mt-2 h-6 w-6 text-primary" />
              <h3 className="mt-3 text-2xl">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Covers */}
      <section className="bg-ink-grad text-ink-foreground">
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <img
            src={coversStack}
            alt="Linen, hardcover and softcover photo books stacked"
            width={1280}
            height={1024}
            loading="lazy"
            className="aspect-[5/4] w-full rounded-lg object-cover"
          />
          <div>
            <p className="eyebrow text-gold">Finishes</p>
            <h2 className="mt-3 text-4xl md:text-5xl">Covers made to be handled</h2>
            <ul className="mt-8 space-y-5">
              {COVERS.map((c) => (
                <li key={c.id} className="flex gap-4 border-b border-ink-foreground/10 pb-5">
                  <PackageCheck className="mt-1 h-5 w-5 shrink-0 text-gold" />
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-2xl">{c.name}</h3>
                      <span className="text-sm text-ink-muted">
                        {!PRICES_SHOWN ? "" : c.surchargeCents === 0 ? "Included" : `+ ${priceLabel(c.surchargeCents)}`}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">{c.description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="hero" size="lg">
                <Link to="/occasions">Choose a cover</Link>
              </Button>
              <Button asChild variant="outline-ink" size="lg">
                <Link to="/pricing">See all prices</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
