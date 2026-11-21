import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { STUDIO_COLOURS, type StudioDesign } from "@/lib/book/studio";
import { cn } from "@/lib/utils";

type Spine = NonNullable<StudioDesign["spine"]>;

/** What the spine says: the customer's own wording, or the book title when they have not typed any. */
export const spineLabel = (design: StudioDesign) => (design.spine?.text ?? "").trim() || design.front.title.trim();

/** Classes, colour variables and wording for drawing the spine, shared by the preview strip and the 3D book. */
export function spineAppearance(design: StudioDesign): { label: string; className: string; style: React.CSSProperties | undefined } {
  const colour = design.spine?.colour ?? "cover";
  const cover = design.front;
  const className = colour === "cover" ? `studio-colour-${cover.colour} studio-text-${cover.textColour}` : `studio-colour-${colour} studio-text-${colour === "ink" ? "light" : "dark"}`;
  const style = colour === "cover" && design.palette ? ({ "--tpl-cover": design.palette.cover, "--tpl-cover-text": design.palette.coverText } as React.CSSProperties) : undefined;
  return { label: spineLabel(design), className, style };
}

/**
 * Spine title and colour, with a preview strip. The real spine width depends on the print partner's page-count
 * specification, which is not known yet, so this is a preview of the wording and colour only.
 */
export function SpineEditor({ design, onChange }: { design: StudioDesign; onChange: (spine: Spine) => void }) {
  const spine: Spine = design.spine ?? {};
  const colour = spine.colour ?? "cover";
  const cover = design.front;
  const klass = colour === "cover"
    ? [`studio-colour-${cover.colour}`, `studio-text-${cover.textColour}`]
    : [`studio-colour-${colour}`, `studio-text-${colour === "ink" ? "light" : "dark"}`];
  const vars = colour === "cover" && design.palette ? ({ "--tpl-cover": design.palette.cover, "--tpl-cover-text": design.palette.coverText } as React.CSSProperties) : undefined;
  const label = spineLabel(design);
  return <div className="space-y-3 rounded-md border border-border p-3">
    <div className="flex items-start gap-3">
      <div aria-label="Spine preview" role="img" className={cn("studio-spine-preview grid h-36 w-10 shrink-0 place-items-center overflow-hidden rounded-sm border border-border", ...klass)} style={{ ...vars, background: "var(--cover-colour)", color: "var(--cover-text)" }}>
        <span className="max-h-32 truncate font-display text-xs" style={{ writingMode: "vertical-rl" }}>{label || "Spine title"}</span>
      </div>
      <div className="min-w-0 flex-1">
        <Label htmlFor="spine-text" className="text-xs text-muted-foreground">Spine title</Label>
        <Input id="spine-text" className="mt-2" maxLength={40} value={spine.text ?? ""} placeholder={design.front.title || "Book title"} onChange={(e) => onChange({ ...spine, text: e.target.value })} />
        <p className="mt-1 text-[11px] text-muted-foreground">Shown down the side of the book. Leave empty to use the cover title. The final spine width is confirmed with the print partner.</p>
      </div>
    </div>
    <div>
      <Label className="text-xs text-muted-foreground">Spine colour</Label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" aria-pressed={colour === "cover"} onClick={() => onChange({ ...spine, colour: "cover" })}>Match cover</Button>
        {STUDIO_COLOURS.map((c) => <Button key={c} variant="ghost" size="icon-sm" aria-label={`${c} spine colour`} title={c} aria-pressed={colour === c} className={cn("studio-swatch", `studio-colour-${c}`, colour === c && "ring-2 ring-primary ring-offset-2 ring-offset-card")} onClick={() => onChange({ ...spine, colour: c })} />)}
      </div>
    </div>
  </div>;
}
