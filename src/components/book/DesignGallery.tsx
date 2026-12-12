import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Eye, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import { TemplateFlipDialog } from "@/components/site/TemplateFlipDialog";
import { CoverArtPicker, displayedCover } from "./CoverArtPicker";
import type { DesignTemplate } from "@/lib/book/design-templates";
import "./design-gallery.css";
import { BOOK_THEMES, getBookTheme, themeForTemplate, type BookTheme } from "@/lib/book/themes";
import { LOOK_KITS } from "@/lib/book/look-kit";
import { SuggestButton } from "@/components/site/SuggestButton";
import { PinStar } from "./PinStar";
import { QuickRow, type QuickItem } from "./QuickRow";
import { usePinsAndRecents } from "@/lib/prefs/personal-hooks";
import { recentsShown } from "@/lib/prefs/personal";
import { catalogTemplates } from "@/lib/book/template-catalog";
import { useTemplateCatalog } from "@/lib/book/template-catalog-client";
import { TaskOutline } from "./TaskOutline";

const carouselStyles: Record<string, string> = {
  wedding: "ring", anniversary: "ring", travel: "filmstrip",
  baby: "playful", birthday: "playful", "first-birthday": "playful", friendship: "playful",
};

export function DesignGallery({ currentId, initialThemeId, fixedOccasion = false, onUse, onLook, onBack, onThemeChange }: { currentId?: string | undefined; initialThemeId?: string | undefined; fixedOccasion?: boolean; onUse: (t: DesignTemplate) => void; /** Changes only the colours, fonts, paper and corner art (look-kit.ts). Given only inside the editor. */ onLook?: ((t: DesignTemplate) => void) | undefined; onBack: () => void; onThemeChange?: (id: string) => void }) {
  const [theme, setTheme] = useState<BookTheme | null>(() => getBookTheme(initialThemeId) ?? themeForTemplate(currentId) ?? null);
  const { catalog, ready } = useTemplateCatalog();
  const [preview, setPreview] = useState<DesignTemplate | null>(null);
  const [centreId, setCentreId] = useState(currentId);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const themePrefs = usePinsAndRecents("theme");
  const templatePrefs = usePinsAndRecents("template");
  const allTemplates = useMemo(() => new Map(catalogTemplates(catalog).map((t) => [t.id, t] as const)), [catalog]);
  // A recent is saved when a design is really used or a theme is really opened, never on hover.
  const use = (t: DesignTemplate) => { templatePrefs.addRecent(t.id); onUse(t); };
  const chooseTheme = (t: BookTheme) => { themePrefs.addRecent(t.id); setTheme(t); setCentreId(currentId); onThemeChange?.(t.id); window.scrollTo({ top: 0 }); };
  const themeItems = (ids: string[]): QuickItem[] => ids.flatMap((id) => { const t = getBookTheme(id); return t ? [{ id, label: `${t.name} theme`, onUse: () => chooseTheme(t), content: <span className="text-center text-[10px] leading-tight">{t.name}</span> }] : []; });
  const templateItems = (ids: string[]): QuickItem[] => ids.flatMap((id) => { const t = allTemplates.get(id); return t ? [{ id, label: `${t.name} cover`, onUse: () => use(t), content: <span className="pointer-events-none block w-10"><StudioTemplatePreview template={t} /></span> }] : []; });

  if (!theme) return <section className="container-page py-8 md:py-12">
    <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft />Back</Button>
    <h1 className="mt-4 text-4xl sm:text-5xl">Choose a theme</h1>
    <p className="mt-3 max-w-xl text-sm text-muted-foreground">What is your book about? Each theme has its own collection of cover designs.</p>
    <p role="note" className="mt-3 max-w-xl text-sm text-muted-foreground">Your photos, title and captions are kept. Back returns to the editor.</p>
    <div className="mt-6 max-w-xl"><QuickRow pinned={themeItems(themePrefs.pins)} recent={themeItems(recentsShown(themePrefs.recents, (id) => !!getBookTheme(id)))} /></div>
    <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {BOOK_THEMES.map((t) => <li key={t.id} className="relative">
        <PinStar name={`${t.name} theme`} pressed={themePrefs.pins.includes(t.id)} onToggle={() => themePrefs.togglePinned(t.id)} className="right-1 top-1" />
        <Button variant="ghost" onClick={() => chooseTheme(t)} className="group flex h-full w-full flex-col items-stretch [@media(pointer:coarse)]:h-full gap-0 overflow-hidden whitespace-normal rounded-md border border-border bg-card p-0 text-left transition hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="pointer-events-none flex aspect-[4/3] w-full items-center justify-center bg-secondary/60 p-4">{catalogTemplates(catalog, t)[0] && <span className="block w-1/2"><StudioTemplatePreview template={catalogTemplates(catalog, t)[0]!} /></span>}</span>
          <span className="block p-3"><span className="block text-lg leading-tight">{t.name}</span><span className="mt-1 block text-xs text-muted-foreground">{t.description}</span></span>
        </Button>
      </li>)}
    </ul>
    <div className="mt-6"><SuggestButton label="Missing a theme or style?" panel="Themes panel" kind="template" /></div>
  </section>;

  const shown = ready ? catalogTemplates(catalog, theme) : [];
  const index = Math.max(0, shown.findIndex((t) => t.id === centreId));
  const base = shown[index];
  const selected = base && displayedCover(base, choices[base.id], fixedOccasion);
  const at = (offset: number) => shown[(index + offset + shown.length) % shown.length]!;
  const step = (offset: number) => setCentreId(at(offset).id);
  return <section className="container-page py-8 md:py-12">
    <Button variant="ghost" size="sm" onClick={() => fixedOccasion ? onBack() : setTheme(null)}><ArrowLeft />{fixedOccasion ? "All occasions" : "All themes"}</Button>
    <p className="mt-4 text-sm text-muted-foreground">{theme.name}</p>
    <h1 className="mt-1 text-4xl sm:text-5xl">Choose a cover design</h1>
    <p className="mt-2 text-sm text-muted-foreground">Your photos, title and captions are kept. Page layouts switch to this design's style.</p>
    <TaskOutline id="apply-template" current={0} className="mt-3 max-w-xl" />
    <div className="mt-6 max-w-xl"><QuickRow pinned={templateItems(templatePrefs.pins)} recent={templateItems(recentsShown(templatePrefs.recents, (id) => allTemplates.has(id)))} /></div>
    {base && selected ? <section aria-label="Cover designs" aria-roledescription="carousel" tabIndex={0}
      className="design-carousel" data-arrangement={carouselStyles[theme.id] ?? "stack"}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <div className="design-carousel-stage"
        onTouchStart={(event) => {
          const point = event.touches[0];
          touch.current = point && event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={(event) => {
          const start = touch.current, end = event.changedTouches[0];
          touch.current = null;
          if (!start || !end) return;
          const dx = end.clientX - start.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.clientY - start.y)) {
            swiped.current = true;
            step(dx < 0 ? 1 : -1);
          }
        }}
        onPointerDown={() => { swiped.current = false; }}
        onClickCapture={(event) => {
          if (swiped.current) { event.stopPropagation(); swiped.current = false; }
        }}>
        {(shown.length > 1 ? [-1, 0, 1] : [0]).map((offset) => {
          const card = at(offset);
          return <button type="button" key={shown.length === 2 && offset < 0 ? card.id + "-left" : card.id}
            data-position={offset} className="design-carousel-cover" tabIndex={offset === 0 ? 0 : -1}
            aria-label={offset ? `Show ${card.name}` : `Preview ${card.name}`}
            onClick={() => offset ? step(offset) : setPreview(selected)}>
            <span className="pointer-events-none block" aria-hidden="true"><StudioTemplatePreview template={displayedCover(card, choices[card.id], fixedOccasion)} /></span>
          </button>;
        })}
      </div>
      <div className="design-carousel-selector">
        <Button variant="outline" size="icon" disabled={shown.length < 2} aria-label="Previous design" onClick={() => step(-1)}><ChevronLeft /></Button>
        <p aria-live="polite" aria-atomic="true" className="text-sm tabular-nums">{index + 1} / {shown.length}<span className="sr-only"> {selected.name}</span></p>
        <Button variant="outline" size="icon" disabled={shown.length < 2} aria-label="Next design" onClick={() => step(1)}><ChevronRight /></Button>
      </div>
      <article className="relative mx-auto max-w-xl border-t border-border py-4">
        <PinStar name={`${selected.name} cover`} pressed={templatePrefs.pins.includes(base.id)} onToggle={() => templatePrefs.togglePinned(base.id)} className="top-4" />
        <h2 className="pr-10 text-2xl">{selected.name}</h2>
        {currentId === base.id && <p className="flex items-center gap-1 text-xs"><Check size={14} />Current design</p>}
        <p className="mt-1 text-sm text-muted-foreground">{selected.description}</p>
        <CoverArtPicker base={base} selected={selected} onChange={(id) => setChoices((s) => ({ ...s, [base.id]: id }))} />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => use(selected)} aria-label={`Use ${selected.name}`}>Use this design</Button>
          <Button variant="outline" size="sm" onClick={() => setPreview(selected)}><Eye />Preview design</Button>
          {onLook && LOOK_KITS[base.id] && <Button variant="outline" size="sm" onClick={() => onLook(selected)} aria-label={`Change the look to ${selected.name}`}><Palette />Change look only</Button>}
        </div>
      </article>
    </section> : <p role="status">{ready ? "No designs for this occasion." : "Loading designs..."}</p>}
    <TemplateFlipDialog template={preview} onClose={() => setPreview(null)} onSelect={(t) => { setPreview(null); use(t); }} />
  </section>;
}
