import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { OCCASIONS } from "@/lib/occasions";
import { BookCoverArtwork, OCCASION_COVERS } from "@/components/site/BookCoverArtwork";
import { PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";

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
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {OCCASIONS.map((o) => (
          <Link
            key={o.id}
            to="/occasions/$slug"
            params={{ slug: o.id }}
            className="group block rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <div className="grid aspect-[4/5] place-items-center rounded-[4px] bg-muted">
              <BookCoverArtwork {...OCCASION_COVERS[o.id]} className="w-[58%]" />
            </div>
            <div className="pt-3">
              <h2 className="text-2xl md:text-3xl">{o.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{o.description}</p>
              <span className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm text-primary-deep underline-offset-4 group-hover:underline">
                Browse cover designs <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
