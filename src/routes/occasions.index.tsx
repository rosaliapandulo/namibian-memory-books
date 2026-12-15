import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { OCCASIONS } from "@/lib/occasions";
import { OccasionCover } from "@/components/site/OccasionCover";
import { PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";
import "./occasions.css";

export const Route = createFileRoute("/occasions/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Photo books for every occasion | Goodness Bindery" },
      {
        name: "description",
        content:
          "Wedding albums, birthday books, baby journals, graduation keepsakes, travel and family photo books, printed in Namibia.",
      },
      { property: "og:title", content: "Photo books for every occasion | Goodness Bindery" },
      {
        property: "og:description",
        content:
          "Find the right template for your wedding, baby, birthday, graduation, trip or family.",
      },
    ],
  }),
  component: OccasionsPage,
});

function OccasionsPage() {
  return (
    <div data-apple-surface="" className={`${PAGE_WIDTH} ${PAGE_PAD} occasions-page`}>
      <p className="occasions-eyebrow">Occasions</p>
      <h1 className="occasions-title mt-3 text-5xl md:text-6xl">Choose an occasion</h1>
      <p className="occasions-lead mt-4 max-w-xl">
        Every occasion comes with cover designs. You can switch later.
      </p>
      <div className="occasions-grid mt-12">
        {OCCASIONS.map((o) => (
          <Link
            key={o.id}
            to="/occasions/$slug"
            params={{ slug: o.id }}
            className="occasions-card group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <div className="occasions-card-media aspect-[3/2]">
              <OccasionCover id={o.id} className="size-full" />
            </div>
            <div className="occasions-card-body">
              <h2 className="occasions-card-title text-2xl md:text-3xl">{o.name}</h2>
              <p className="occasions-card-desc">{o.description}</p>
              <span className="occasions-card-cta group-hover:underline underline-offset-4">
                Browse cover designs <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
