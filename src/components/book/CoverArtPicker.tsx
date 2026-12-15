import {
  coverEditionsFor,
  coveredTemplate,
  withCoverArt,
  withCoverEdition,
  type DesignTemplate,
} from "@/lib/book/design-templates";
import { Button } from "@/components/ui/button";

export function displayedCover(base: DesignTemplate, choice: string | undefined, painted = false) {
  if (!choice || choice === "photo") {
    return !choice && painted ? coveredTemplate(base) : base;
  }
  return withCoverEdition(base, choice) ?? withCoverArt(base, choice) ?? base;
}

export function CoverArtPicker({
  base,
  selected,
  onChange,
}: {
  base: DesignTemplate;
  selected: DesignTemplate;
  onChange: (id: string) => void;
}) {
  const options = [
    { id: "photo", label: base.cover.style === "minimal" ? "Original" : "Photo" },
    ...coverEditionsFor(base),
  ];
  const currentId = selected.coverEdition ?? selected.activeArt ?? "photo";
  return (
    <div
      role="group"
      aria-label={`${base.name} cover art`}
      data-apple-surface=""
      className="mt-3 flex flex-wrap items-center gap-2"
    >
      <span className="mr-1 text-xs font-medium tracking-[0.06em] text-muted-foreground">
        Cover art
      </span>
      {options.map(({ id, label }) => {
        const active = currentId === id;
        return (
          <Button
            type="button"
            size="sm"
            key={id}
            variant={active ? "ink" : "outline"}
            aria-pressed={active}
            onClick={() => onChange(id)}
            className="min-h-11 rounded-full px-3.5 text-xs font-medium transition-[transform,background-color,border-color,color] duration-100 ease-out active:scale-[0.97] motion-reduce:active:scale-100"
          >
            {label}
          </Button>
        );
      })}
    </div>
  );
}
