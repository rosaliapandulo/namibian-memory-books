import { Check, Image as ImageIcon, Maximize2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CollapsibleSection } from "./CollapsibleSection";
import { CoverItemsLayer } from "./StudioBook";
import { usePageAspect } from "./page-shape";
import type { PhotoEditMode } from "./PhotoElement";
import type { CreationPhoto } from "@/lib/book/creation-draft";
import {
  addSpreadItem, applySpreadLayout, clearSpread, completePairs, hiddenSpreadPages, leftIndexOfPair, newSpreadPhoto, pairIndexOf, removeSpreadItem, setSpreadItemPhoto,
  SPREAD_FOLD_HINT, spreadGeometry, SPREAD_LAYOUTS, SPREAD_WIDTH, spreadItemsOf, updateSpreadItem, type SpreadLayoutId,
} from "@/lib/book/spread";
import { studioUsedImageIds, type CoverItem, type StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { cn } from "@/lib/utils";
import type { BookFlow } from "@/lib/typography/book-flow";
import type { TextLanguage } from "@/lib/typography/hyphenate";
import { TaskOutline } from "./TaskOutline";

/**
 * The picture across the fold, drawn over the open book in the editor. It is a box one page wide that lets its items
 * run on over the right-hand page, so units are the same on both pages (percent of one page, 0 to 200 across).
 * It sits above the photos and below the pages' own text and clip art, so a caption stays on top of the picture.
 */
export function SpreadOverlay({ items, images, selectedId, photoMode, onSelect, onItemChange, flow, language }: {
  flow?: BookFlow | undefined; language?: TextLanguage | undefined;
  items: CoverItem[]; images: Record<string, RenderImage>; selectedId: string | null; photoMode?: PhotoEditMode | undefined;
  onSelect: (id: string | null) => void; onItemChange: (item: CoverItem) => void;
}) {
  return <div data-spread-overlay className="pointer-events-none absolute left-0 top-0 z-[8] h-full w-1/2" style={{ containerType: "inline-size" }}>
    <CoverItemsLayer items={items} images={images} scope="Page" geometry={spreadGeometry(usePageAspect())} flow={flow} language={language}
      editing={{ selected: selectedId ? `item:${selectedId}` : null, onSelect: (el) => onSelect(el?.startsWith("item:") ? el.slice(5) : null), onText: () => undefined, onItemChange, ...(photoMode ? { photoMode } : {}) }} />
  </div>;
}

/** Tiny drawings of the three ready layouts. Both pages are shown side by side with the fold between them. */
function LayoutMiniature({ id }: { id: SpreadLayoutId }) {
  const bar = "absolute bg-foreground/35";
  return <div aria-hidden="true" className="relative aspect-[2/1] w-full overflow-hidden border border-border bg-studio-paper">
    <span className="absolute inset-y-0 left-1/2 w-px bg-border" />
    {id === "spread-panorama"
      ? <><span className="absolute inset-x-0 top-[28%] h-[44%] bg-primary/45" /><span className={cn(bar, "left-[6%] top-[78%] h-[5%] w-[38%]")} /><span className={cn(bar, "left-[56%] top-[78%] h-[5%] w-[38%]")} /></>
      : <><span className="absolute inset-0 bg-primary/45" />{id === "spread-captions" && <><span className="absolute bottom-[8%] left-[6%] h-[14%] w-[38%] bg-foreground/60" /><span className="absolute bottom-[8%] left-[56%] h-[14%] w-[38%] bg-foreground/60" /></>}</>}
  </div>;
}

/** Layouts panel section: "Photo across both pages", its three ready layouts, and the controls for the picture that is selected. */
export function SpreadPanel({ design, pageIndex, photos, order, selectedId, photoMode, onSelect, onPhotoMode, onChange }: {
  design: StudioDesign; pageIndex: number; photos: CreationPhoto[]; order: string[]; selectedId: string | null;
  photoMode: PhotoEditMode; onSelect: (id: string | null) => void; onPhotoMode: (mode: PhotoEditMode) => void; onChange: (next: StudioDesign) => void;
}) {
  const page = design.pages[pageIndex];
  const pair = pairIndexOf(pageIndex);
  const complete = pair < completePairs(design);
  const left = design.pages[leftIndexOfPair(pair)];
  const items = spreadItemsOf(design, pageIndex);
  const selected = items.find((i) => i.id === selectedId && i.kind === "photo");
  const hidden = hiddenSpreadPages(design);
  const pageNames = `${leftIndexOfPair(pair) + 1}–${leftIndexOfPair(pair) + 2}`;
  if (!page || !left) return null;
  const used = studioUsedImageIds(design);
  const firstPhoto = order.find((id) => !used.has(id)) ?? order[0] ?? null;
  const add = () => { const item = newSpreadPhoto(firstPhoto); onChange(addSpreadItem(design, page.id, item)); onSelect(item.id); };
  const layout = (id: SpreadLayoutId) => { onChange(applySpreadLayout(design, page.id, id, selected?.imageId ?? items.find((i) => i.kind === "photo")?.imageId ?? firstPhoto)); onSelect(null); };
  const patch = (p: Partial<CoverItem>) => { if (selected) onChange(updateSpreadItem(design, page.id, selected.id, p)); };
  return <section data-testid="spread-panel" aria-label="Photo across both pages" className="space-y-4">
    <div><p className="text-[10px] uppercase text-primary">Pages {pageNames}</p><h2 className="mt-1 text-2xl">Across both pages</h2></div>
    <p className="text-xs text-muted-foreground">One picture that runs over the fold between two facing pages. {SPREAD_FOLD_HINT} Printed books bind best with a layflat binding, which shows the whole picture.</p>
    <TaskOutline id="spreads" auto={false} />
    {!complete ? <p role="status" className="rounded-md border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">This page has no facing page yet. Add one page after it, then come back.</p> : <>
      <Button className="w-full" variant="outline" onClick={add}><ImageIcon />Photo across both pages</Button>
      <CollapsibleSection id="across-both-layouts" title="Ready layouts"><div className="grid grid-cols-1 gap-2" aria-label="Ready layouts across both pages">
        {SPREAD_LAYOUTS.map((l) => <Button key={l.id} variant="outline" className="h-auto w-full items-start justify-start gap-3 p-2 text-left" title={l.hint} aria-label={`Use ${l.name}`} onClick={() => layout(l.id)}>
          <span className="w-20 shrink-0"><LayoutMiniature id={l.id} /></span>
          <span className="min-w-0 flex-1 whitespace-normal"><span className="block text-sm">{l.name}</span><span className="block text-[11px] font-normal text-muted-foreground">{l.hint}</span></span>
        </Button>)}
      </div></CollapsibleSection>
      {!!left.spread?.items.length && !selected && <p className="text-xs text-muted-foreground">Tap the picture on the book to move, resize, turn or crop it.</p>}
      {selected && <div className="space-y-4" aria-label="Spread photo controls">
        <p className="text-xs text-muted-foreground">Drag the picture to move it, a round corner to resize, and the turn handle to rotate. Tap Adjust crop, then drag inside the picture to choose what shows.</p>
        <div className="grid max-h-40 grid-cols-4 gap-2 overflow-y-auto">
          {order.map((id) => { const photo = photos.find((p) => p.id === id); if (!photo) return null; const active = selected.imageId === id;
            return <Button key={id} variant="ghost" aria-label={`Put ${photo.name} across both pages`} aria-pressed={active} className={cn("relative h-auto w-full overflow-hidden rounded p-0", active && "ring-2 ring-primary")} onClick={() => onChange(setSpreadItemPhoto(design, page.id, selected.id, id))}>
              <img src={photo.url} alt="" width={96} height={96} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />{active && <Check className="absolute right-1 top-1 size-4 rounded-full bg-primary p-0.5 text-primary-foreground" />}
            </Button>; })}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" aria-pressed={photoMode === "crop"} disabled={!selected.imageId} onClick={() => onPhotoMode(photoMode === "crop" ? "frame" : "crop")}>{photoMode === "crop" ? "Done cropping" : "Adjust crop"}</Button>
          <Button size="sm" variant="outline" onClick={() => patch({ x: 0, y: 0, w: SPREAD_WIDTH, h: 100, rotation: 0 })}><Maximize2 />Fill both pages</Button>
        </div>
        <Label className="block text-xs text-muted-foreground">Zoom ({(selected.crop?.zoom ?? 1).toFixed(2)})<input aria-label="Spread photo zoom" type="range" min={1} max={3} step={0.05} value={selected.crop?.zoom ?? 1} className="mt-2 w-full accent-primary" onChange={(e) => patch({ crop: { x: selected.crop?.x ?? 50, y: selected.crop?.y ?? 50, zoom: Number(e.target.value) } })} /></Label>
        <Label className="block text-xs text-muted-foreground">Rotation ({Math.round(selected.rotation)}°)<input aria-label="Spread photo rotation" type="range" min={-45} max={45} step={1} value={Math.max(-45, Math.min(45, selected.rotation))} className="mt-2 w-full accent-primary" onChange={(e) => patch({ rotation: Number(e.target.value) })} /></Label>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { onChange(removeSpreadItem(design, page.id, selected.id)); onSelect(null); onPhotoMode("frame"); }}><Trash2 />Delete picture</Button>
          <Button size="sm" variant="ghost" onClick={() => { onSelect(null); onPhotoMode("frame"); }}>Done</Button>
        </div>
      </div>}
      {!!left.spread?.items.length && !selected && <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { onChange(clearSpread(design, page.id)); onSelect(null); }}><Trash2 />Remove everything across these pages</Button>}
    </>}
    {hidden.length > 0 && <p role="status" className="rounded-md border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">A picture across the fold on page {hidden.map((i) => i + 1).join(", ")} is hidden, because that page is now on the right-hand side or has no partner. Move the page back with Reorganize, or Undo, and it shows again. A page and the one after it always belong to the same pair, so add pages two at a time.</p>}
  </section>;
}
