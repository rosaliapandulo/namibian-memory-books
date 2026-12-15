import { useEffect, useRef } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { getOccasion } from "@/lib/occasions";
import { DesignGallery } from "@/components/book/DesignGallery";
import { OccasionCover } from "@/components/site/OccasionCover";
import { templateLinkId } from "@/lib/book/design-templates";
import { PAGE_WIDTH } from "@/components/site/layout";
import "./occasions.css";

export const Route = createFileRoute("/occasions/$slug")({
  loader: ({ params }) => {
    const occasion = getOccasion(params.slug);
    if (!occasion) throw notFound();
    return { occasionId: occasion.id };
  },
  head: ({ loaderData }) => {
    const o = loaderData ? getOccasion(loaderData.occasionId) : undefined;
    if (!o)
      return {
        meta: [
          { title: "Occasion not found | Goodness Bindery" },
          { name: "description", content: "This photo-book occasion is unavailable." },
          { property: "og:title", content: "Occasion not found | Goodness Bindery" },
          { property: "og:description", content: "This photo-book occasion is unavailable." },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
          { name: "robots", content: "noindex" },
        ],
      };
    return {
      meta: [
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { title: `${o.name} photo books | Goodness Bindery` },
        { name: "description", content: o.description },
        { property: "og:title", content: `${o.name} photo books | Goodness Bindery` },
        { property: "og:description", content: o.tagline },
      ],
    };
  },
  component: OccasionPage,
});

function OccasionPage() {
  const { occasionId } = Route.useLoaderData();
  const navigate = useNavigate();
  const gallery = useRef<HTMLDivElement>(null);
  const o = getOccasion(occasionId);

  // The cover gallery brings its own H1. This page's H1 is the occasion name, so the gallery's headings read as H2 to
  // keep one H1 per page without changing the shared gallery.
  useEffect(() => {
    const box = gallery.current;
    if (!box) return;
    const demote = () =>
      box.querySelectorAll("h1").forEach((h) => {
        h.setAttribute("role", "heading");
        h.setAttribute("aria-level", "2");
      });
    demote();
    const watch = new MutationObserver(demote);
    watch.observe(box, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [occasionId]);

  if (!o) return null;

  return (
    <>
      <section
        data-apple-surface=""
        className={`${PAGE_WIDTH} occasions-detail-hero grid items-center gap-8 pt-8 md:grid-cols-2 md:gap-14 md:pt-12`}
      >
        <div>
          <Link
            to="/occasions"
            className="occasions-back-link gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
            All occasions
          </Link>
          <p className="occasions-eyebrow mt-5">{o.tagline}</p>
          <h1 className="occasions-title mt-3 text-5xl md:text-6xl">{o.name}</h1>
          <p className="occasions-lead mt-4 max-w-lg">{o.description}</p>
        </div>
        <div className="occasions-detail-frame">
          <div className="occasions-detail-media aspect-[3/2]">
            <OccasionCover id={o.id} className="size-full" />
          </div>
        </div>
      </section>

      <div ref={gallery} data-apple-surface="" className="occasions-gallery-wrap">
        <DesignGallery
          key={o.id}
          initialThemeId={o.id}
          fixedOccasion
          onBack={() => void navigate({ to: "/occasions" })}
          onUse={(template) =>
            void navigate({
              to: "/create",
              search: { occasion: o.id, template: templateLinkId(template) },
            })
          }
        />
      </div>
    </>
  );
}
