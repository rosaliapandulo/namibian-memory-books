import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Menu, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { loadLocalDraft } from "@/lib/book/local-draft";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { DESIGN_TEMPLATES, type DesignTemplate } from "@/lib/book/design-templates";
import { BOOK_THEMES, getBookTheme, getThemeTemplates, themeForTemplate } from "@/lib/book/themes";
import { sampleImages, StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import { StudioPageView } from "@/components/book/StudioBook";
import { LazyMount } from "@/components/site/LazyMount";
import { newStudioPage } from "@/lib/book/studio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/themes")({
  validateSearch: (s: Record<string, unknown>): { occasion?: string } =>
    typeof s["occasion"] === "string" ? { occasion: s["occasion"] } : {},
  head: () => ({
    meta: [
      { title: "Choose a theme — Namibian Memory Books" },
      { name: "description", content: "Pick a theme for your photo book, or start from a blank book." },
    ],
  }),
  component: ThemePicker,
});

/** A small sample spread drawn with the real page renderer, the template's colours and placeholder art. */
function SampleSpread({ template, flip }: { template: DesignTemplate; flip?: boolean }) {
  const images = sampleImages(template);
  const layouts = template.layouts.length ? template.layouts : (["full", "two-rows"] as const);
  const pages = [0, 1].map((i) => {
    const layout = layouts[(i + (flip ? 2 : 0)) % layouts.length]!;
    return { ...newStudioPage(layout, ["s1", "s2", "s3", "s4"].slice(i, i + 3)), text: i === 0 ? template.sampleCaption : "" };
  });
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
  useEffect(() => {
    loadLocalDraft()
      .then((d) => { if (d?.studio) setDraft({ title: d.studio.front.title || d.title || "Untitled book" }); })
      .catch(() => undefined);
  }, []);
  // A draft in progress is never replaced without asking, using an in-page dialog.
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
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Theme categories" onClick={() => setMenuOpen(!menuOpen)}><Menu /></Button>
        <Logo />
        <span className="hidden text-sm text-muted-foreground sm:inline">Select a theme</span>
        <Button asChild variant="ghost" size="sm" className="ml-auto">
          <Link to="/shop"><ArrowLeft />Back to shop</Link>
        </Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className={cn("w-60 shrink-0 overflow-y-auto border-r border-border bg-card p-3", menuOpen ? "absolute inset-y-14 left-0 z-10 shadow-lift" : "hidden md:block")}>
          <nav aria-label="Theme categories" className="space-y-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => { setThemeId(c.id); setMenuOpen(false); }}
                aria-current={themeId === c.id}
                className={cn("w-full rounded-md px-3 py-2.5 text-left text-sm", themeId === c.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}
              >
                {c.name}
              </button>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto bg-secondary/40 p-4 md:p-6">
          {draft && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/30 bg-card px-4 py-3">
              <p className="text-sm">You have a book in progress: <strong>{draft.title}</strong></p>
              <Button asChild size="sm"><Link to="/create" search={{}}>Continue editing</Link></Button>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="flex flex-col rounded-md bg-card p-4 shadow-soft">
              <div className="grid flex-1 grid-cols-[1fr_1.1fr] items-center gap-4">
                <div className="flex aspect-square items-center justify-center rounded-sm border border-dashed border-border bg-background">
                  <Plus className="size-8 text-muted-foreground" />
                </div>
                <div className="space-y-3">
                  {[0, 1].map((i) => <div key={i} className="aspect-[2/1] rounded-sm border border-border bg-background shadow-soft" />)}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <div><h2 className="font-sans text-sm font-medium">Blank book</h2><p className="text-xs text-muted-foreground">Design your own from scratch</p></div>
                <Button variant="secondary" onClick={() => guard("a blank book", () => void navigate({ to: "/create", search: { blank: true } }))}>Select</Button>
              </div>
            </article>
            {templates.map((t) => (
              <article key={t.id} className="flex flex-col rounded-md bg-card p-4 shadow-soft">
                <LazyMount className="flex-1" minHeight={260}>
                  <div className="grid grid-cols-[1fr_1.1fr] items-center gap-4">
                    <div className="pointer-events-none"><StudioTemplatePreview template={t} /></div>
                    <div className="space-y-3">
                      <SampleSpread template={t} />
                      <SampleSpread template={t} flip />
                    </div>
                  </div>
                </LazyMount>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="min-w-0"><h2 className="truncate font-sans text-sm font-medium">{t.name}</h2><p className="truncate text-xs text-muted-foreground">{t.description}</p></div>
                  <Button variant="secondary" onClick={() => choose(t)}>Select</Button>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
      <AlertDialog open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new book?</AlertDialogTitle>
            <AlertDialogDescription>
              Starting {pending?.label} replaces the cover and pages of "{draft?.title}". Your uploaded photos are kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep my book</AlertDialogCancel>
            <AlertDialogAction onClick={() => pending?.go()}>Start new book</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new book?</AlertDialogTitle>
            <AlertDialogDescription>
              Starting {pending?.label} replaces the cover and pages of "{draft?.title}". Your uploaded photos are kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep my book</AlertDialogCancel>
            <AlertDialogAction onClick={() => pending?.go()}>Start new book</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
