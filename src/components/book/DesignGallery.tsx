import { useState } from "react";
import { ArrowLeft, Check, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudioCoverDisplay, StudioPageView } from "./StudioBook";
import type { DesignTemplate } from "@/lib/book/design-templates";
import { BOOK_THEMES, getThemeTemplates, themeForTemplate, type BookTheme } from "@/lib/book/themes";
import { newStudioPage, type StudioCover } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { cn } from "@/lib/utils";
import wedding from "@/assets/occasion-wedding.jpg";
import family from "@/assets/occasion-family.jpg";
import baby from "@/assets/occasion-baby.jpg";
import travel from "@/assets/occasion-travel.jpg";
import birthday from "@/assets/occasion-birthday.jpg";
import graduation from "@/assets/occasion-graduation.jpg";
import covers from "@/assets/covers-stack.jpg";
import hero from "@/assets/hero-photobook.jpg";

const SAMPLES: Record<DesignTemplate["sample"], string> = { wedding, family, baby, travel, birthday, graduation, covers };
const sampleImages = (t: DesignTemplate): Record<string, RenderImage> => ({
  s1: { id: "s1", url: SAMPLES[t.sample], width: 1024, height: 1024 },
  s2: { id: "s2", url: hero, width: 1024, height: 1024 },
  s3: { id: "s3", url: covers, width: 1024, height: 1024 },
  s4: { id: "s4", url: family, width: 1024, height: 1024 },
});
const sampleCover = (t: DesignTemplate, back = false): StudioCover => ({
  ...t.cover, colour: "template", textColour: "template", date: back ? "" : "2026", dedication: "",
  title: back ? t.backTitle : t.name, subtitle: back ? "" : t.cover.subtitle, imageId: back ? null : "s1",
  ...(back ? { style: "minimal" as const, placement: "center" as const } : {}),
});

function Spine({ t }: { t: DesignTemplate }) {
  return <div className={cn("flex aspect-[1/9] w-full items-center justify-center rounded-sm", t.cover.font === "serif" ? "font-display" : "font-sans")}
    style={{ background: t.palette.cover, color: t.palette.coverText }}>
    <span className="text-xs [writing-mode:vertical-rl]">{t.name}</span>
  </div>;
}

export function DesignGallery({ currentId, onUse, onBack }: { currentId?: string | undefined; onUse: (t: DesignTemplate) => void; onBack: () => void }) {
  const [theme, setTheme] = useState<BookTheme | null>(() => themeForTemplate(currentId) ?? null);
  const [preview, setPreview] = useState<DesignTemplate | null>(null);

  if (!theme) return <section className="container-page py-8 md:py-12">
    <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft />Back</Button>
    <h1 className="mt-4 text-4xl sm:text-5xl">Choose a theme</h1>
    <p className="mt-3 max-w-xl text-sm text-muted-foreground">What is your book about? Each theme has its own collection of cover designs.</p>
    <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {BOOK_THEMES.map((t) => <li key={t.id}>
        <button type="button" onClick={() => { setTheme(t); window.scrollTo({ top: 0 }); }} className="group flex h-full w-full flex-col overflow-hidden rounded-md border border-border bg-card text-left transition hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <img src={SAMPLES[t.sample]} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
          <span className="block p-3"><span className="block text-lg leading-tight">{t.name}</span><span className="mt-1 block text-xs text-muted-foreground">{t.description}</span></span>
        </button>
      </li>)}
    </ul>
  </section>;

  const shown = getThemeTemplates(theme);
  return <section className="container-page py-8 md:py-12">
    <Button variant="ghost" size="sm" onClick={() => setTheme(null)}><ArrowLeft />All themes</Button>
    <p className="mt-4 text-[11px] uppercase text-primary">{theme.name}</p>
    <h1 className="mt-1 text-4xl sm:text-5xl">Choose a cover design</h1>
    <p className="mt-3 max-w-xl text-sm text-muted-foreground">Pick a starting look. Your title and photos are kept, and you can change everything in the editor afterwards.</p>
    <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((t) => <li key={t.id} className={cn("flex flex-col overflow-hidden rounded-md border bg-card", currentId === t.id ? "border-primary shadow-soft ring-2 ring-primary/40" : "border-border")}>
        <div className="studio-canvas px-8 pb-2 pt-8"><div className="mx-auto max-w-[240px]"><StudioCoverDisplay cover={sampleCover(t)} images={sampleImages(t)} binding="hardcover" palette={t.palette} /></div></div>
        <div className="flex flex-1 flex-col p-4">
          <p className="text-[11px] uppercase text-primary">{t.category}</p>
          <h2 className="mt-1 text-2xl">{t.name}{currentId === t.id && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 align-middle font-sans text-[11px] text-primary-foreground"><Check className="size-3" />Current design</span>}</h2>
          <p className="mt-1 flex-1 text-sm text-muted-foreground">{t.description}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreview(t)} aria-label={`Preview ${t.name}`}><Eye />Preview design</Button>
            <Button size="sm" onClick={() => onUse(t)} aria-label={`Use ${t.name}`}>Use this design</Button>
          </div>
        </div>
      </li>)}
    </ul>
    {preview && <div role="dialog" aria-modal="true" aria-label={`${preview.name} preview`} className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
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
              page={{ ...newStudioPage(preview.layouts[i] ?? "full", i ? ["s3", "s4", "s1", "s2"] : ["s2", "s1", "s3", "s4"]), text: preview.sampleCaption }} />)}
          </div>
          <figcaption className="mt-2 text-center text-xs">Interior spread</figcaption>
        </figure>
      </div>
      <div className="flex justify-center gap-3 p-5">
        <Button variant="outline" onClick={() => setPreview(null)}>Close</Button>
        <Button onClick={() => { const t = preview; setPreview(null); onUse(t); }}>Use this design</Button>
      </div>
    </div>}
  </section>;
}
