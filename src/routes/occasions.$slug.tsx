import { useEffect, useRef } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { getOccasion } from "@/lib/occasions";
import { DesignGallery } from "@/components/book/DesignGallery";
import { OccasionCover } from "@/components/site/OccasionCover";
import { templateLinkId } from "@/lib/book/design-templates";
import { PAGE_WIDTH } from "@/components/site/layout";

export const Route = createFileRoute("/occasions/$slug")({
  loader: ({ params }) => {
    const occasion = getOccasion(params.slug);
    if (!occasion) throw notFound();
    return { occasionId: occasion.id };
  },
  head: ({ loaderData }) => {
    const o = loaderData ? getOccasion(loaderData.occasionId) : undefined;
    if (!o) return { meta: [
      { title: "Occasion not found | Goodness Bindery" },
      { name: "description", content: "This photo-book occasion is unavailable." },
      { property: "og:title", content: "Occasion not found | Goodness Bindery" },
      { property: "og:description", content: "This photo-book occasion is unavailable." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ] };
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
    const demote = () => box.querySelectorAll("h1").forEach((h) => { h.setAttribute("role", "heading"); h.setAttribute("aria-level", "2"); });
    demote();
    const watch = new MutationObserver(demote);
    watch.observe(box, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [occasionId]);

  if (!o) return null;

  return (
    <>
      <section className={`${PAGE_WIDTH} grid items-center gap-8 pt-8 md:grid-cols-2 md:gap-14 md:pt-12`}>
        <div>
          <Link to="/occasions" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">All occasions</Link>
          <p className="mt-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">{o.tagline}</p>
          <h1 className="mt-3 text-5xl md:text-6xl">{o.name}</h1>
          <p className="mt-4 max-w-lg text-muted-foreground">{o.description}</p>
        </div>
        <div className="grid aspect-[6/4] place-items-center rounded-[4px] bg-muted">
          <OccasionCover id={o.id} className="w-[48%]" />
        </div>
      </section>

      <div ref={gallery}>
        <DesignGallery key={o.id} initialThemeId={o.id} fixedOccasion
          onBack={() => void navigate({ to: "/occasions" })}
          onUse={(template) => void navigate({ to: "/create", search: { occasion: o.id, template: templateLinkId(template) } })} />
      </div>
    </>
  );
}
