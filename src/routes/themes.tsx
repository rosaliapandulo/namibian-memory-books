import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Menu, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { loadLocalDraft, startNewDraft } from "@/lib/book/local-draft";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { DESIGN_TEMPLATES, type DesignTemplate } from "@/lib/book/design-templates";
import { BOOK_THEMES, getBookTheme, getThemeTemplates, themeForTemplate } from "@/lib/book/themes";
import { sampleImages, StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import { StudioPageView } from "@/components/book/StudioBook";
import { LazyMount } from "@/components/site/LazyMount";
import { TemplateFlipDialog } from "@/components/site/TemplateFlipDialog";
import { sampleInteriorPages } from "@/components/site/sample-design";
import { STUDIO_ORDER_SIZES } from "@/lib/book/cloud-save";
import { PRODUCT_CHOICE_KEY } from "@/lib/shop";
import { parseStoredChoice, resolveChoice } from "@/lib/order-choice";
import { cn } from "@/lib/utils";
import { BTN_FLAT, BTN_INK } from "@/components/site/layout";

export const Route = createFileRoute("/themes")({
  validateSearch: (s: Record<string, unknown>): { occasion?: string; size?: string; finish?: string } => ({
    ...(typeof s["occasion"] === "string" ? { occasion: s["occasion"] } : {}),
    ...(typeof s["size"] === "string" ? { size: s["size"] } : {}),
    ...(typeof s["finish"] === "string" ? { finish: s["finish"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Choose a theme | Namibian Memory Books" },
      { name: "description", content: "Pick a theme for your photo book, or start from a blank book." },
    ],
  }),
  component: ThemePicker,
});

/** A small sample spread drawn with the real page renderer, the template's colours and placeholder art. */
function SampleSpread({ template, flip }: { template: DesignTemplate; flip?: boolean }) {
  const images = sampleImages(template);
  const pages = sampleInteriorPages(template, 2, flip ? 2 : 0);
  return (
    <div className="studio-open-book pointer-events-none">
      {pages.map((page) => <StudioPageView key={page.id} palette={template.palette} font={template.cover.font} page={page} images={images} />)}
    </div>
  );
}

function ThemePicker() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [themeId, setThemeId] = useState<string>(getBookTheme(search.occasion)?.id ?? "all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [draft, setDraft] = useState<{ title: string } | null>(null);
  const [pending, setPending] = useState<{ label: string; go: () => void } | null>(null);
  const [flipTemplate, setFlipTemplate] = useState<DesignTemplate | null>(null);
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
  const templates = theme ? getThemeTemplates(theme) : DESIGN_TEMPLATES;

  function choose(t: DesignTemplate) {
    const owner = theme && theme.templateIds.includes(t.id) ? theme : themeForTemplate(t.id);
    if (!owner) return;
    guard(t.name, () => void navigate({ to: "/create", search: { occasion: owner.id, template: t.id, fresh: true } }));
  }

  const categories = [{ id: "all", name: "All" }, ...BOOK_THEMES.map((b) => ({ id: b.id, name: b.name }))];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
        <Button variant="ghost" size="icon" className={cn("md:hidden", BTN_FLAT)} aria-label="Theme categories" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Menu /></Button>
        <Logo />
        <h1 className="sr-only font-display text-2xl sm:not-sr-only sm:border-l sm:border-border sm:pl-3">Select a theme</h1>
        <Button asChild variant="ghost" size="sm" className={cn("ml-auto", BTN_FLAT)}>
          <Link to="/shop"><ArrowLeft />Back to shop</Link>
        </Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className={cn("w-60 shrink-0 overflow-y-auto border-r border-border bg-card p-3", menuOpen ? "absolute inset-y-16 left-0 z-10 shadow-lift" : "hidden md:block")}>
          <nav aria-label="Theme categories" className="space-y-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => { setThemeId(c.id); setMenuOpen(false); }}
                aria-current={themeId === c.id}
                className={cn("min-h-11 w-full rounded-[4px] px-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", themeId === c.id ? "bg-foreground text-background" : "hover:bg-secondary")}
              >
                {c.name}
              </button>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto bg-background p-4 md:p-8">
          {draft && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-border bg-card px-4 py-3">
              <p className="text-sm">You have a book in progress: <strong>{draft.title}</strong></p>
              <Button asChild size="sm" className={`${BTN_FLAT} ${BTN_INK}`}><Link to="/create" search={{}}>Continue editing</Link></Button>
            </div>
          )}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <article className="flex flex-col rounded-[4px] border border-border bg-card p-4">
              <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-4">
                <div className="flex aspect-square items-center justify-center rounded-[4px] border border-dashed border-border bg-background">
                  <Plus className="size-8 text-muted-foreground" />
                </div>
                <div className="space-y-3">
                  {[0, 1].map((i) => <div key={i} className="aspect-[2/1] rounded-[4px] border border-border bg-background" />)}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <div><h2 className="text-2xl">Blank book</h2><p className="text-sm text-muted-foreground">Design your own from scratch</p></div>
                <Button variant="outline" className={BTN_FLAT} onClick={() => guard("a blank book", () => void navigate({ to: "/create", search: { blank: true } }))}>Select</Button>
              </div>
            </article>
            {templates.map((t) => (
              <article key={t.id} className="flex flex-col rounded-[4px] border border-border bg-card p-4">
                <LazyMount className="flex-1" minHeight={260}>
                  <div className="grid min-w-0 grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-center gap-4">
                    <div role="img" aria-label={`${t.name} front cover`} className="theme-card-cover pointer-events-none"><StudioTemplatePreview template={t} /></div>
                    <div role="img" aria-label={`${t.name} sample inside pages`} className="space-y-3">
                      <SampleSpread template={t} />
                      <SampleSpread template={t} flip />
                    </div>
                  </div>
                </LazyMount>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="min-w-0"><h2 className="truncate text-2xl">{t.name}</h2><p className="truncate text-sm text-muted-foreground">{t.description}</p></div>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" className={BTN_FLAT} aria-label={`Flip through ${t.name}`} onClick={() => setFlipTemplate(t)}><BookOpen />Flip through</Button>
                    <Button className={`${BTN_FLAT} ${BTN_INK}`} onClick={() => choose(t)}>Select</Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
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
