import { coverArtChoices, coveredTemplate, withCoverArt, type DesignTemplate } from "@/lib/book/design-templates";
import { Button } from "@/components/ui/button";

export function displayedCover(base: DesignTemplate, choice: string | undefined, painted = true) {
  if (choice === "photo") return base;
  return (choice && withCoverArt(base, choice)) || (painted ? coveredTemplate(base) : base);
}

export function CoverArtPicker({ base, selected, onChange }: {
  base: DesignTemplate; selected: DesignTemplate; onChange: (id: string) => void;
}) {
  const options = [{ id: "photo", label: base.cover.style === "minimal" ? "Original" : "Photo" }, ...coverArtChoices(base)];
  return <div role="group" aria-label={`${base.name} cover art`} className="mt-2 flex flex-wrap items-center gap-1.5">
    <span className="mr-1 text-xs text-muted-foreground">Cover art</span>
    {options.map(({ id, label }) => {
      const active = (selected.activeArt ?? "photo") === id;
      return <Button type="button" size="sm" key={id} variant={active ? "ink" : "outline"} aria-pressed={active} onClick={() => onChange(id)}>{label}</Button>;
    })}
  </div>;
}
