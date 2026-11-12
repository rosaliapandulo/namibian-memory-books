import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookHeart, Images, LayoutTemplate, PackageCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-photobook.jpg";
import coversStack from "@/assets/covers-stack.jpg";
import { OCCASIONS, getOccasion } from "@/lib/occasions";
import { TEMPLATES } from "@/lib/book/templates";
import { COVERS, PRICES_CONFIRMED, priceLabel, startingPriceCents } from "@/lib/catalog";
import { TemplateCoverPreview } from "@/components/site/TemplateCoverPreview";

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

const SAMPLE_COVERS: { templateId: string; occasion: string; coverType: string }[] = [
  { templateId: "ivory-vows", occasion: "wedding", coverType: "linen" },
  { templateId: "road-trip", occasion: "travel", coverType: "hardcover" },
  { templateId: "little-dune", occasion: "baby", coverType: "linen" },
  { templateId: "confetti", occasion: "birthday", coverType: "hardcover" },
];

function Home() {
  return (
    <>
      {/* Hero */}
      <section className="bg-paper-grad">
        <div className="container-page grid items-center gap-10 py-10 md:grid-cols-[1.05fr_1fr] md:py-20">
          <div className="animate-rise order-2 md:order-1">
            <p className="eyebrow text-primary">Personalised photo books · Made in Namibia</p>
            <h1 className="mt-4 text-5xl leading-[1.02] text-foreground sm:text-6xl lg:text-7xl">
              Your story,
              <br />
              <em className="text-primary">beautifully</em> bound.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              Upload your photos, choose a template and we'll print a keepsake you can hold —
              delivered anywhere from Katima Mulilo to Lüderitz.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="hero" size="lg">
                <Link to="/create" search={{}}>
                  Start your book <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/occasions">Browse occasions</Link>
              </Button>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6 text-sm">
              <div>
                <dt className="text-muted-foreground">From</dt>
                <dd className="font-display text-2xl">{PRICES_CONFIRMED ? priceLabel(startingPriceCents()) : "Soon"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Pages</dt>
                <dd className="font-display text-2xl">20–100</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="font-display text-2xl">Nationwide</dd>
              </div>
            </dl>
          </div>
          <div className="order-1 md:order-2">
            <div className="relative">
              <img
                src={hero}
                alt="An open Namibian Memory Books photo book showing Namibian dunes and a family portrait"
                width={1600}
                height={1200}
                className="aspect-[4/3] w-full rounded-lg object-cover shadow-book"
              />
              <div className="absolute -bottom-5 left-4 hidden rounded-md bg-card px-4 py-3 shadow-soft sm:block">
                <p className="eyebrow text-muted-foreground">Printed locally</p>
                <p className="font-display text-lg">Windhoek print partner</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Occasions */}
      <section className="container-page py-16 md:py-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-primary">Shop by occasion</p>
            <h2 className="mt-3 text-4xl md:text-5xl">A book for every chapter</h2>
          </div>
          <Link to="/occasions" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            All occasions <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {OCCASIONS.map((o, i) => (
            <Link
              key={o.id}
              to="/occasions/$slug"
              params={{ slug: o.id }}
              className="group relative overflow-hidden rounded-lg bg-muted"
            >
              <img
                src={o.image}
                alt={`${o.name} photo book`}
                width={1024}
                height={1280}
                loading={i < 2 ? "eager" : "lazy"}
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                <h3 className="text-2xl text-ink-foreground sm:text-3xl">{o.name}</h3>
                <p className="mt-1 hidden text-sm text-ink-foreground/80 sm:block">{o.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Templates */}
      <section className="bg-secondary/60">
        <div className="container-page py-16 md:py-24">
          <div className="max-w-xl">
            <p className="eyebrow text-primary">Sample books</p>
            <h2 className="mt-3 text-4xl md:text-5xl">Start from a beautiful template</h2>
            <p className="mt-4 text-muted-foreground">
              {TEMPLATES.length} designer templates with ready-made layouts. Drop in your photos — or
              let us fill the pages for you in one tap.
            </p>
          </div>
          <div className="no-scrollbar -mx-5 mt-10 flex snap-x gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {SAMPLE_COVERS.map((s) => {
              const t = TEMPLATES.find((x) => x.id === s.templateId)!;
              return (
                <Link
                  key={s.templateId}
                  to="/create"
                  search={{ occasion: s.occasion, template: t.id, cover: s.coverType }}
                  className="group w-[62vw] shrink-0 snap-start sm:w-[40vw] md:w-auto"
                >
                  <div className="transition-transform duration-500 group-hover:-translate-y-1">
                    <TemplateCoverPreview
                      template={t}
                      image={getOccasion(s.occasion)!.image}
                      coverType={s.coverType}
                      className="rounded-r-md"
                    />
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
          <p className="eyebrow text-primary">Simple from the first page</p>
          <h2 className="mt-3 text-4xl md:text-5xl">How it works</h2>
        </div>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: LayoutTemplate, title: "Choose your book", text: "Pick an occasion, template, size, cover and number of pages." },
            { icon: Images, title: "Add your photos", text: "Upload straight from your phone or computer. Tap to place, drag to adjust." },
            { icon: BookHeart, title: "Make it yours", text: "Add captions, switch layouts, reorder pages and preview every spread." },
            { icon: Truck, title: "We print & deliver", text: "Pay by EFT. We print locally and courier it anywhere in Namibia." },
          ].map((step, i) => (
            <li key={step.title} className="relative rounded-lg border border-border bg-card p-6 shadow-soft">
              <span className="font-display text-5xl text-primary/25">0{i + 1}</span>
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
                        {!PRICES_CONFIRMED ? "" : c.surchargeCents === 0 ? "Included" : `+ ${priceLabel(c.surchargeCents)}`}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">{c.description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="hero" size="lg">
                <Link to="/create" search={{}}>Design yours</Link>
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
