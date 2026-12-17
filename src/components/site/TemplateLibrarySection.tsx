import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { StudioPageView } from "@/components/book/StudioBook";
import { LazyMount } from "@/components/site/LazyMount";
import { Logo } from "@/components/site/Logo";
import { sampleCardPages } from "@/components/site/sample-design";
import { sampleImages, StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import { SuggestButton } from "@/components/site/SuggestButton";
import { TemplateFlipDialog } from "@/components/site/TemplateFlipDialog";
import { PAGE_WIDTH } from "@/components/site/layout";
import "./template-library.css";
import { STUDIO_ORDER_SIZES } from "@/lib/book/cloud-save";
import { templateLinkId, type DesignTemplate } from "@/lib/book/design-templates";
import { loadLocalDraft, startNewDraft } from "@/lib/book/local-draft";
import { catalogTemplates } from "@/lib/book/template-catalog";
import { useTemplateCatalog } from "@/lib/book/template-catalog-client";
import { BOOK_THEMES, getBookTheme, themeForTemplate } from "@/lib/book/themes";
import { parseStoredChoice, resolveChoice } from "@/lib/order-choice";
import { PRODUCT_CHOICE_KEY } from "@/lib/shop";
import { cn } from "@/lib/utils";

export const STYLES = {
  editorial: "Editorial",
  linen: "Linen look",
  photo: "Full photo",
  minimal: "Minimal",
} as const;

export type StyleFilter = keyof typeof STYLES;

export interface TemplateLibrarySectionProps {
  variant: "section" | "page";
  id?: string;
  className?: string;
  occasion?: string;
  style?: StyleFilter;
  onOccasionChange?: (id: string) => void;
  onStyleChange?: (id: string) => void;
  size?: string;
  finish?: string;
}

/** A small sample spread drawn with the real page renderer, the template's colours and its own sample pictures. */
function SampleSpread({ template }: { template: DesignTemplate }) {
  const images = sampleImages(template);
  const pages = sampleCardPages(template).slice(0, 2);
  return (
    <div className="studio-open-book pointer-events-none">
      {pages.map((page) => (
        <StudioPageView
          key={page.id}
          palette={template.palette}
          font={template.cover.font}
          page={page}
          images={images}
        />
      ))}
    </div>
  );
}

export function TemplateLibrarySection({
  variant,
  id,
  className,
  occasion,
  style,
  onOccasionChange,
  onStyleChange,
  size,
  finish,
}: TemplateLibrarySectionProps) {
  const { catalog, ready: templatesReady } = useTemplateCatalog();
  const navigate = useNavigate();

  const [localOccasion, setLocalOccasion] = useState<string>(occasion ?? "all");
  const [localStyle, setLocalStyle] = useState<string>(style ?? "");

  const activeOccasionRaw = onOccasionChange ? occasion : localOccasion;
  const activeStyleRaw = onStyleChange ? style : localStyle;

  const themeId = getBookTheme(activeOccasionRaw)?.id ?? "all";
  const activeStyle: StyleFilter | "" =
    activeStyleRaw && Object.hasOwn(STYLES, activeStyleRaw) ? (activeStyleRaw as StyleFilter) : "";

  const selectOccasion = (nextId: string) => {
    if (onOccasionChange) {
      onOccasionChange(nextId);
    } else {
      setLocalOccasion(nextId);
    }
  };

  const selectStyle = (nextId: string) => {
    if (onStyleChange) {
      onStyleChange(nextId);
    } else {
      setLocalStyle(nextId);
    }
  };

  const [draft, setDraft] = useState<{ title: string } | null>(null);
  const [pending, setPending] = useState<{ label: string; go: () => void } | null>(null);
  const [flipTemplate, setFlipTemplate] = useState<DesignTemplate | null>(null);

  useEffect(() => {
    if (!size && !finish) return;
    try {
      const stored = parseStoredChoice(localStorage.getItem(PRODUCT_CHOICE_KEY));
      const resolved = resolveChoice({
        url: { ...(size ? { size } : {}), ...(finish ? { finish } : {}) },
        stored,
        orderable: STUDIO_ORDER_SIZES,
      });
      localStorage.setItem(
        PRODUCT_CHOICE_KEY,
        JSON.stringify({
          ...stored,
          size: resolved.size,
          ...(resolved.finish ? { finish: resolved.finish } : {}),
        }),
      );
    } catch {
      /* storage unavailable: the order step uses its defaults */
    }
  }, [size, finish]);

  useEffect(() => {
    loadLocalDraft()
      .then((d) => {
        if (d?.studio) setDraft({ title: d.studio.front.title || d.title || "Untitled book" });
      })
      .catch(() => undefined);
  }, []);

  const guard = (label: string, go: () => void) => (draft ? setPending({ label, go }) : go());
  const theme = getBookTheme(themeId);
  const templates = (templatesReady ? catalogTemplates(catalog, theme) : []).filter(
    (t) => !activeStyle || t.cover.style === activeStyle,
  );

  function choose(t: DesignTemplate) {
    const owner = theme ?? getBookTheme(catalog[t.id]?.themeIds[0]) ?? themeForTemplate(t.id);
    if (!owner) return;
    guard(t.name, () => {
      void navigate({
        to: "/create",
        search: { occasion: owner.id, template: templateLinkId(t), fresh: true },
      });
    });
  }

  const categories = [
    { id: "all", name: "All occasions" },
    ...BOOK_THEMES.map((b) => ({ id: b.id, name: b.name })),
  ];

  const headingId = variant === "section" ? "template-library-heading" : undefined;

  const libraryContent = (
    <>
      <div
        data-apple-surface=""
        data-variant={variant}
        className="template-library-filter-bar"
      >
        <div className="w-full">
          <p className="template-library-eyebrow">The template library</p>
          <h2 id={headingId} className="template-library-heading">
            Give your photos a place to start
          </h2>
          <p className="template-library-lead">
            Browse by occasion or cover style. Open any design to turn through its sample pages.
          </p>
          <p aria-live="polite" className="template-library-count">
            {templatesReady
              ? `${templates.length} ${templates.length === 1 ? "design" : "designs"}`
              : "Loading designs"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="theme-occasion" className="template-library-control-label">
            Occasion
          </label>
          <select
            id="theme-occasion"
            value={themeId}
            onChange={(event) => selectOccasion(event.currentTarget.value)}
            className="template-library-select"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <label className="template-library-control-label">
          Style
          <select
            value={activeStyle}
            onChange={(event) => selectStyle(event.currentTarget.value)}
            className="template-library-select"
          >
            <option value="">All styles</option>
            {Object.entries(STYLES).map(([styleId, label]) => (
              <option key={styleId} value={styleId}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {(theme || activeStyle) && (
          <div
            className="flex w-full flex-wrap items-center gap-2"
            role="group"
            aria-label="Active filters"
          >
            {theme && (
              <button
                type="button"
                data-apple-surface=""
                aria-label={"Remove occasion: " + theme.name}
                onClick={() => selectOccasion("all")}
                className="template-library-chip"
              >
                {theme.name}
                <X aria-hidden="true" className="size-4" />
              </button>
            )}
            {activeStyle && (
              <button
                type="button"
                data-apple-surface=""
                aria-label={"Remove style: " + STYLES[activeStyle]}
                onClick={() => selectStyle("")}
                className="template-library-chip"
              >
                {STYLES[activeStyle]}
                <X aria-hidden="true" className="size-4" />
              </button>
            )}
            <button
              type="button"
              data-apple-surface=""
              onClick={() => {
                selectOccasion("all");
                selectStyle("");
              }}
              className="template-library-chip-clear"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {draft && (
        <div data-apple-surface="" className="template-library-draft">
          <p className="text-sm">
            You have a book in progress: <strong>{draft.title}</strong>
          </p>
          <Button asChild size="sm" variant="ink" className="min-h-11 rounded-full px-5">
            <Link to="/create" search={{}}>
              Continue editing
            </Link>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
        {templatesReady && !templates.length && (
          <p className="template-library-empty">
            No designs match those filters. Remove a filter to see more designs.
          </p>
        )}
        {templates.map((t) => (
            <article key={t.id} data-apple-surface="" className="template-library-card">
              <button
                type="button"
                onClick={() => setFlipTemplate(t)}
                aria-label={"Preview layout: " + t.name}
                className="template-library-card-trigger group"
              >
                <LazyMount className="template-library-preview-bay aspect-[5/4]" minHeight={0}>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none grid h-full min-w-0 grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] items-center gap-2 sm:gap-4"
                  >
                    <div className="theme-card-cover self-center">
                      <StudioTemplatePreview template={t} />
                    </div>
                    <div className="space-y-2">
                      <SampleSpread template={t} />
                      <p className="template-library-spread-label">Inside pages</p>
                    </div>
                  </div>
                </LazyMount>
                <div className="template-library-card-body">
                  <p className="template-library-card-category">{t.category}</p>
                  <h3 className="template-library-card-title">{t.name}</h3>
                  <p className="template-library-card-desc">{t.description}</p>
                  <span className="template-library-card-preview-link">
                    <BookOpen aria-hidden="true" className="size-4" />
                    Preview layout
                  </span>
                </div>
              </button>
              <div className="template-library-card-actions">
                <div className="template-library-card-cta">
                  <Button
                    type="button"
                    variant="cta"
                    size="sm"
                    className="min-h-11 rounded-full px-5"
                    onClick={() => choose(t)}
                  >
                    Use this design
                  </Button>
                </div>
              </div>
            </article>
        ))}
      </div>

      <div data-apple-surface="" className="mt-8 border-t border-border pt-5">
        <Button
          type="button"
          variant="outline"
          className="min-h-11 rounded-full px-5"
          onClick={() =>
            guard("a blank book", () => {
              void navigate({ to: "/create", search: { blank: true } });
            })
          }
        >
          Start from blank
        </Button>
      </div>

      <div className="mt-4">
        <SuggestButton
          label="Missing a theme or style?"
          panel={variant === "page" ? "Themes page" : "Template library"}
          kind="template"
        />
      </div>

      <TemplateFlipDialog
        template={flipTemplate}
        backLabel={variant === "section" ? "Close preview" : "Back to themes"}
        onClose={() => setFlipTemplate(null)}
        onSelect={(t) => {
          setFlipTemplate(null);
          choose(t);
        }}
      />

      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new book?</AlertDialogTitle>
            <AlertDialogDescription>
              "{draft?.title}" is kept in My books (in the editor) so you can come back to it.
              Starting {pending?.label} opens a new book.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep working on it</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const go = pending?.go;
                void startNewDraft()
                  .catch(() => undefined)
                  .then(() => go?.());
              }}
            >
              Start new book
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );

  if (variant === "section") {
    return (
      <section
        id={id}
        data-section
        aria-labelledby="template-library-heading"
        className={cn("template-library border-t border-border bg-secondary/20 py-8 md:py-12", className)}
      >
        <div className={PAGE_WIDTH}>{libraryContent}</div>
      </section>
    );
  }

  return (
    <div className={cn("template-library fixed inset-0 z-50 flex flex-col bg-background", className)}>
      <header className="template-library-page-header" data-apple-surface="">
        <Logo />
        <h1 className="template-library-page-title sr-only sm:not-sr-only sm:border-l sm:border-border sm:pl-3">
          Templates
        </h1>
        <Button asChild variant="ghost" size="sm" className="ml-auto min-h-11 rounded-full px-4">
          <Link to="/shop">
            <ArrowLeft aria-hidden="true" />
            Back to shop
          </Link>
        </Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-y-auto bg-background px-4 pb-10 md:px-8">
          <div className="mx-auto max-w-7xl">{libraryContent}</div>
        </main>
      </div>
    </div>
  );
}
