import { RotateCcw, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { PhotoFrame } from "@/lib/book/types";
import { PHOTO_BORDERS } from "@/lib/book/photo-borders";
import { clampPhotoFrame, photoOutsideSafeArea, resizePhotoFrame } from "@/lib/book/studio";
import { usePageAspect } from "./page-shape";

export function PhotoFrameControls({ frame, onChange, onReset }: { frame: PhotoFrame; onChange: (frame: PhotoFrame) => void; onReset: () => void }) {
  const aspect = usePageAspect();
  const patch = (value: Partial<PhotoFrame>) => onChange(clampPhotoFrame({ ...frame, ...value }, aspect));
  return <div className="space-y-3">
    <details><summary className="cursor-pointer text-xs text-muted-foreground">Frame size and position</summary>
    <div className="grid grid-cols-2 gap-3">
      {(["x", "y", "w", "h"] as const).map((key, i) => <Label key={key} className="text-xs text-muted-foreground">{["Frame left (%)", "Frame top (%)", "Frame width (%)", "Frame height (%)"][i]}<input aria-label={["Frame left", "Frame top", "Frame width", "Frame height"][i]} type="number" step="1" min={key === "w" || key === "h" ? 6 : 0} max={100} value={Math.round(frame[key] * 10) / 10} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" onChange={e => { const n = e.target.valueAsNumber; if (!Number.isFinite(n)) return; if (key === "w") onChange(resizePhotoFrame(frame, n / frame.w)); else patch({ [key]: n }); }} /></Label>)}
    </div></details>
    <Label className="block text-xs text-muted-foreground">Photo rotation ({Math.round(frame.rotation)}°)<input aria-label="Photo rotation" type="range" min={-180} max={180} step={1} value={frame.rotation} className="mt-2 w-full accent-primary" onChange={e => patch({ rotation: Number(e.target.value) })} /></Label>
    <Label className="block text-xs text-muted-foreground">Photo border<select aria-label="Photo border" value={frame.border ?? "none"} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" onChange={e => patch({ border: e.target.value as PhotoFrame["border"] })}>{PHOTO_BORDERS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Label>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={() => patch({ layer: Math.min(30, (frame.layer ?? 0) + 1) })}><ArrowUp />Photo forward</Button>
      <Button size="sm" variant="outline" onClick={() => patch({ layer: Math.max(0, (frame.layer ?? 0) - 1) })}><ArrowDown />Photo backward</Button>
      <Button size="sm" variant="outline" onClick={onReset}><RotateCcw />Reset photo</Button>
    </div>
    {photoOutsideSafeArea(frame) && <p role="alert" className="text-xs text-warning-foreground dark:text-warning">Photo crosses the 5% safety guide; keep faces and important details away from the page edge. Printer-specific bleed is not configured.</p>}
  </div>;
}