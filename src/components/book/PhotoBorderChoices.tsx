import { cn } from "@/lib/utils";
import { PHOTO_BORDER_GROUPS, photoBordersIn, type PhotoBorderId } from "@/lib/book/photo-borders";

/** Small sample of each frame; the same style classes the pages use, so the picker matches the book. */
function Sample({ id }: { id: PhotoBorderId }) {
  return <span className="block size-12 outline outline-1 outline-border">
    <span className={cn("block size-full bg-muted-foreground/40", id !== "none" && `studio-item-border-${id}`)} />
  </span>;
}

/** Frame picker for a whole page: the four presets first, plain borders next, older shapes folded under "More shapes". */
export function PhotoBorderChoices({ value, onPick }: { value: PhotoBorderId | undefined; onPick: (id: PhotoBorderId) => void }) {
  const current = value ?? "none";
  const tile = (b: ReturnType<typeof photoBordersIn>[number]) => <button key={b.id} type="button" aria-pressed={current === b.id} title={b.description} onClick={() => onPick(b.id)} className={cn("flex flex-col items-center gap-2 rounded-sm border bg-card p-3 text-xs", current === b.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}>
    <Sample id={b.id} />{b.name}</button>;
  return <div className="space-y-4">
    {PHOTO_BORDER_GROUPS.map((g) => {
      const items = photoBordersIn(g.id);
      const grid = <div className="grid grid-cols-2 gap-2">{items.map(tile)}</div>;
      if (g.id !== "more") return <div key={g.id} className="space-y-2">{g.id === "classic" && <p className="text-xs text-muted-foreground">{g.label}</p>}{grid}{g.id === "preset" && <details><summary className="min-h-11 cursor-pointer py-2 text-sm">What each preset does</summary><ul className="space-y-1 text-xs text-muted-foreground">{items.map((b) => <li key={b.id}><span className="font-medium text-foreground">{b.name}.</span> {b.description}</li>)}</ul></details>}</div>;
      return <details key={g.id} data-frame-group="more" open={items.some((b) => b.id === current)} className="space-y-2"><summary className="min-h-11 cursor-pointer py-2 text-sm text-muted-foreground">{g.label}</summary><div className="mt-2">{grid}</div></details>;
    })}
  </div>;
}

/** Options for a dropdown: presets first, then plain borders, then older shapes. Every stored id stays selectable. */
export function PhotoBorderSelectOptions() {
  return <>{PHOTO_BORDER_GROUPS.map((g) => <optgroup key={g.id} label={g.label}>{photoBordersIn(g.id).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</optgroup>)}</>;
}
