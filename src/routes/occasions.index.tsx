import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { OCCASIONS } from "@/lib/occasions";
import { CARD, PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";

export const Route = createFileRoute("/occasions/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Photo books for every occasion | Namibian Memory Books" },
      {
        name: "description",
        content:
          "Wedding albums, birthday books, baby journals, graduation keepsakes, travel and family photo books, printed in Namibia.",
      },
      { property: "og:title", content: "Photo books for every occasion | Namibian Memory Books" },
      { property: "og:description", content: "Find the right template for your wedding, baby, birthday, graduation, trip or family." },
    ],
  }),
  component: OccasionsPage,
});

function OccasionsPage() {
  return (
    <div className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
      <p className="eyebrow text-xs! text-primary-deep">Occasions</p>
      <h1 className="mt-3 text-5xl md:text-6xl">Choose an occasion</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        Every occasion comes with cover designs. You can switch later.
      </p>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {OCCASIONS.map((o) => (
          <Link
            key={o.id}
            to="/occasions/$slug"
            params={{ slug: o.id }}
            className={`${CARD} group overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`}
          >
            <img
              src={o.image.src}
              srcSet={o.image.srcSet}
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
              alt={`${o.name} photo book`}
              width={o.image.width}
              height={o.image.height}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="p-6">
              <h2 className="text-2xl md:text-3xl">{o.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{o.description}</p>
              <span className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm text-primary-deep underline-offset-4 group-hover:underline">
                Browse cover designs <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
