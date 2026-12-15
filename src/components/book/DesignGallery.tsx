import { useEffect, useMemo, useState } from "react";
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
import { useSpringCarousel } from "@/lib/book/spring-carousel";
import { TaskOutline } from "./TaskOutline";

const carouselStyles: Record<string, string> = {
  wedding: "ring",
  anniversary: "ring",
  travel: "filmstrip",
  baby: "playful",
  birthday: "playful",
  "first-birthday": "playful",
  friendship: "playful",
};

export type DesignGalleryProps = {
  currentId?: string | undefined;
  currentEditionId?: string | undefined;
  initialThemeId?: string | undefined;
  fixedOccasion?: boolean;
  onUse: (t: DesignTemplate) => void;
  /** Changes only the colours, fonts, paper and corner art (look-kit.ts). Given only inside the editor. */
  onLook?: ((t: DesignTemplate) => void) | undefined;
  onBack: () => void;
  onThemeChange?: (id: string) => void;
};

export function DesignGallery({
  currentId,
  currentEditionId,
  initialThemeId,
  fixedOccasion = false,
  onUse,
  onLook,
  onBack,
  onThemeChange,
}: DesignGalleryProps) {
  const [theme, setTheme] = useState<BookTheme | null>(
    () => getBookTheme(initialThemeId) ?? themeForTemplate(currentId) ?? null,
  );
  const { catalog, ready } = useTemplateCatalog();
  const [preview, setPreview] = useState<DesignTemplate | null>(null);
  const [centreId, setCentreId] = useState(currentId);
  const [choices, setChoices] = useState<Record<string, string>>(() =>
    currentId && currentEditionId ? { [currentId]: currentEditionId } : {},
  );
  const themePrefs = usePinsAndRecents("theme");
  const templatePrefs = usePinsAndRecents("template");
  const allTemplates = useMemo(
    () => new Map(catalogTemplates(catalog).map((t) => [t.id, t] as const)),
    [catalog],
  );

  useEffect(() => {
    setCentreId(currentId);
    if (!currentId) return;
    setChoices((prev) => {
      if (currentEditionId) {
        return prev[currentId] === currentEditionId
          ? prev
          : { ...prev, [currentId]: currentEditionId };
      }
      if (!(currentId in prev)) return prev;
      const next = { ...prev };
      delete next[currentId];
      return next;
    });
  }, [currentId, currentEditionId]);

  const shown = useMemo(
    () => (theme && ready ? catalogTemplates(catalog, theme) : []),
    [theme, ready, catalog],
  );
  const index = Math.max(0, shown.findIndex((t) => t.id === centreId));
  const at = (offset: number) => shown[(index + offset + shown.length) % shown.length]!;
  const step = (offset: number) => {
    if (shown.length < 2) return;
    setCentreId(at(offset).id);
  };
  const { stageRef, triggerStep, stageProps } = useSpringCarousel({
    itemCount: shown.length,
    onStep: step,
    wrap: true,
  });

  // A recent is saved when a design is really used or a theme is really opened, never on hover.
  const selectDesign = (t: DesignTemplate) => {
    templatePrefs.addRecent(t.id);
    onUse(t);
  };
  const chooseTheme = (t: BookTheme) => {
    themePrefs.addRecent(t.id);
    setTheme(t);
    setCentreId(currentId);
    onThemeChange?.(t.id);
    window.scrollTo({ top: 0 });
  };
  const themeItems = (ids: string[]): QuickItem[] =>
    ids.flatMap((id) => {
      const t = getBookTheme(id);
      return t
        ? [
            {
              id,
              label: `${t.name} theme`,
              onUse: () => chooseTheme(t),
              content: <span className="text-center text-xs leading-tight">{t.name}</span>,
            },
          ]
        : [];
    });
  const templateItems = (ids: string[]): QuickItem[] =>
    ids.flatMap((id) => {
      const t = allTemplates.get(id);
      return t
        ? [
            {
              id,
              label: `${t.name} cover`,
              onUse: () => selectDesign(t),
              content: (
                <span className="pointer-events-none block w-10">
                  <StudioTemplatePreview template={t} />
                </span>
              ),
            },
          ]
        : [];
    });

  if (!theme) {
    return (
      <section className="design-gallery container-page py-8 md:py-12" data-apple-surface="">
        <Button variant="ghost" size="sm" className="design-gallery-back" onClick={onBack}>
          <ArrowLeft />
          Back
        </Button>
        <h1 className="design-gallery-title mt-4">Choose a theme</h1>
        <p className="design-gallery-lead mt-3 max-w-xl">
          What is your book about? Each theme has its own collection of cover designs.
        </p>
        <p role="note" className="design-gallery-lead mt-2 max-w-xl">
          Your photos, title and captions are kept. Back returns to the editor.
        </p>
        <div className="mt-6 max-w-xl">
          <QuickRow
            pinned={themeItems(themePrefs.pins)}
            recent={themeItems(recentsShown(themePrefs.recents, (id) => !!getBookTheme(id)))}
          />
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {BOOK_THEMES.map((t) => (
            <li key={t.id} className="relative">
              <PinStar
                name={`${t.name} theme`}
                pressed={themePrefs.pins.includes(t.id)}
                onToggle={() => themePrefs.togglePinned(t.id)}
                className="right-1.5 top-1.5"
              />
              <Button
                variant="ghost"
                onClick={() => chooseTheme(t)}
                className="design-theme-card group flex h-full w-full flex-col items-stretch gap-0 overflow-hidden whitespace-normal p-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(pointer:coarse)]:h-full"
              >
                <span className="design-theme-preview pointer-events-none flex aspect-[4/3] w-full items-center justify-center p-4">
                  {catalogTemplates(catalog, t)[0] && (
                    <span className="block w-1/2">
                      <StudioTemplatePreview template={catalogTemplates(catalog, t)[0]!} />
                    </span>
                  )}
                </span>
                <span className="block px-2 pb-2 pt-3">
                  <span className="block font-display text-lg font-medium leading-tight">
                    {t.name}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    {t.description}
                  </span>
                </span>
              </Button>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <SuggestButton label="Missing a theme or style?" panel="Themes panel" kind="template" />
        </div>
      </section>
    );
  }

  const base = shown[index];
  const selected = base && displayedCover(base, choices[base.id], false);
  return (
    <section className="design-gallery container-page py-8 md:py-12" data-apple-surface="">
      {!fixedOccasion && (
        <Button
          variant="ghost"
          size="sm"
          className="design-gallery-back"
          onClick={() => setTheme(null)}
        >
          <ArrowLeft />
          All themes
        </Button>
      )}
      <p className={fixedOccasion ? "design-gallery-eyebrow" : "design-gallery-eyebrow mt-4"}>{theme.name}</p>
      <h1 className="design-gallery-title mt-1.5">Choose a cover design</h1>
      <p className="design-gallery-lead mt-2 max-w-2xl">
        {fixedOccasion
          ? "Explore photography-led cover designs tailored for this occasion. Every cover and interior layout can be customised in the editor."
          : "Your photos, title and captions are kept. Page layouts switch to this design's style."}
      </p>
      {!fixedOccasion && <TaskOutline id="apply-template" current={0} className="mt-3 max-w-xl" />}
      {!fixedOccasion && (
        <div className="mt-6 max-w-xl">
          <QuickRow
            pinned={templateItems(templatePrefs.pins)}
            recent={templateItems(recentsShown(templatePrefs.recents, (id) => allTemplates.has(id)))}
          />
        </div>
      )}
      {base && selected ? (
        <section
          aria-label="Cover designs"
          aria-roledescription="carousel"
          tabIndex={0}
          className="design-carousel"
          data-arrangement={carouselStyles[theme.id] ?? "stack"}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            triggerStep(event.key === "ArrowRight" ? 1 : -1);
          }}
        >
          <div
            ref={stageRef}
            data-apple-surface=""
            className="design-carousel-stage"
            {...stageProps}
          >
            {(shown.length > 1 ? [-1, 0, 1] : [0]).map((offset) => {
              const card = at(offset);
              return (
                <button
                  type="button"
                  key={shown.length === 2 && offset < 0 ? card.id + "-left" : card.id}
                  data-position={offset}
                  className="design-carousel-cover"
                  tabIndex={offset === 0 ? 0 : -1}
                  aria-label={offset ? `Show ${card.name}` : `Preview ${card.name}`}
                  onClick={() => (offset ? triggerStep(offset) : setPreview(selected))}
                >
                  <span className="pointer-events-none block" aria-hidden="true">
                    <StudioTemplatePreview template={displayedCover(card, choices[card.id], false)} />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="design-carousel-selector" data-apple-surface="">
            <Button
              variant="outline"
              size="icon"
              disabled={shown.length < 2}
              aria-label="Previous design"
              onClick={() => triggerStep(-1)}
            >
              <ChevronLeft />
            </Button>
            <p aria-live="polite" aria-atomic="true" className="text-sm tabular-nums">
              {index + 1} / {shown.length}
              <span className="sr-only"> {selected.name}</span>
            </p>
            <Button
              variant="outline"
              size="icon"
              disabled={shown.length < 2}
              aria-label="Next design"
              onClick={() => triggerStep(1)}
            >
              <ChevronRight />
            </Button>
          </div>
          <article className="design-carousel-details">
            {!fixedOccasion && (
              <PinStar
                name={`${selected.name} cover`}
                pressed={templatePrefs.pins.includes(base.id)}
                onToggle={() => templatePrefs.togglePinned(base.id)}
                className="top-5"
              />
            )}
            <h2
              className={
                fixedOccasion
                  ? "design-carousel-card-title"
                  : "design-carousel-card-title pr-10"
              }
            >
              {selected.name}
            </h2>
            {currentId === base.id && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium">
                <Check size={14} aria-hidden="true" />
                Current design
              </p>
            )}
            <p className="design-gallery-lead mt-1.5">{selected.description}</p>
            {!fixedOccasion && (
              <CoverArtPicker
                base={base}
                selected={selected}
                onChange={(id) => setChoices((s) => ({ ...s, [base.id]: id }))}
              />
            )}
            <div className="design-carousel-actions mt-5 flex flex-wrap gap-2.5">
              <Button
                variant="ink"
                size="sm"
                className="px-5"
                onClick={() => selectDesign(selected)}
                aria-label={`Use ${selected.name}`}
              >
                Use this design
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="px-4"
                onClick={() => setPreview(selected)}
              >
                <Eye />
                Preview design
              </Button>
              {onLook && LOOK_KITS[base.id] && (
                <Button
                  variant="outline"
                  size="sm"
                  className="px-4"
                  onClick={() => onLook(selected)}
                  aria-label={`Change the look to ${selected.name}`}
                >
                  <Palette />
                  Change look only
                </Button>
              )}
            </div>
          </article>
        </section>
      ) : (
        <p role="status">{ready ? "No designs for this occasion." : "Loading designs..."}</p>
      )}
      <TemplateFlipDialog
        template={preview}
        backLabel={fixedOccasion ? "Close preview" : "Back to themes"}
        onClose={() => setPreview(null)}
        onSelect={(t) => {
          setPreview(null);
          selectDesign(t);
        }}
      />
    </section>
  );
}
