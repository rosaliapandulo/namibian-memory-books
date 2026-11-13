import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { getOccasion } from "@/lib/occasions";
import { DesignGallery } from "@/components/book/DesignGallery";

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
  const navigate = useNavigate();
  const o = getOccasion(occasionId);
  if (!o) return null;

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
        </div>
      </section>

      <DesignGallery key={o.id} initialThemeId={o.id} fixedOccasion
        onBack={() => void navigate({ to: "/occasions" })}
        onUse={(template) => void navigate({ to: "/create", search: { occasion: o.id, template: template.id } })} />
    </>
  );
}
