import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { loadLocalDraft, startNewDraft } from "@/lib/book/local-draft";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { withCoverArt, type DesignTemplate } from "@/lib/book/design-templates";
import { BOOK_THEMES, getBookTheme, themeForTemplate } from "@/lib/book/themes";
import { sampleImages, StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import { StudioPageView } from "@/components/book/StudioBook";
import { LazyMount } from "@/components/site/LazyMount";
import { TemplateFlipDialog } from "@/components/site/TemplateFlipDialog";
import { sampleCardPages } from "@/components/site/sample-design";
import { STUDIO_ORDER_SIZES } from "@/lib/book/cloud-save";
import { PRODUCT_CHOICE_KEY } from "@/lib/shop";
import { parseStoredChoice, resolveChoice } from "@/lib/order-choice";
import { cn } from "@/lib/utils";
import { BTN_FLAT, BTN_INK } from "@/components/site/layout";
import { catalogTemplates } from "@/lib/book/template-catalog";
import { useTemplateCatalog } from "@/lib/book/template-catalog-client";
import { SuggestButton } from "@/components/site/SuggestButton";

const STYLES = { editorial: "Editorial", linen: "Linen look", photo: "Full photo", minimal: "Minimal" } as const;
type StyleFilter = keyof typeof STYLES;

export const Route = createFileRoute("/themes")({
  validateSearch: (s: Record<string, unknown>): { occasion?: string; style?: StyleFilter; size?: string; finish?: string } => ({
    ...(typeof s["occasion"] === "string" ? { occasion: s["occasion"] } : {}),
    ...(typeof s["style"] === "string" && Object.hasOwn(STYLES, s["style"]) ? { style: s["style"] as StyleFilter } : {}),
    ...(typeof s["size"] === "string" ? { size: s["size"] } : {}),
    ...(typeof s["finish"] === "string" ? { finish: s["finish"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Choose a theme | Goodness Bindery" },
      { name: "description", content: "Pick a theme for your photo book, or start from a blank book." },
    ],
  }),
  component: ThemePicker,
});

/** The id to link to for a template. A cover art choice links with the id that design had before, which opens the same cover. */
const linkIdFor = (t: DesignTemplate) => (t.activeArt && t.coverArt?.find((a) => a.id === t.activeArt)?.linkId) || t.id;

/** A small sample spread drawn with the real page renderer, the template's colours and its own sample pictures. */
function SampleSpread({ template, flip }: { template: DesignTemplate; flip?: boolean }) {
  const images = sampleImages(template);
  const pages = sampleCardPages(template).slice(flip ? 2 : 0, flip ? 4 : 2);
  return (
    <div className="studio-open-book pointer-events-none">
      {pages.map((page) => <StudioPageView key={page.id} palette={template.palette} font={template.cover.font} page={page} images={images} />)}
    </div>
  );
}

function ThemePicker() {
  const search = Route.useSearch();
  const { catalog, ready: templatesReady } = useTemplateCatalog();
  const navigate = useNavigate();
  const themeId = getBookTheme(search.occasion)?.id ?? "all";
  const selectOccasion = (id: string) => {
    const { occasion: _occasion, ...rest } = search;
    void navigate({ to: "/themes", replace: true, search: id === "all" ? rest : { ...rest, occasion: id } });
  };
  const selectStyle = (id: string) => {
    const { style: _style, ...rest } = search;
    void navigate({ to: "/themes", replace: true, search: Object.hasOwn(STYLES, id) ? { ...rest, style: id as StyleFilter } : rest });
  };
  const [draft, setDraft] = useState<{ title: string } | null>(null);
  const [pending, setPending] = useState<{ label: string; go: () => void } | null>(null);
  const [flipTemplate, setFlipTemplate] = useState<DesignTemplate | null>(null);
  // The cover art picked on a travel card (template id to art id). A card without a choice shows its own cover.
  const [art, setArt] = useState<Record<string, string | undefined>>({});
  // Size and finish in the link win over the stored choice. Valid ones are kept so the order step shows them.
  useEffect(() => {
    if (!search.size && !search.finish) return;
    try {
      const stored = parseStoredChoice(localStorage.getItem(PRODUCT_CHOICE_KEY));
      const r = resolveChoice({ url: search, stored, orderable: STUDIO_ORDER_SIZES });
      localStorage.setItem(PRODUCT_CHOICE_KEY, JSON.stringify({ ...stored, size: r.size, finish: r.finish }));
    } catch { /* storage unavailable: the order step uses its defaults */ }
  }, [search]);
  useEffect(() => {
    loadLocalDraft()
      .then((d) => { if (d?.studio) setDraft({ title: d.studio.front.title || d.title || "Untitled book" }); })
      .catch(() => undefined);
  }, []);
  // A book in progress is put away in My books (never replaced) after asking, using an in-page dialog.
  const guard = (label: string, go: () => void) => (draft ? setPending({ label, go }) : go());
  const theme = getBookTheme(themeId);
  const templates = (templatesReady ? catalogTemplates(catalog, theme) : []).filter((t) => !search.style || t.cover.style === search.style).map((t) => (art[t.id] && withCoverArt(t, art[t.id]!)) || t);

  function choose(t: DesignTemplate) {
    const owner = theme ?? getBookTheme(catalog[t.id]?.themeIds[0]) ?? themeForTemplate(t.id);
    if (!owner) return;
    guard(t.name, () => void navigate({ to: "/create", search: { occasion: owner.id, template: linkIdFor(t), fresh: true } }));
  }

  const categories = [{ id: "all", name: "All occasions" }, ...BOOK_THEMES.map((b) => ({ id: b.id, name: b.name }))];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
        <Logo />
        <h1 className="sr-only font-display text-2xl sm:not-sr-only sm:border-l sm:border-border sm:pl-3">Templates</h1>
        <Button asChild variant="ghost" size="sm" className={cn("ml-auto", BTN_FLAT)}>
          <Link to="/shop"><ArrowLeft />Back to shop</Link>
        </Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-y-auto bg-background p-4 md:p-8">
          <div className="mb-7 flex flex-wrap items-end gap-3">
            <div className="w-full">
              <h2 className="font-display text-4xl md:text-5xl">Find your starting point</h2>
              <p className="mt-2 text-muted-foreground">Preview a few pages before choosing a design.</p>
              <p aria-live="polite" className="mt-0.5 text-sm text-muted-foreground">
                {templatesReady ? `${templates.length} ${templates.length === 1 ? "design" : "designs"}` : "Loading designs"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="theme-occasion" className="text-sm font-medium">Occasion</label>
              <select
                id="theme-occasion"
                value={themeId}
                onChange={(event) => selectOccasion(event.currentTarget.value)}
                className="min-h-11 max-w-[62vw] rounded border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              Style
              <select value={search.style ?? ""} onChange={(event) => selectStyle(event.currentTarget.value)}
                className="min-h-11 rounded border border-border bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring">
                <option value="">All styles</option>
                {Object.entries(STYLES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            {(theme || search.style) && (
              <div className="flex w-full flex-wrap items-center gap-2" role="group" aria-label="Active filters">
                {theme && <button type="button" aria-label={"Remove occasion: " + theme.name} onClick={() => selectOccasion("all")} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring">{theme.name}<X aria-hidden="true" className="size-4" /></button>}
                {search.style && <button type="button" aria-label={"Remove style: " + STYLES[search.style]} onClick={() => selectStyle("")} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring">{STYLES[search.style]}<X aria-hidden="true" className="size-4" /></button>}
              </div>
            )}
          </div>
          {draft && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-border bg-card px-4 py-3">
              <p className="text-sm">You have a book in progress: <strong>{draft.title}</strong></p>
              <Button asChild size="sm" className={`${BTN_FLAT} ${BTN_INK}`}><Link to="/create" search={{}}>Continue editing</Link></Button>
            </div>
          )}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {templatesReady && !templates.length && <p className="col-span-full rounded border border-border bg-card p-4">No designs match those filters. Remove a filter to see more designs.</p>}
            {templates.map((t) => (
              <article key={t.id} className="min-w-0">
                <LazyMount className="aspect-[9/5] w-full rounded border border-border bg-card px-3" minHeight={0}>
                  <div className="grid h-full min-w-0 grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-center gap-4">
                    <div role="img" aria-label={`${t.name} front cover`} className="theme-card-cover pointer-events-none"><StudioTemplatePreview template={t} /></div>
                    <div role="img" aria-label={`${t.name} sample inside pages`} className="space-y-3">
                      <SampleSpread template={t} />
                      <SampleSpread template={t} flip />
                    </div>
                  </div>
                </LazyMount>
                <div className="mt-4 flex flex-wrap items-start justify-between gap-x-3 gap-y-3">
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="text-xs uppercase tracking-wide text-primary">{t.category}</p>
                    <h2 className="mt-0.5 text-2xl leading-tight">{t.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
                    {t.coverArt && (
                      <div role="group" aria-label={`${t.name} cover art`} className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 text-xs text-muted-foreground">Cover art</span>
                        {[{ id: undefined, label: "Photo" }, ...t.coverArt].map((a) => (
                          <button key={a.id ?? "photo"} type="button" aria-pressed={t.activeArt === a.id} onClick={() => setArt((s) => ({ ...s, [t.id]: a.id }))}
                            className={cn("min-h-9 rounded-[4px] border px-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", t.activeArt === a.id ? "border-foreground bg-foreground text-background" : "border-border hover:bg-secondary")}>{a.label}</button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" className={BTN_FLAT} aria-label={`Flip through ${t.name}`} onClick={() => setFlipTemplate(t)}><BookOpen aria-hidden="true" />Preview layout</Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8 border-t border-border pt-4">
            <Button variant="ghost" className={BTN_FLAT} onClick={() => guard("a blank book", () => void navigate({ to: "/create", search: { blank: true } }))}>Start from blank</Button>
          </div>
          <div className="mt-4"><SuggestButton label="Missing a theme or style?" panel="Themes page" kind="template" /></div>
        </main>
      </div>
      <TemplateFlipDialog template={flipTemplate} onClose={() => setFlipTemplate(null)} onSelect={(t) => { setFlipTemplate(null); choose(t); }} />
      <AlertDialog open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new book?</AlertDialogTitle>
            <AlertDialogDescription>
              "{draft?.title}" is kept in My books (in the editor) so you can come back to it. Starting {pending?.label} opens a new book.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep working on it</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const go = pending?.go; void startNewDraft().catch(() => undefined).then(() => go?.()); }}>Start new book</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
