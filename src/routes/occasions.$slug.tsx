import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOccasion } from "@/lib/occasions";
import { templatesForOccasion } from "@/lib/book/templates";
import { getSize, priceLabel, PRICES_CONFIRMED } from "@/lib/catalog";
import { TemplateCoverPreview } from "@/components/site/TemplateCoverPreview";

export const Route = createFileRoute("/occasions/$slug")({
  loader: ({ params }) => {
    const occasion = getOccasion(params.slug);
    if (!occasion) throw notFound();
    return { occasionId: occasion.id };
  },
  head: ({ loaderData }) => {
    const o = loaderData ? getOccasion(loaderData.occasionId) : undefined;
    if (!o) return { meta: [
      { title: "Occasion not found — Namibian Memory Books" },
      { name: "description", content: "This photo-book occasion is unavailable." },
      { property: "og:title", content: "Occasion not found — Namibian Memory Books" },
      { property: "og:description", content: "This photo-book occasion is unavailable." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ] };
    return {
      meta: [
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { title: `${o.name} photo books — Namibian Memory Books` },
        { name: "description", content: o.description },
        { property: "og:title", content: `${o.name} photo books — Namibian Memory Books` },
        { property: "og:description", content: o.tagline },
      ],
    };
  },
  component: OccasionPage,
});

function OccasionPage() {
  const { occasionId } = Route.useLoaderData();
  const o = getOccasion(occasionId)!;
  const templates = templatesForOccasion(o.id);
  const size = getSize(o.suggestedSize)!;

  return (
    <>
      <section className="relative">
        <img
          src={o.image}
          alt={`${o.name} photo book`}
          width={1024}
          height={1280}
          className="h-[52vh] min-h-80 w-full object-cover md:h-[60vh]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
        <div className="container-page absolute inset-x-0 bottom-0 pb-10">
          <p className="eyebrow text-gold">{o.tagline}</p>
          <h1 className="mt-3 text-5xl text-ink-foreground md:text-7xl">{o.name}</h1>
          <p className="mt-3 max-w-lg text-ink-foreground/85">{o.description}</p>
          <Button asChild variant="hero" size="lg" className="mt-6">
            <Link to="/create" search={{ occasion: o.id, size: o.suggestedSize }}>
              Start a {o.name.toLowerCase().replace(/s$/, "")} book <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <h2 className="text-4xl">Templates for {o.name.toLowerCase()}</h2>
        <p className="mt-2 text-muted-foreground">
          We recommend the {size.name} ({size.dimensions}) for this occasion — you can choose any size.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {templates.map((t) => (
            <Link
              key={t.id}
              to="/create"
              search={{ occasion: o.id, template: t.id, size: o.suggestedSize }}
              className="group"
            >
              <div className="transition-transform duration-500 group-hover:-translate-y-1">
                <TemplateCoverPreview template={t} image={o.image} className="rounded-r-md" />
              </div>
              <p className="mt-4 font-display text-xl">{t.name}</p>
              <p className="text-sm text-muted-foreground">{t.description}</p>
              {PRICES_CONFIRMED && <p className="mt-1 text-sm text-primary">From {priceLabel(size.basePriceCents)}</p>}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
