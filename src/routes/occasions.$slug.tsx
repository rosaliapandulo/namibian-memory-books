import { useEffect, useRef } from "react";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { getOccasion } from "@/lib/occasions";
import { DesignGallery } from "@/components/book/DesignGallery";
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
      { title: "Occasion not found | Namibian Memory Books" },
      { name: "description", content: "This photo-book occasion is unavailable." },
      { property: "og:title", content: "Occasion not found | Namibian Memory Books" },
      { property: "og:description", content: "This photo-book occasion is unavailable." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ] };
    return {
      meta: [
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { title: `${o.name} photo books | Namibian Memory Books` },
        { name: "description", content: o.description },
        { property: "og:title", content: `${o.name} photo books | Namibian Memory Books` },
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
      <section className={`${PAGE_WIDTH} pt-8 md:pt-12`}>
        <img
          src={o.image.src}
          srcSet={o.image.srcSet}
          sizes="(min-width: 1264px) 1200px, 100vw"
          alt={`${o.name} photo book`}
          width={o.image.width}
          height={o.image.height}
          className="h-[40vh] min-h-64 w-full rounded-[4px] object-cover object-[50%_28%] md:h-[48vh]"
        />
        <div className="mt-8 max-w-2xl md:mt-10">
          <p className="eyebrow text-xs! text-primary-deep">{o.tagline}</p>
          <h1 className="mt-3 text-5xl md:text-6xl">{o.name}</h1>
          <p className="mt-4 text-muted-foreground">{o.description}</p>
        </div>
      </section>

      <div ref={gallery}>
        <DesignGallery key={o.id} initialThemeId={o.id} fixedOccasion
          onBack={() => void navigate({ to: "/occasions" })}
          onUse={(template) => void navigate({ to: "/create", search: { occasion: o.id, template: template.id } })} />
      </div>
    </>
  );
}
