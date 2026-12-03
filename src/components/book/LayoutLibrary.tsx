import { useState } from "react";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLayoutCategories, LAYOUT_CATEGORIES, LAYOUTS as ALL_LAYOUTS, type LayoutCategory } from "@/lib/book/layouts";
import type { LayoutDef, LayoutId, Rect } from "@/lib/book/types";
import { cn } from "@/lib/utils";
import { SuggestButton } from "@/components/site/SuggestButton";
import { PinStar } from "./PinStar";
import { usePageAspect } from "./page-shape";
import { layoutsForTrim } from "@/lib/book/layout-fit";
import { trimById } from "@/lib/book/trims";
import { QuickRow, type QuickItem } from "./QuickRow";
import { Hint } from "./Hint";
import { usePinsAndRecents } from "@/lib/prefs/personal-hooks";
import { recentsShown } from "@/lib/prefs/personal";

const position = (r: Rect) => ({ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%` });

export function LayoutThumbnail({ layout }: { layout: LayoutDef }) {
  const aspect = usePageAspect();
  return <div aria-hidden="true" className="layout-miniature relative w-full overflow-hidden border border-border bg-studio-paper" style={{ aspectRatio: String(aspect) }}>
    {layout.slots.map((r, i) => <span key={i} className="layout-miniature-photo absolute" style={position(r)} />)}
    {layout.text && <span className="layout-miniature-text absolute flex flex-col justify-center gap-1 px-1" style={position(layout.text)}><span /><span /><span className="w-2/3 self-center" /></span>}
  </div>;
}

export function LayoutLibrary({ selectedId, pageNumber, onApply, sizeId }: { selectedId: LayoutId; pageNumber: number; onApply: (id: LayoutId) => void; /** The book's page shape: layouts that do not suit it (a sliver of a photo space) are left out. */ sizeId?: string | undefined }) {
  const LAYOUTS = layoutsForTrim(ALL_LAYOUTS, trimById(sizeId), [selectedId]);
  const [category, setCategory] = useState<LayoutCategory | null>(null);
  const { pins, recents, addRecent, togglePinned } = usePinsAndRecents("layout");
  // A recent is saved when a layout is really applied, never on hover.
  const apply = (id: LayoutId) => { addRecent(id); onApply(id); };
  const quick = (ids: string[]): QuickItem[] => ids.flatMap((id) => { const l = LAYOUTS.find((x) => x.id === id); return l ? [{ id, label: `${l.name} layout`, onUse: () => apply(l.id), content: <div className="w-10"><LayoutThumbnail layout={l} /></div> }] : []; });
  const layouts = category ? LAYOUTS.filter(l => getLayoutCategories(l).includes(category)) : [];
  return <div className="space-y-4">
    <div><p className="text-xs text-muted-foreground">Page {pageNumber} · {pageNumber % 2 ? "Left page" : "Right page"}</p><h2 className="mt-1 text-2xl">{category ?? "Layouts"}</h2></div>
    <Hint id="layouts-swap">Choose a layout for this page. Select a photo afterward to adjust its placement.</Hint>
    <QuickRow pinned={quick(pins)} recent={quick(recentsShown(recents, (id) => LAYOUTS.some((l) => l.id === id)))} />
    {category && <Button variant="ghost" size="sm" onClick={() => setCategory(null)}><ArrowLeft />All categories</Button>}
    <div className="max-h-[540px] overflow-y-auto overscroll-contain p-1" aria-label="Layout library">
      {category ? <div className="grid grid-cols-2 gap-3">{layouts.map(layout => <div key={layout.id} className="relative min-w-0"><PinStar name={`${layout.name} layout`} pressed={pins.includes(layout.id)} onToggle={() => togglePinned(layout.id)} /><Button variant={selectedId === layout.id ? "secondary" : "outline"} aria-label={`${layout.name} layout`} aria-pressed={selectedId === layout.id} className={cn("relative h-auto w-full min-w-0 flex-col gap-2 p-2", selectedId === layout.id && "ring-2 ring-primary")} onClick={() => apply(layout.id)}>
        <LayoutThumbnail layout={layout} />
        {selectedId === layout.id && <Check className="absolute left-3 top-3 rounded-full bg-primary text-primary-foreground" />}
        <span className="w-full whitespace-normal break-words text-center text-[11px] leading-tight">{layout.name}</span>
      </Button></div>)}</div> : <div className="space-y-2">{LAYOUT_CATEGORIES.map(name => {
        const options = LAYOUTS.filter(l => getLayoutCategories(l).includes(name));
        const example = options[0];
        return <Button key={name} variant="outline" className="h-auto min-h-11 w-full justify-start gap-3 p-2" onClick={() => setCategory(name)} aria-label={`Open ${name} layouts`}>
          {example && <div className="w-12 shrink-0"><LayoutThumbnail layout={example} /></div>}
          <span className="min-w-0 flex-1 whitespace-normal text-left">{name}<span className="block text-[11px] text-muted-foreground">{options.length} layouts</span></span><ChevronRight className="shrink-0" />
        </Button>;
      })}</div>}
    </div>
    <SuggestButton label="Missing a layout? Tell us" panel="Layouts panel" kind="layout" />
  </div>;
}