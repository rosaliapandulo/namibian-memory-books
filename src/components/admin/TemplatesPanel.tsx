import { useEffect, useRef, useState } from "react";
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

export default function TemplatesPanel() {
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
  const dirty = !!form && JSON.stringify(form) !== JSON.stringify(saved);
  useUnsavedGuard("templates", dirty);

  useEffect(() => {
    let current = true;
    void fetchTemplateCatalog().then((value) => { if (current) setCatalog(value); }, (error: Error) => {
      if (current) { setFailed(true); setMessage(error.message); }
    });
    return () => { current = false; };
  }, []);

  const focusEditor = () => requestAnimationFrame(() => editor.current?.focus());
  const pick = (id: string) => {
    if (dirty && !window.confirm("Discard unsaved template changes?")) return;
    const base = DESIGN_TEMPLATES.find((t) => t.id === id);
    const existing = catalog?.[id];
    setSelected(id);
    setForm(existing ?? (base ? defaultsFor(base) : undefined));
    focusEditor();
    setMessage("");
  };
  const start = () => {
    if (dirty && !window.confirm("Discard unsaved template changes?")) return;
    const source = DESIGN_TEMPLATES.find((t) => !t.interior);
    if (!source) return;
    setSelected("");
    setForm({ ...defaultsFor(source), name: "", coverTitle: "" });
    focusEditor();
    setMessage("");
  };
  const submit = async (change: CatalogChange) => {
    setBusy(true);
    setFailed(false);
    setMessage("");
    try {
      const next = await publishTemplate(change);
      setCatalog(next);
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
  const previewId = selected || "custom-preview";
  const preview = form ? catalogTemplate(previewId, { [previewId]: { ...form, coverTitle: form.coverTitle || "Book title" } }) : undefined;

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
          void submit({ action: "save", id: selected || `custom-${crypto.randomUUID()}`, fields: form });
        }}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <h3 ref={editor} tabIndex={-1} className="font-display text-3xl">{selected ? "Edit template" : "New template"}</h3>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => {
              if (dirty && !window.confirm("Discard unsaved template changes?")) return;
              setSelected("");
              setForm(undefined);
              setMessage("");
            }}>Close editor</Button>
          </div>
          {preview && <div className="flex flex-wrap items-center gap-4 rounded-sm bg-muted p-4">
            <div className="w-24 shrink-0"><StudioTemplatePreview template={preview} /></div>
            <div><p className="font-display text-xl">Cover preview</p><p className="text-sm text-muted-foreground">Updates as you edit the cover.</p></div>
          </div>}
          <fieldset disabled={busy} className="space-y-4">
            {!selected && <Label className="block space-y-2">Starting design
              <select className={control} value={form.baseId} onChange={(e) => {
                const base = DESIGN_TEMPLATES.find((t) => t.id === e.target.value);
                if (base) setForm({ ...defaultsFor(base), name: form.name, coverTitle: form.coverTitle });
              }}>{DESIGN_TEMPLATES.filter((t) => !t.interior).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            </Label>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Label className="space-y-2">Template name<Input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Label>
              <Label className="space-y-2">Cover title<Input required maxLength={100} value={form.coverTitle} onChange={(e) => setForm({ ...form, coverTitle: e.target.value })} /></Label>
              <Label className="space-y-2">Cover subtitle<Input maxLength={120} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></Label>
              <Label className="space-y-2">Cover colour<Input placeholder="Original colour" pattern="#[0-9A-Fa-f]{6}" value={form.coverColour} onChange={(e) => setForm({ ...form, coverColour: e.target.value })} /></Label>
            </div>
            <Label className="space-y-2">Description<Textarea required maxLength={400} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Label>
            {!original?.interior && <Label className="block space-y-2">Page layout
              <select className={control} value={form.layout} onChange={(e) => setForm({ ...form, layout: e.target.value })}>
                <option value="">Original page layouts</option>
                {LAYOUTS.map((layout) => <option key={layout.id} value={layout.id}>{layout.name}</option>)}
              </select>
            </Label>}
            <fieldset className="grid gap-2 sm:grid-cols-2">
              <legend className="mb-2 font-medium">Show in these themes</legend>
              {BOOK_THEMES.map((theme) => <Label key={theme.id} className="flex min-h-11 items-center gap-2">
                <input type="checkbox" checked={form.themeIds.includes(theme.id)} onChange={(event) => setForm({
                  ...form, themeIds: event.target.checked ? [...form.themeIds, theme.id] : form.themeIds.filter((id) => id !== theme.id),
                })} />{theme.name}
              </Label>)}
            </fieldset>
          </fieldset>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy || !form.themeIds.length}>{busy ? "Saving…" : catalog?.[selected] === null ? "Restore and publish" : "Publish template"}</Button>
            {selected && catalog?.[selected] !== null && <Button type="button" variant="outline" disabled={busy} onClick={() => {
              if (window.confirm(`Remove “${form.name}” from the theme gallery? Existing books will be kept.`)) void submit({ action: "remove", id: selected });
            }}>Remove template</Button>}
          </div>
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
