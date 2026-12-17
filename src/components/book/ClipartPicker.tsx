import type { LibraryAsset } from "@/lib/book/asset-library";
import { useBookAssets } from "@/lib/book/asset-library-client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown, Search } from "lucide-react";
import "./clipart-picker.css";
import { NamibiaClipart } from "./NamibiaClipart";
import { DragSource } from "./WorktableDrag";
import { CLIPART_CATEGORIES, clipartCategoryForTheme, searchClipart, type ClipartCategory, type CoverDecoration } from "@/lib/book/studio";
import { cn } from "@/lib/utils";
import { SuggestButton } from "@/components/site/SuggestButton";
import { PinStar } from "./PinStar";
import { QuickRow, type QuickItem } from "./QuickRow";
import { CollapsibleSection } from "./CollapsibleSection";
import { usePinsAndRecents } from "@/lib/prefs/personal-hooks";
import { recentsShown } from "@/lib/prefs/personal";

/** How many clip art pictures are drawn at first, and added each time the end of the list scrolls into view. */
export const CLIPART_PAGE = 30;

/** Art style of a clip art piece, read from its id prefix. */
const CLIPART_STYLES = [{ id: "all", name: "All styles" }, { id: "sticker", name: "Sticker" }, { id: "watercolour", name: "Watercolour" }, { id: "open", name: "Open source" }] as const;
type ClipartStyleFilter = (typeof CLIPART_STYLES)[number]["id"];
const clipartStyleOf = (id: string): Exclude<ClipartStyleFilter, "all"> | undefined => id.startsWith("open-") ? "open" : id.startsWith("st-") ? "sticker" : id.startsWith("wc-") ? "watercolour" : undefined;

type PickerProps = { current?: string | undefined; onPick: (d: CoverDecoration) => void; themeId?: string | undefined };
export function ManagedClipartPicker(props: PickerProps) {
  const assets = useBookAssets();
  return <ClipartPicker {...props} managed={assets.data} />;
}

/** Clip-art chooser shared by the cover and interior-page panels. */
export function ClipartPicker({ current, onPick, themeId, managed }: PickerProps & { managed?: LibraryAsset[] | undefined }) {
  const [query, setQuery] = useState("");
  const { pins, recents, addRecent, togglePinned } = usePinsAndRecents("clipart");
  const library = useMemo(() => {
    const edits = new Map(managed?.map(asset => [asset.id, asset]));
    return new Map(searchClipart("", "all").namibia.flatMap(c => {
      const edit = edits.get("art-" + c.id);
      const visible = edit ? !edit.archived && !edit.removed && !edit.revision : c.category === "kids" || !!clipartStyleOf(c.id);
      return visible ? [[c.id as string, { ...c, name: edit?.title ?? c.name }] as const] : [];
    }));
  }, [managed]);
  // A recent is saved when a picture is really placed, never on hover.
  const pick = (id: CoverDecoration) => { if (library.has(id)) addRecent(id); onPick(id); };
  const quick = (ids: string[]): QuickItem[] => ids.flatMap((id) => { const c = library.get(id); return c ? [{ id, label: `${c.name} clip art`, onUse: () => pick(c.id), content: <NamibiaClipart id={c.id} className="size-10" /> }] : []; });
  // Opens on the category that matches the book's theme (baby, wedding, travel...); "All" is one tap away.
  const [category, setCategory] = useState<ClipartCategory>(clipartCategoryForTheme(themeId));
  const [artStyle, setArtStyle] = useState<ClipartStyleFilter>("all");
  // Typing a search looks in every category, so a chip left selected never hides what the customer asked for.
  const searching = query.trim().length > 0;
  // Open-source work is a separate library across themes, so its filter should find it from any category.
  const searched = searchClipart(query, searching || artStyle === "open" ? "all" : category);
  const matches = new Set(searched.namibia.map(c => c.id));
  const artwork = [...library.values()].filter(c =>
    (matches.has(c.id) || (searching && c.name.toLowerCase().includes(query.trim().toLowerCase()))) &&
    (artStyle === "all" || clipartStyleOf(c.id) === artStyle));
  const rank = (id: string) => id.startsWith("wc-") ? 0 : id.startsWith("open-") ? 1 : 2;
  const found = { ...searched, namibia: artwork.sort((a, b) => rank(a.id) - rank(b.id)) };
  const categoryName = CLIPART_CATEGORIES.find((c) => c.id === category)?.name ?? "All";
  const styleName = CLIPART_STYLES.find((st) => st.id === artStyle)?.name ?? "All styles";
  const empty = !found.namibia.length && !found.shapes.length;
  // Draw a screenful of pictures first and more as the customer scrolls: hundreds of SVGs at once make the panel slow to open.
  const filterKey = `${query}|${category}|${artStyle}`;
  const [visible, setVisible] = useState(CLIPART_PAGE);
  useEffect(() => { setVisible(CLIPART_PAGE); }, [filterKey]);
  const end = useRef<HTMLDivElement>(null);
  const hasMore = visible < found.namibia.length;
  useEffect(() => {
    const node = end.current;
    if (!node || !hasMore) return;
    if (typeof IntersectionObserver === "undefined") { setVisible(found.namibia.length); return; }
    const watcher = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) setVisible((v) => v + CLIPART_PAGE); }, { rootMargin: "240px" });
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [hasMore, visible, found.namibia.length]);
  return <div className="clipart-gallery">
    <div className="clipart-gallery-intro">
      <div>
        <p className="clipart-gallery-kicker">The studio collection</p>
        <h3 className="clipart-gallery-title">Clip Art Gallery</h3>
        <p className="clipart-gallery-desc">Find a little detail for your story.</p>
      </div>
      <div className="clipart-gallery-collage" aria-hidden="true">
        <span className="clipart-gallery-swatch"><NamibiaClipart id="wc-wed-bouquet" /></span>
        <span className="clipart-gallery-swatch"><NamibiaClipart id="wc-trv-balloon" /></span>
      </div>
    </div>
    <div className="clipart-gallery-search">
      <Search aria-hidden="true" className="size-4 text-muted-foreground" />
      <input type="search" aria-label="Search clip art" placeholder="Search clip art" value={query} onChange={(e) => setQuery(e.target.value)}
        className="touch-target h-11 w-full rounded-sm border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground" />
    </div>
    <QuickRow pinned={quick(pins)} recent={quick(recentsShown(recents, (id) => library.has(id)))} />
    <details className="clipart-gallery-filters">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-sm px-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-ring">
        <span>Filters</span><span className="clipart-gallery-filter-caption">{searching ? "Every category" : categoryName} · {styleName}</span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0" />
      </summary>
    <CollapsibleSection id="clipart-categories" title="Categories" summary={`Showing: ${[searching ? "every category" : categoryName, artStyle !== "all" ? styleName : ""].filter(Boolean).join(", ")}`}><div role="group" aria-label="Clip art categories" className="flex flex-wrap gap-1.5">
      {CLIPART_CATEGORIES.filter((c) => c.id !== "memorial").map((c) => <button key={c.id} type="button" aria-pressed={!searching && category === c.id} onClick={() => { setQuery(""); setCategory(c.id); setArtStyle("all"); }}
        className={cn("touch-target min-w-11 rounded-sm border px-3 py-1 text-xs", !searching && category === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-foreground/40")}>{c.name}</button>)}
    </div></CollapsibleSection>
    <CollapsibleSection id="clipart-styles" title="Art styles" summary={`Showing: ${styleName}`}><div role="group" aria-label="Clip art styles" className="flex flex-wrap gap-1.5">
      {CLIPART_STYLES.map((st) => <button key={st.id} type="button" aria-pressed={artStyle === st.id} onClick={() => { setArtStyle(st.id); if (st.id === "open") setCategory("all"); }}
        className={cn("touch-target rounded-md border px-2.5 py-1 text-xs", artStyle === st.id ? "border-foreground bg-secondary font-medium text-foreground" : "border-border text-muted-foreground hover:border-foreground/40")}>{st.name}</button>)}
    </div></CollapsibleSection>
    </details>
    {!!found.namibia.length && <div className="clipart-gallery-summary">
      <h3 className="clipart-gallery-heading">{searching ? "Search results" : category === "all" ? "Browse artwork" : categoryName}</h3>
      <p className="clipart-gallery-count">{found.namibia.length} {found.namibia.length === 1 ? "piece" : "pieces"}</p>
    </div>}
    {!!found.namibia.length && <div className="clipart-tiles">{found.namibia.slice(0, visible).map((c) => {
      const selected = current === c.id;
      const style = clipartStyleOf(c.id);
      const label = CLIPART_STYLES.find((st) => st.id === style)?.name;
      return <div key={c.id} className="relative min-w-0">
        <PinStar className="mr-1.5 mt-1.5" name={`${c.name} clip art`} pressed={pins.includes(c.id)} onToggle={() => togglePinned(c.id)} />
        <DragSource data={{ art: c.id }}><button type="button" aria-label={`${c.name} clip art`} aria-pressed={selected} title={c.name} data-art-style={style}
          className="clipart-tile focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" onClick={() => pick(c.id)}>
          <span className="clipart-tile-art">
            <NamibiaClipart id={c.id} />
            {selected && <span className="clipart-tile-check" aria-hidden="true"><Check /></span>}
          </span>
          <span className="clipart-tile-caption">
            <span className="clipart-tile-name">{c.name}</span>
            {label && <span className="clipart-tile-style">{label}</span>}
          </span>
        </button></DragSource>
      </div>;
    })}</div>}
    {hasMore && <div ref={end} aria-hidden="true" className="h-8" />}
    {!!found.shapes.length && <div className="flex flex-wrap gap-2">{found.shapes.map((d) => <Button key={d} size="sm" variant={current === d ? "secondary" : "outline"} aria-pressed={current === d} onClick={() => onPick(d)} className="capitalize">{d}</Button>)}</div>}
    {searching && !empty && <p role="status" className="text-xs text-muted-foreground">Showing matches from every category. Tap a category to browse it.</p>}
    {empty && <div role="status" className="space-y-2 rounded-md border border-border bg-card p-3 text-sm text-muted-foreground">
      {searching ? <p>Nothing matches “{query.trim()}”. Try a place such as Etosha, or a word like tree or heart.</p> : <p>No {CLIPART_CATEGORIES.find((c) => c.id === category)?.name ?? ""} pictures in this art style. Choose All styles to see them.</p>}
      <SuggestButton variant="button" label="Cannot find it? Tell us what you need" panel="Clip art panel" query={query.trim()} kind="clipart" className="w-full" />
    </div>}
    {!empty && <SuggestButton label="Missing a picture? Tell us" panel="Clip art panel" query={query.trim()} kind="clipart" />}
  </div>;
}
