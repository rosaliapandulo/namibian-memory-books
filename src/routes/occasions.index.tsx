import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { OCCASIONS } from "@/lib/occasions";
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
    <>
      <section className="border-b border-border">
        <div className={`${PAGE_WIDTH} ${PAGE_PAD} md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:items-end md:gap-16`}>
          <div>
            <p className="eyebrow text-xs! text-primary-deep">Occasions</p>
            <h1 className="mt-4 text-balance text-[clamp(3rem,8vw,5.5rem)] font-medium leading-[1.02] tracking-[-0.015em]">Choose an occasion</h1>
          </div>
          <p className="mt-5 max-w-sm text-[17px] leading-[1.65] text-muted-foreground md:mt-0">
            Every occasion comes with cover designs. You can switch later.
          </p>
        </div>
      </section>
      <section className={`${PAGE_WIDTH} py-8 md:py-12`} aria-label="Occasions">
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 md:gap-y-14 lg:grid-cols-3">
          {OCCASIONS.map((o) => (
            <li key={o.id}>
              <Link
                to="/occasions/$slug"
                params={{ slug: o.id }}
                className="group block rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-[4px] bg-paper">
                  <img
                    src={o.image.src}
                    srcSet={o.image.srcSet}
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
                    alt={`${o.name} photo book`}
                    width={o.image.width}
                    height={o.image.height}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: o.image.position }}
                    className="h-full w-full object-cover"
                  />
                </div>
                <h2 className="mt-4 text-[1.75rem] leading-[1.2] md:text-[2rem]">{o.name}</h2>
                <p className="mt-2 max-w-sm text-[15px] leading-[1.6] text-muted-foreground">{o.description}</p>
                <span className="mt-3 inline-flex min-h-11 items-center gap-1 text-[15px] underline underline-offset-4 group-hover:decoration-2">
                  Browse cover designs <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
