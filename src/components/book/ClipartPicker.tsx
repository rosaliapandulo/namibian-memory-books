import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { NamibiaClipart } from "./NamibiaClipart";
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
const clipartStyleOf = (id: string): Exclude<ClipartStyleFilter, "all"> | "legacy" => id.startsWith("open-") ? "open" : id.startsWith("st-") ? "sticker" : id.startsWith("wc-") ? "watercolour" : "legacy";

/** Clip-art chooser shared by the cover and interior-page panels. */
export function ClipartPicker({ current, onPick, themeId }: { current?: string | undefined; onPick: (d: CoverDecoration) => void; themeId?: string | undefined }) {
  const [query, setQuery] = useState("");
  const { pins, recents, addRecent, togglePinned } = usePinsAndRecents("clipart");
  const library = useMemo(() => new Map(searchClipart("", "all").namibia.filter((c) => clipartStyleOf(c.id) !== "legacy").map((c) => [c.id as string, c])), []);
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
  const artwork = searched.namibia.filter((c) => library.has(c.id) && (artStyle === "all" || clipartStyleOf(c.id) === artStyle));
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
  return <div className="space-y-3">
    <input type="search" aria-label="Search clip art" placeholder="Search clip art" value={query} onChange={(e) => setQuery(e.target.value)}
      className="touch-target h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground" />
    <QuickRow pinned={quick(pins)} recent={quick(recentsShown(recents, (id) => library.has(id)))} />
    <CollapsibleSection id="clipart-categories" title="Categories" summary={`Showing: ${[searching ? "every category" : categoryName, artStyle !== "all" ? styleName : ""].filter(Boolean).join(", ")}`}><div role="group" aria-label="Clip art categories" className="flex flex-wrap gap-1.5">
      {CLIPART_CATEGORIES.map((c) => <button key={c.id} type="button" aria-pressed={!searching && category === c.id} onClick={() => { setQuery(""); setCategory(c.id); setArtStyle("all"); }}
        className={cn("touch-target rounded-sm border px-3 py-1 text-xs", category === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-foreground/40")}>{c.name}</button>)}
    </div></CollapsibleSection>
    <CollapsibleSection id="clipart-styles" title="Art styles" summary={`Showing: ${styleName}`}><div role="group" aria-label="Clip art styles" className="flex flex-wrap gap-1.5">
      {CLIPART_STYLES.map((st) => <button key={st.id} type="button" aria-pressed={artStyle === st.id} onClick={() => { setArtStyle(st.id); if (st.id === "open") setCategory("all"); }}
        className={cn("touch-target rounded-md border px-2.5 py-1 text-xs", artStyle === st.id ? "border-foreground bg-secondary font-medium text-foreground" : "border-border text-muted-foreground hover:border-foreground/40")}>{st.name}</button>)}
    </div></CollapsibleSection>
    {!!found.namibia.length && <div className="grid grid-cols-2 gap-2">{found.namibia.slice(0, visible).map((c) => <div key={c.id} className="relative min-w-0"><PinStar name={`${c.name} clip art`} pressed={pins.includes(c.id)} onToggle={() => togglePinned(c.id)} /><button type="button" aria-label={`${c.name} clip art`} aria-pressed={current === c.id} title={c.name}
      className={cn("flex w-full min-w-0 flex-col items-center gap-1 rounded-md border bg-card p-1.5 transition-colors hover:border-foreground/40", current === c.id ? "border-primary ring-2 ring-primary" : "border-border")} onClick={() => pick(c.id)}>
      <span className="flex aspect-square w-full items-center justify-center rounded-sm border border-border/60 bg-muted text-foreground"><NamibiaClipart id={c.id} className="size-[76px]" /></span>
      <span className="line-clamp-2 w-full whitespace-normal text-center text-xs leading-tight text-muted-foreground">{c.name}</span></button></div>)}</div>}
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
