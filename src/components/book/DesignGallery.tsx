import { useMemo, useState } from "react";
import { ArrowLeft, Check, Eye, Palette, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudioCoverDisplay, StudioPageView } from "./StudioBook";
import { sampleCover, sampleImages, StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import type { DesignTemplate } from "@/lib/book/design-templates";
import { BOOK_THEMES, getBookTheme, themeForTemplate, type BookTheme } from "@/lib/book/themes";
import { newStudioPage } from "@/lib/book/studio";
import { LOOK_KITS } from "@/lib/book/look-kit";
import { cn } from "@/lib/utils";
import { SuggestButton } from "@/components/site/SuggestButton";
import { PinStar } from "./PinStar";
import { QuickRow, type QuickItem } from "./QuickRow";
import { usePinsAndRecents } from "@/lib/prefs/personal-hooks";
import { recentsShown } from "@/lib/prefs/personal";
import { catalogTemplates } from "@/lib/book/template-catalog";
import { useTemplateCatalog } from "@/lib/book/template-catalog-client";
import { TaskOutline } from "./TaskOutline";

function Spine({ t }: { t: DesignTemplate }) {
  return <div className={cn("flex aspect-[1/9] w-full items-center justify-center rounded-sm", t.cover.font === "serif" ? "font-display" : "font-sans")}
    style={{ background: t.palette.cover, color: t.palette.coverText }}>
    <span className="text-xs [writing-mode:vertical-rl]">{t.name}</span>
  </div>;
}

export function DesignGallery({ currentId, initialThemeId, fixedOccasion = false, onUse, onLook, onBack, onThemeChange }: { currentId?: string | undefined; initialThemeId?: string | undefined; fixedOccasion?: boolean; onUse: (t: DesignTemplate) => void; /** Changes only the colours, fonts, paper and corner art (look-kit.ts). Given only inside the editor. */ onLook?: ((t: DesignTemplate) => void) | undefined; onBack: () => void; onThemeChange?: (id: string) => void }) {
  const [theme, setTheme] = useState<BookTheme | null>(() => getBookTheme(initialThemeId) ?? themeForTemplate(currentId) ?? null);
  const { catalog, ready } = useTemplateCatalog();
  const [preview, setPreview] = useState<DesignTemplate | null>(null);
  const themePrefs = usePinsAndRecents("theme");
  const templatePrefs = usePinsAndRecents("template");
  const allTemplates = useMemo(() => new Map(catalogTemplates(catalog).map((t) => [t.id, t] as const)), [catalog]);
  // A recent is saved when a design is really used or a theme is really opened, never on hover.
  const use = (t: DesignTemplate) => { templatePrefs.addRecent(t.id); onUse(t); };
  const chooseTheme = (t: BookTheme) => { themePrefs.addRecent(t.id); setTheme(t); onThemeChange?.(t.id); window.scrollTo({ top: 0 }); };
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
        <Button variant="ghost" onClick={() => chooseTheme(t)} className="group flex h-full w-full flex-col items-stretch gap-0 overflow-hidden whitespace-normal rounded-md border border-border bg-card p-0 text-left transition hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="pointer-events-none flex aspect-[4/3] w-full items-center justify-center bg-secondary/60 p-4">{catalogTemplates(catalog, t)[0] && <span className="block w-1/2"><StudioTemplatePreview template={catalogTemplates(catalog, t)[0]!} /></span>}</span>
          <span className="block p-3"><span className="block text-lg leading-tight">{t.name}</span><span className="mt-1 block text-xs text-muted-foreground">{t.description}</span></span>
        </Button>
      </li>)}
    </ul>
    <div className="mt-6"><SuggestButton label="Missing a theme or style?" panel="Themes panel" kind="template" /></div>
  </section>;

  const shown = ready ? catalogTemplates(catalog, theme) : [];
  return <section className="container-page py-8 md:py-12">
    <Button variant="ghost" size="sm" onClick={() => fixedOccasion ? onBack() : setTheme(null)}><ArrowLeft />{fixedOccasion ? "All occasions" : "All themes"}</Button>
    <p className="mt-4 text-sm text-muted-foreground">{theme.name}</p>
    <h1 className="mt-1 text-4xl sm:text-5xl">Choose a cover design</h1>
    <p className="mt-2 text-sm text-muted-foreground">Your photos, title and captions are kept. Page layouts switch to this design's style.</p>
    <TaskOutline id="apply-template" current={0} className="mt-3 max-w-xl" />
    <div className="mt-6 max-w-xl"><QuickRow pinned={templateItems(templatePrefs.pins)} recent={templateItems(recentsShown(templatePrefs.recents, (id) => allTemplates.has(id)))} /></div>
    <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((t) => <li key={t.id} className={cn("relative flex flex-col overflow-hidden rounded-sm border bg-card", currentId === t.id ? "border-foreground ring-1 ring-foreground" : "border-border")}>
        <PinStar name={`${t.name} cover`} pressed={templatePrefs.pins.includes(t.id)} onToggle={() => templatePrefs.togglePinned(t.id)} className="right-2 top-2" />
        <Button variant="ghost" aria-label={`Select ${t.name} cover`} className="studio-canvas h-auto w-full rounded-none px-8 pb-2 pt-8" onClick={() => use(t)}><div className="w-full max-w-[240px]"><StudioTemplatePreview template={t} /></div></Button>
        <div className="flex flex-1 flex-col p-4">
          <p className="text-[11px] uppercase text-primary">{t.category}</p>
          <h2 className="mt-1 text-2xl">{t.name}{currentId === t.id && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 align-middle font-sans text-[11px] text-primary-foreground"><Check className="size-3" />Current design</span>}</h2>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">{t.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreview(t)} aria-label={`Preview ${t.name}`}><Eye />Preview design</Button>
            <Button size="sm" onClick={() => use(t)} aria-label={`Use ${t.name}`}>Use this design</Button>
            {onLook && LOOK_KITS[t.id] && <Button variant="outline" size="sm" onClick={() => onLook(t)} aria-label={`Change the look to ${t.name}`}><Palette />Change look only</Button>}
          </div>
        </div>
      </li>)}
    </ul>
    {preview && <div role="dialog" aria-modal="true" aria-label={`${preview.name} preview`} className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-5 py-4">
        <div><h2 className="text-2xl">{preview.name}</h2><p className="text-xs text-muted-foreground">{preview.category} · sample photos shown</p></div>
        <Button variant="ghost" size="icon" aria-label="Close preview" onClick={() => setPreview(null)}><X /></Button>
      </div>
      <div className="studio-canvas space-y-10 px-5 py-10">
        <div className="mx-auto grid max-w-[760px] grid-cols-[1fr_28px_1fr] items-start gap-3">
          <figure><StudioCoverDisplay back cover={sampleCover(preview, true)} images={sampleImages(preview)} binding="hardcover" palette={preview.palette} /><figcaption className="mt-2 text-center text-xs">Back cover</figcaption></figure>
          <figure><Spine t={preview} /><figcaption className="mt-2 text-center text-xs">Spine</figcaption></figure>
          <figure><StudioCoverDisplay cover={sampleCover(preview)} images={sampleImages(preview)} binding="hardcover" palette={preview.palette} /><figcaption className="mt-2 text-center text-xs">Front cover</figcaption></figure>
        </div>
        <figure className="mx-auto max-w-[760px]">
          <div className="studio-open-book">
            {[0, 1].map((i) => <StudioPageView key={i} palette={preview.palette} font={preview.cover.font} images={sampleImages(preview)}
              page={{ ...newStudioPage(preview.layouts[i] ?? "full", i ? ["s6", "s2", "s3", "s4"] : ["s2", "s3", "s4", "s5"]), text: preview.sampleCaption, kit: i ? "accent" : "start" }} />)}
          </div>
          <figcaption className="mt-2 text-center text-xs">Interior spread</figcaption>
        </figure>
      </div>
      <div className="flex justify-center gap-3 p-5">
        <Button variant="outline" onClick={() => setPreview(null)}>Close</Button>
        <Button onClick={() => { const t = preview; setPreview(null); use(t); }}>Use this design</Button>
      </div>
    </div>}
  </section>;
}
