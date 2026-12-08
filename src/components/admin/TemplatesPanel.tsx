import { useEffect, useMemo, useRef, useState } from "react";
import { StudioPageView } from "@/components/book/StudioBook";
import { buildSampleDesign } from "@/components/site/sample-design";
import { Plus, Search } from "lucide-react";
import { StudioTemplatePreview } from "@/components/site/StudioTemplatePreview";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DESIGN_TEMPLATES } from "@/lib/book/design-templates";
import { BOOK_THEMES } from "@/lib/book/themes";
import { LAYOUTS } from "@/lib/book/layouts";
import { catalogIds, catalogTemplate, defaultsFor, type CatalogChange, type TemplateCatalog, type TemplateFields } from "@/lib/book/template-catalog";
import { fetchTemplateCatalog, publishTemplate } from "@/lib/book/template-catalog-client";
import { useUnsavedGuard } from "@/lib/admin/unsaved-guard";

const control = "min-h-11 w-full rounded-[4px] border border-input bg-background px-3";

const DRAFT_PREFIX = "nmb:admin-template-draft:v1:";
type LocalDraft = { id: string; fields: TemplateFields };

function makeDraftId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 15) | 64;
  bytes[8] = (bytes[8]! & 63) | 128;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

function readDraft(key: string): LocalDraft | undefined {
  try {
    const raw = localStorage.getItem(DRAFT_PREFIX + key);
    const parsed = raw ? JSON.parse(raw) as LocalDraft : undefined;
    return parsed?.id && parsed.fields && typeof parsed.fields.coverTitle === "string" &&
      Array.isArray(parsed.fields.themeIds) ? parsed : undefined;
  } catch { return undefined; }
}

export default function TemplatesPanel({ demo = false }: { demo?: boolean }) {
  const [localDraft, setLocalDraft] = useState<LocalDraft>();
  const [draftId, setDraftId] = useState("");
  const [mode, setMode] = useState<"cover" | "pages">("pages");
  const [spread, setSpread] = useState(0);
  const [layoutSelected, setLayoutSelected] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [review, setReview] = useState(false);
  const draftKey = (id: string) => (demo ? "demo:" : "admin:") + (id || "new");
  const [catalog, setCatalog] = useState<TemplateCatalog>();
  const [selected, setSelected] = useState("");
  const [form, setForm] = useState<TemplateFields>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [visibility, setVisibility] = useState<"all" | "available" | "removed">("all");
  const editor = useRef<HTMLHeadingElement>(null);
  const original = DESIGN_TEMPLATES.find((t) => t.id === selected);
  const stored = catalog?.[selected];
  const saved = stored ?? (original ? defaultsFor(original) : undefined);
  const dirty = !!form && JSON.stringify(form) !== JSON.stringify(localDraft?.fields ?? saved);
  useUnsavedGuard("templates", dirty);

  useEffect(() => {
    if (demo) { setCatalog({}); return; }
    let current = true;
    void fetchTemplateCatalog().then((value) => { if (current) setCatalog(value); }, (error: Error) => {
      if (current) { setFailed(true); setMessage(error.message); }
    });

  return () => { current = false; };
  }, [demo]);

  const focusEditor = () => requestAnimationFrame(() => editor.current?.focus());
  const resetCanvas = () => { setMode("pages"); setSpread(0); setLayoutSelected(false); setPreviewing(false); setReview(false); };
  const saveDraft = () => {
    if (!form) return;
    try {
      const local = { id: draftId, fields: form };
      localStorage.setItem(DRAFT_PREFIX + draftKey(selected), JSON.stringify(local));
      setLocalDraft(local);
      setFailed(false);
      setMessage("Draft saved in this browser. Published templates are unchanged.");
    } catch {
      setFailed(true);
      setMessage("This browser could not save the draft. Keep this page open to preserve your edits.");
    }
  };
  const pick = (id: string) => {
    if (dirty && !window.confirm("Discard unsaved template changes?")) return;
    const base = DESIGN_TEMPLATES.find((t) => t.id === id);
    const existing = catalog?.[id];
    setSelected(id);
    const draft = readDraft(draftKey(id));
    setLocalDraft(draft);
    setDraftId(id);
    setForm(draft?.fields ?? existing ?? (base ? defaultsFor(base) : undefined));
    resetCanvas();
    focusEditor();
    setMessage("");
  };
  const start = () => {
    if (dirty && !window.confirm("Discard unsaved template changes?")) return;
    const source = DESIGN_TEMPLATES.find((t) => !t.interior);
    if (!source) return;
    setSelected("");
    const draft = readDraft(draftKey(""));
    setLocalDraft(draft);
    setDraftId(draft?.id ?? `custom-${makeDraftId()}`);
    setForm(draft?.fields ?? { ...defaultsFor(source), name: "", coverTitle: "" });
    resetCanvas();
    focusEditor();
    setMessage("");
  };
  const submit = async (change: CatalogChange) => {
    if (demo) return;
    setBusy(true);
    setFailed(false);
    setMessage("");
    try {
      const next = await publishTemplate(change);
      setCatalog(next);
      try { localStorage.removeItem(DRAFT_PREFIX + draftKey(selected)); } catch { /* Published catalog is authoritative. */ }
      setLocalDraft(undefined);
      setReview(false);
      setSelected(change.id);
      setForm(next[change.id] ?? (original ? defaultsFor(original) : undefined));
      setMessage(change.action === "remove" ? "Removed from the theme gallery." : "Published to the theme gallery.");
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Could not save the template.");
    } finally { setBusy(false); }
  };

  const search = query.trim().toLowerCase();
  const tiles = catalog ? catalogIds(catalog).flatMap((id) => {
    const removed = catalog[id] === null;
    const template = removed ? DESIGN_TEMPLATES.find((entry) => entry.id === id) : catalogTemplate(id, catalog);
    if (!template || (visibility === "removed" && !removed) || (visibility === "available" && removed)) return [];
    if (!(template.name + " " + template.category).toLowerCase().includes(search)) return [];
    return [{ id, removed, template }];
  }) : [];
  const previewId = selected || draftId || "custom-preview";
  const preview = form ? catalogTemplate(previewId, { [previewId]: { ...form, coverTitle: form.coverTitle || "Book title" } }) : undefined;

  const sample = useMemo(() => preview ? buildSampleDesign(preview, "preview") : undefined, [preview]);
  const pages = sample?.design.pages ?? [];
  const canEditLayout = !preview?.interior;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div><h2 className="text-4xl">Templates</h2><p className="mt-2 text-muted-foreground">Manage the designs customers can choose for a book.</p></div>
        <Button className="min-h-11" onClick={start} disabled={!catalog || busy}><Plus />New template</Button>
      </header>
      {message && <p role={failed ? "alert" : "status"}>{message}</p>}
      {!catalog && !failed && <p role="status">Loading templates…</p>}
      {form && (
        <form className="space-y-4 rounded-[4px] border border-border bg-card p-5" onSubmit={(event) => {
          event.preventDefault();
          setReview(true);
        }}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div><h3 ref={editor} tabIndex={-1} className="font-display text-3xl">{form.name || "New template"}</h3>
              <p className="text-sm text-muted-foreground">{dirty ? "Draft · Unsaved changes" : localDraft ? "Draft · Saved on this browser" : "Template Studio"}</p></div>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => {
              if (dirty && !window.confirm("Discard unsaved template changes?")) return;
              setSelected("");
              setForm(undefined);
              setMessage("");
            }}>Close editor</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant={mode === "cover" ? "default" : "outline"} aria-pressed={mode === "cover"} onClick={() => setMode("cover")}>Cover</Button>
            <Button type="button" variant={mode === "pages" ? "default" : "outline"} aria-pressed={mode === "pages"} onClick={() => setMode("pages")}>Inside pages</Button>
            <Button type="button" variant="outline" aria-pressed={previewing} onClick={() => setPreviewing(!previewing)}>{previewing ? "Back to editing" : "Customer preview"}</Button>
            {!previewing && <Button type="button" onClick={saveDraft}>Save draft</Button>}
          </div>
          {preview && sample && <div className="grid gap-4 rounded-lg bg-muted p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" aria-label={previewing ? "Customer draft preview" : "Template canvas"}>
            <div className="min-w-0">
              {mode === "cover" ? <div className="mx-auto max-w-60"><StudioTemplatePreview template={preview} /></div> : <>
                <div className="grid grid-cols-2 overflow-hidden rounded-sm bg-card shadow-sm">
                  {pages.slice(spread, spread + 2).map((page, i) => <div key={spread + i} className="min-w-0">
                    <StudioPageView page={page} images={sample.images} palette={sample.design.palette}
                      interactive={!previewing && canEditLayout}
                      onSlotSelect={() => setLayoutSelected(true)} onEmptyClick={() => setLayoutSelected(true)} />
                  </div>)}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Button type="button" variant="outline" disabled={!spread} onClick={() => setSpread(spread - 2)}>Previous</Button>
                  <span className="text-sm" aria-live="polite">Pages {spread + 1}–{Math.min(spread + 2, pages.length)} of {pages.length}</span>
                  <Button type="button" variant="outline" disabled={spread + 2 >= pages.length} onClick={() => setSpread(spread + 2)}>Next</Button>
                </div>
              </>}
            </div>
            {!previewing && <aside className="min-w-0 space-y-3 rounded-md border bg-card p-4">
              {mode === "cover" ? <>
                <h4 className="font-display text-xl">Cover text</h4>
                <Label className="space-y-2">Cover title<Input required maxLength={100} value={form.coverTitle} onChange={(e) => setForm({ ...form, coverTitle: e.target.value })} /></Label>
                <Label className="space-y-2">Cover subtitle<Input maxLength={120} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Label>
              </> : <>
                <h4 className="font-display text-xl">{layoutSelected ? "Photo layout" : "Inside layout"}</h4>
                {canEditLayout ? <Label className="block space-y-2">Default layout for this template
                  <select className={control} value={form.layout} onChange={(e) => setForm({ ...form, layout: e.target.value })}>
                    <option value="">Original page layouts</option>
                    {LAYOUTS.map((layout) => <option key={layout.id} value={layout.id}>{layout.name}</option>)}
                  </select>
                </Label> : <p className="text-sm text-muted-foreground">This template has built-in pages. Individual frame changes are not available here.</p>}
              </>}
            </aside>}
          </div>}
          <fieldset hidden={previewing} disabled={busy || previewing} className="space-y-4">
            {!selected && <Label className="block space-y-2">Starting design
              <select className={control} value={form.baseId} onChange={(e) => {
                const base = DESIGN_TEMPLATES.find((t) => t.id === e.target.value);
                if (base) setForm({ ...defaultsFor(base), name: form.name, coverTitle: form.coverTitle });
              }}>{DESIGN_TEMPLATES.filter((t) => !t.interior).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            </Label>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Label className="space-y-2">Template name<Input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Label>
              <Label className="space-y-2">Cover colour<Input placeholder="Original colour" pattern="#[0-9A-Fa-f]{6}" value={form.coverColour} onChange={(e) => setForm({ ...form, coverColour: e.target.value })} /></Label>
            </div>
            <Label className="space-y-2">Description<Textarea required maxLength={400} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Label>
            <fieldset className="grid gap-2 sm:grid-cols-2">
              <legend className="mb-2 font-medium">Show in these themes</legend>
              {BOOK_THEMES.map((theme) => <Label key={theme.id} className="flex min-h-11 items-center gap-2">
                <input type="checkbox" checked={form.themeIds.includes(theme.id)} onChange={(event) => setForm({
                  ...form, themeIds: event.target.checked ? [...form.themeIds, theme.id] : form.themeIds.filter((id) => id !== theme.id),
                })} />{theme.name}
              </Label>)}
            </fieldset>
          </fieldset>
          <div hidden={previewing} className="flex flex-wrap gap-3">
            <Button type="submit" variant="outline" disabled={previewing || busy || !form.themeIds.length || !form.coverTitle.trim()}>{busy ? "Publishing." : "Review publish"}</Button>
            {!demo && selected && catalog?.[selected] !== null && <Button type="button" variant="outline" disabled={busy} onClick={() => {
              if (window.confirm(`Remove “${form.name}” from the theme gallery? Existing books will be kept.`)) void submit({ action: "remove", id: selected });
            }}>Remove template</Button>}
          </div>
          {review && !previewing && <section className="space-y-3 rounded-md border bg-muted p-4" aria-label="Publish review">
            <h4 className="font-display text-xl">Review publish</h4>
            <p className="text-sm">{demo ? "Publishing is disabled in this local demo." : "Publishing makes this version available to new books. Existing saved books are not rewritten."}</p>
            <dl className="grid gap-1 text-sm">
              <div><dt className="inline font-medium">Name: </dt><dd className="inline">{form.name}</dd></div>
              <div><dt className="inline font-medium">Cover: </dt><dd className="inline">{form.coverTitle}</dd></div>
              <div><dt className="inline font-medium">Layout: </dt><dd className="inline">{LAYOUTS.find((layout) => layout.id === form.layout)?.name ?? "Original page layouts"}</dd></div>
            </dl>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setReview(false)}>Back to draft</Button>
              {!demo && <Button type="button" disabled={busy} onClick={() => {
                if (window.confirm("Publish the reviewed template for new customers?")) void submit({ action: "save", id: draftId, fields: form });
              }}>Confirm publish</Button>}
            </div>
          </section>}
        </form>
      )}
      {catalog && <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
          <label className="relative block w-full sm:max-w-xs">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Search templates" placeholder="Search by name or category" className="min-h-11 pl-9" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <div role="group" aria-label="Template status" className="flex flex-wrap gap-1">
            {(["all", "available", "removed"] as const).map((status) => <Button key={status} className="min-h-11 capitalize"
              variant={visibility === status ? "default" : "ghost"} aria-pressed={visibility === status} onClick={() => setVisibility(status)}>{status}</Button>)}
          </div>
        </div>
        <p aria-live="polite" className="text-sm text-muted-foreground">{tiles.length} {tiles.length === 1 ? "template" : "templates"}</p>
        {tiles.length === 0 && <p className="rounded-sm border border-dashed border-border p-5 text-sm text-muted-foreground">No templates match this view.</p>}
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-4">
          {tiles.map(({ id, removed, template }) => <li key={id} className="min-w-0">
            <button type="button" disabled={busy} aria-pressed={selected === id} onClick={() => pick(id)}
              className="block h-full w-full cursor-pointer overflow-hidden rounded-sm border border-border bg-card text-left hover:border-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-foreground disabled:opacity-60">
              <span className="grid aspect-[4/3] place-items-center overflow-hidden bg-muted p-4">
                <span className="pointer-events-none block w-full max-w-[7rem]"><StudioTemplatePreview template={template} /></span>
              </span>
              <span className="block space-y-1 p-3">
                <span className="block break-words font-medium">{template.name}</span>
                <span className="block text-xs text-muted-foreground">{removed ? "Removed from gallery" : template.category}</span>
              </span>
            </button>
          </li>)}
        </ul>
      </div>}
    </section>
  );
}
