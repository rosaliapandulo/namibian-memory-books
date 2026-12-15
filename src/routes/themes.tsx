import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  STYLES,
  TemplateLibrarySection,
  type StyleFilter,
} from "@/components/site/TemplateLibrarySection";

export const Route = createFileRoute("/themes")({
  validateSearch: (
    s: Record<string, unknown>,
  ): { occasion?: string; style?: StyleFilter; size?: string; finish?: string } => ({
    ...(typeof s["occasion"] === "string" ? { occasion: s["occasion"] } : {}),
    ...(typeof s["style"] === "string" && Object.hasOwn(STYLES, s["style"])
      ? { style: s["style"] as StyleFilter }
      : {}),
    ...(typeof s["size"] === "string" ? { size: s["size"] } : {}),
    ...(typeof s["finish"] === "string" ? { finish: s["finish"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Choose a theme | Goodness Bindery" },
      {
        name: "description",
        content: "Pick a theme for your photo book, or start from a blank book.",
      },
    ],
  }),
  component: ThemePicker,
});

function ThemePicker() {
  const search = Route.useSearch();
  const navigate = useNavigate();

  const selectOccasion = (id: string) => {
    const { occasion: _occasion, ...rest } = search;
    void navigate({
      to: "/themes",
      replace: true,
      search: id === "all" ? rest : { ...rest, occasion: id },
    });
  };

  const selectStyle = (id: string) => {
    const { style: _style, ...rest } = search;
    void navigate({
      to: "/themes",
      replace: true,
      search: Object.hasOwn(STYLES, id) ? { ...rest, style: id as StyleFilter } : rest,
    });
  };

  return (
    <TemplateLibrarySection
      variant="page"
      className="template-library-themes"
      {...(search.occasion !== undefined ? { occasion: search.occasion } : {})}
      {...(search.style !== undefined ? { style: search.style } : {})}
      {...(search.size !== undefined ? { size: search.size } : {})}
      {...(search.finish !== undefined ? { finish: search.finish } : {})}
      onOccasionChange={selectOccasion}
      onStyleChange={selectStyle}
    />
  );
}
