import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { FlipHorizontal2, Square, AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Copy, Shapes, Check, ChevronLeft, ChevronRight, Eye, Image, LayoutGrid, Minus, Plus, Redo2, Save, ShoppingBag, Smile, Trash2, Type, Undo2, X, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StudioCoverDisplay, StudioCoverView, StudioPageView, type CoverElement } from "./StudioBook";
import { LayoutLibrary } from "./LayoutLibrary";
import { ReorganizePages } from "./ReorganizePages";
import { CoachMarks } from "./CoachMarks";
import { SpineEditor, spineAppearance } from "./SpineEditor";
import { PhotoFrameControls } from "./PhotoFrameControls";
import type { PhotoEditMode } from "./PhotoElement";
import { getLayout } from "@/lib/book/layouts";
import { BookPhotoPicker } from "./BookPhotoPicker";
import { addStudioPhotoAt, autofillStudio, AUTOFILL_STYLES, studioUsedImageIds, type AutofillStyle } from "@/lib/book/studio";
import { studioPageIndex } from "@/lib/book/studio";
import { changeStudioLayout, coverPhotoFrame, updateStudioSlot, defaultCaptionStyle, newStudioPage, placeStudioPhoto, selectStudioCoverStyle, STUDIO_COVER_STYLES, STUDIO_COLOURS, COVER_DECORATIONS, COVER_PATTERNS, addCoverItem, duplicateCoverItem, moveCoverItemLayer, newCoverItem, removeCoverItem, updateCoverItem, type CoverItem, type StudioCover, type StudioDesign } from "@/lib/book/studio";
import { NamibiaClipart } from "./NamibiaClipart";
import { CLIPART_CATEGORIES, clipartCategoryForTheme, isNamibiaClipart, searchClipart, type ClipartCategory, type CoverDecoration } from "@/lib/book/studio";
import { moveItem } from "@/lib/book/local-draft";
const FlipBook = lazy(() => import("./FlipBook").then((m) => ({ default: m.FlipBook })));
import { PHOTO_BORDERS } from "@/lib/book/photo-borders";
import type { CreationPhoto } from "@/lib/book/creation-draft";
import type { BookPageData, CaptionStyle, Crop, LayoutId, RenderImage } from "@/lib/book/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { MAX_PAGES } from "@/lib/catalog";

const CAPTION_COLOUR_SWATCHES: { id: CaptionStyle["colour"]; name: string; value: string }[] = [
  { id: "ink", name: "Ink", value: "var(--studio-dark)" },
  { id: "terracotta", name: "Terracotta", value: "var(--studio-terracotta)" },
  { id: "sage", name: "Sage", value: "var(--studio-sage)" },
  { id: "rose", name: "Rose", value: "var(--studio-rose)" },
  { id: "gold", name: "Gold", value: "var(--gold)" },
];
const CAPTION_EMOJIS: { emoji: string; name: string }[] = [
  { emoji: "❤️", name: "love heart" }, { emoji: "💕", name: "two hearts" }, { emoji: "🥰", name: "smiling with hearts" },
  { emoji: "💍", name: "wedding ring" }, { emoji: "👰", name: "bride" }, { emoji: "🤵", name: "groom" },
  { emoji: "🎂", name: "birthday cake" }, { emoji: "🎉", name: "celebration" }, { emoji: "🎈", name: "balloon" },
  { emoji: "🎁", name: "gift" }, { emoji: "🥂", name: "champagne toast" }, { emoji: "⭐", name: "star" },
  { emoji: "👶", name: "baby" }, { emoji: "🍼", name: "baby bottle" }, { emoji: "👣", name: "baby footprints" },
  { emoji: "👨‍👩‍👧‍👦", name: "family" }, { emoji: "🏠", name: "family home" }, { emoji: "😊", name: "smile" },
  { emoji: "✈️", name: "aeroplane travel" }, { emoji: "🏖️", name: "beach holiday" }, { emoji: "🌍", name: "globe" },
  { emoji: "🌅", name: "sunset" }, { emoji: "🐘", name: "elephant" }, { emoji: "🌻", name: "sunflower" },
  { emoji: "🎓", name: "graduation" }, { emoji: "🏆", name: "trophy" }, { emoji: "📸", name: "camera memories" },
];

type Props = {
  design: StudioDesign; photos: CreationPhoto[]; order: string[]; saveStatus: string;
  onChange: (design: StudioDesign) => void; onOrderChange: (order: string[]) => void;
  onSave: () => Promise<void>; onBack: () => void; onDesigns: () => void;
  /** The "My books" control (list of books kept in this browser), shown beside Save draft. */
  draftsSlot?: React.ReactNode;
  onAddPhotos?: (files: File[]) => string[];
  onOrder?: () => void;
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label className="text-xs text-muted-foreground">{label}{children}</Label></div>;
}

/** Art style of a clip art piece, read from its id prefix. */
const CLIPART_STYLES = [{ id: "all", name: "All styles" }, { id: "two", name: "Two-tone" }, { id: "sticker", name: "Sticker" }, { id: "watercolour", name: "Watercolour" }, { id: "line", name: "Line art" }, { id: "open", name: "Open source" }] as const;
type ClipartStyleFilter = (typeof CLIPART_STYLES)[number]["id"];
const clipartStyleOf = (id: string): Exclude<ClipartStyleFilter, "all"> => id.startsWith("open-") ? "open" : id.startsWith("st-") ? "sticker" : id.startsWith("wc-") ? "watercolour" : id.startsWith("line-") ? "line" : "two";

/** Clip-art chooser shared by the cover and interior-page panels. */
function ClipartPicker({ current, onPick, themeId }: { current?: string | undefined; onPick: (d: CoverDecoration) => void; themeId?: string | undefined }) {
  const [query, setQuery] = useState("");
  // Opens on the category that matches the book's theme (baby, wedding, travel...); "All" is one tap away.
  const [category, setCategory] = useState<ClipartCategory>(clipartCategoryForTheme(themeId));
  const [artStyle, setArtStyle] = useState<ClipartStyleFilter>("all");
  // Typing a search looks in every category, so a chip left selected never hides what the customer asked for.
  const searching = query.trim().length > 0;
  // Open-source work is a separate library across themes, so its filter should find it from any category.
  const searched = searchClipart(query, searching || artStyle === "open" ? "all" : category);
  const found = { ...searched, namibia: searched.namibia.filter((c) => artStyle === "all" || clipartStyleOf(c.id) === artStyle) };
  const empty = !found.namibia.length && !found.shapes.length;
  return <div className="space-y-3">
    <input type="search" aria-label="Search clip art" placeholder="Search: elephant, dunes, heart…" value={query} onChange={(e) => setQuery(e.target.value)}
      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground" />
    <div role="group" aria-label="Clip art categories" className="flex flex-wrap gap-1.5">
      {CLIPART_CATEGORIES.map((c) => <button key={c.id} type="button" aria-pressed={!searching && category === c.id} onClick={() => { setQuery(""); setCategory(c.id); }}
        className={cn("rounded-full border px-3 py-1 text-xs", category === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-foreground/40")}>{c.name}</button>)}
    </div>
    <div role="group" aria-label="Clip art styles" className="flex flex-wrap gap-1.5">
      {CLIPART_STYLES.map((st) => <button key={st.id} type="button" aria-pressed={artStyle === st.id} onClick={() => { setArtStyle(st.id); if (st.id === "open") setCategory("all"); }}
        className={cn("rounded-md border px-2.5 py-1 text-[11px]", artStyle === st.id ? "border-foreground bg-secondary font-medium text-foreground" : "border-border text-muted-foreground hover:border-foreground/40")}>{st.name}</button>)}
    </div>
    {!!found.namibia.length && <div className="grid grid-cols-2 gap-2">{found.namibia.map((c) => <button key={c.id} type="button" aria-label={`${c.name} clip art`} aria-pressed={current === c.id} title={c.name}
      className={cn("flex min-w-0 flex-col items-center gap-1 rounded-md border bg-card p-1.5 transition-colors hover:border-foreground/40", current === c.id ? "border-primary ring-2 ring-primary" : "border-border")} onClick={() => onPick(c.id)}>
      <span className="flex aspect-square w-full items-center justify-center rounded bg-[#f8f2e8]"><NamibiaClipart id={c.id} className="size-[76px]" style={{ color: "var(--studio-terracotta)" }} /></span>
      <span className="line-clamp-2 w-full whitespace-normal text-center text-[9px] leading-tight text-muted-foreground">{c.name}</span></button>)}</div>}
    {!!found.shapes.length && <div className="flex flex-wrap gap-2">{found.shapes.map((d) => <Button key={d} size="sm" variant={current === d ? "secondary" : "outline"} aria-pressed={current === d} onClick={() => onPick(d)} className="capitalize">{d}</Button>)}</div>}
    {searching && !empty && <p role="status" className="text-xs text-muted-foreground">Showing matches from every category. Tap a category to browse it.</p>}
    {empty && <p role="status" className="text-sm text-muted-foreground">Nothing matches “{query}”. Try a place such as Etosha, or a word like tree or heart.</p>}
  </div>;
}

/** Flip and opacity for a selected clip art item (shared by the cover and interior panels). */
function ClipartLook({ item, patch }: { item: CoverItem; patch: (p: Partial<CoverItem>) => void }) {
  const opacity = Math.round((item.opacity ?? 1) * 100);
  return <div className="space-y-3">
    {isNamibiaClipart(item.decoration) && <div>
      <Label className="text-xs text-muted-foreground">Second colour (the lighter parts)</Label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" aria-pressed={!item.accent} onClick={() => patch({ accent: undefined })}>Same</Button>
        {CAPTION_COLOUR_SWATCHES.map((c) => <Button key={c.id} variant="ghost" size="icon-sm" aria-label={`${c.name} second colour`} aria-pressed={item.accent === c.id} className={cn("studio-swatch border border-border", item.accent === c.id && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: c.value }} onClick={() => patch({ accent: c.id })} />)}
      </div>
    </div>}
    <Button variant="outline" size="sm" aria-pressed={!!item.flipX} onClick={() => patch({ flipX: !item.flipX })}><FlipHorizontal2 />Flip horizontally</Button>
    <Field label={`Opacity (${opacity}%)`}><input aria-label="Clip art opacity" type="range" min={10} max={100} step={5} value={opacity} className="mt-2 w-full accent-primary" onChange={(e) => patch({ opacity: Number(e.target.value) / 100 })} /></Field>
  </div>;
}

function PhotoAdjustments({ onStart }: { onStart: () => void }) {
  return <Button variant="outline" className="w-full" onClick={onStart}>Adjust crop</Button>;
}

export function BookStudio({ design, photos, order, saveStatus, onChange, onOrderChange, onSave, onBack, onDesigns, onAddPhotos, onOrder, draftsSlot }: Props) {
  const [photoMode, setPhotoMode] = useState<PhotoEditMode>("frame");
  // Marks the page as the editor so phones can hide the promo bar and site header above it (see styles.css).
  useEffect(() => { document.documentElement.dataset["editor"] = "1"; return () => { delete document.documentElement.dataset["editor"]; }; }, []);
  const [coverEl, setCoverEl] = useState<CoverElement | null>(null);
  const [pageEl, setPageEl] = useState<string | null>(null);
  const [section, setSection] = useState<"front" | "pages" | "back">("front");
  const [pageIndex, setPageIndex] = useState(0);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const thumbnailStrip = useRef<HTMLElement>(null);
  const thumbnailGesture = useRef<{ x: number; y: number; scroll: number; moved: boolean } | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [photoTarget, setPhotoTarget] = useState<{ cover?: "front" | "back"; itemId?: string; pageId?: string; slot?: number; point?: { x: number; y: number } } | null>(null);
  const [tool, setTool] = useState<"product" | "design" | "text" | "background" | "border" | "clipart" | "photos" | "layouts">("design");
  const [preview, setPreview] = useState(false);
  // Book view: the same book as a page-turning flip book. Editing is paused there so dragging can never turn a page.
  const [bookView, setBookView] = useState(false);
  const [jump, setJump] = useState({ to: 0, id: 0 });
  const [autofillStyle, setAutofillStyle] = useState<AutofillStyle>("mixed");
  // Full-screen preview must close with Escape, like any modal dialog.
  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPreview(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);
  const [reorganize, setReorganize] = useState(false);
  const [photoFilter, setPhotoFilter] = useState<"all" | "unused" | "used">("all");
  const usedIds = studioUsedImageIds(design);
  const [zoom, setZoom] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const captionRef = useRef<HTMLTextAreaElement>(null);
  const history = useRef<{ past: StudioDesign[]; future: StudioDesign[] }>({ past: [], future: [] });
  const images: Record<string, RenderImage> = Object.fromEntries(photos.map((p) => [p.id, { id: p.id, url: p.url, width: 1024, height: 1024 }]));
  const currentIndex = studioPageIndex(design.pages, selectedPageId, pageIndex);
  const page = design.pages[currentIndex];
  const setCurrentPage = (index: number) => {
    const valid = studioPageIndex(design.pages, null, index);
    setPageIndex(valid); setSelectedPageId(design.pages[valid]?.id ?? null);
  };
  useEffect(() => {
    if (section === "pages") { setSelectedPageId(page?.id ?? null); setPageIndex(currentIndex); }
    const strip = thumbnailStrip.current;
    const active = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !active) return;
    const bounds = strip.getBoundingClientRect(), target = active.getBoundingClientRect();
    if (target.left < bounds.left || target.right > bounds.right) strip.scrollLeft += target.left - bounds.left - (bounds.width - target.width) / 2;
  }, [section, page?.id, currentIndex, design.pages.length]);
  const spreadStart = Math.floor(currentIndex / 2) * 2;
  const cover = section === "back" ? design.back : design.front;
  const selectedCrop = slot !== null ? page?.slots[slot]?.crop : undefined;
  const layoutRect = slot !== null && page ? getLayout(page.layoutId).slots[slot] : undefined;
  const selectedFrame = slot !== null && page ? page.slots[slot]?.frame ?? (layoutRect ? { ...layoutRect, rotation: 0, layer: slot } : undefined) : undefined;
  const insertPickedPhoto = (id: string) => {
    const target = photoTarget; if (!target) return;
    if (target.pageId) {
      const p = design.pages.find(p => p.id === target.pageId); if (!p) { setPhotoTarget(null); return; }
      if (target.point) { commit(addStudioPhotoAt(design, p.id, id, target.point)); setSlot(p.slots.length); }
      else if (target.slot !== undefined) commit(updateStudioSlot(design, p.id, target.slot, { imageId: id, crop: { x: 50, y: 50, zoom: 1 } }));
    } else if (target.cover) {
      const c = design[target.cover];
      if (target.point) { const item = newCoverItem("photo", { x: target.point.x - 20, y: target.point.y - 15, imageId: id }); commit({ ...design, [target.cover]: addCoverItem(c, item) }); setCoverEl(`item:${item.id}`); }
      else if (target.itemId) commit({ ...design, [target.cover]: updateCoverItem(c, target.itemId, { imageId: id, crop: { x: 50, y: 50, zoom: 1 } }) });
      else commit({ ...design, [target.cover]: { ...c, imageId: id, crop: { x: 50, y: 50, zoom: 1 } } });
    }
    setPhotoTarget(null); setPhotoMode("frame");
  };

  const commit = (next: StudioDesign) => {
    history.current.past = [...history.current.past.slice(-39), design];
    history.current.future = [];
    setNotice("");
    onChange(next);
  };
  const undo = () => {
    const previous = history.current.past.pop();
    if (!previous) return;
    history.current.future.push(design); onChange(previous); setSlot(null);
  };
  const redo = () => {
    const next = history.current.future.pop();
    if (!next) return;
    history.current.past.push(design); onChange(next); setSlot(null);
  };
  // Ctrl/Cmd+Z undoes; Ctrl+Y or Ctrl/Cmd+Shift+Z redoes. Text fields keep their own native undo.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || preview) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const updateCover = (patch: Partial<StudioCover>) => commit({ ...design, [section === "back" ? "back" : "front"]: { ...cover, ...patch } });
  const coverKey = section === "back" ? "back" : "front";
  const setCover = (next: StudioCover) => commit({ ...design, [coverKey]: next });
  const selectedItem = coverEl?.startsWith("item:") ? cover.items?.find((i) => `item:${i.id}` === coverEl) : undefined;
  const patchItem = (patch: Partial<CoverItem>) => { if (selectedItem) setCover(updateCoverItem(cover, selectedItem.id, patch)); };
  const cropTarget = section === "pages" ? selectedCrop : selectedItem?.kind === "photo" ? selectedItem.crop ?? { x: 50, y: 50, zoom: 1 } : coverEl === "photo" ? cover.crop ?? { x: 50, y: 50, zoom: 1 } : undefined;
  const changeCrop = (crop: Crop) => {
    if (section === "pages" && page && slot !== null) commit(updateStudioSlot(design, page.id, slot, { crop }));
    else if (selectedItem?.kind === "photo") patchItem({ crop });
    else if (coverEl === "photo") updateCover({ crop });
  };
  const addItem = (kind: CoverItem["kind"], extra: Partial<CoverItem> = {}) => { const item = newCoverItem(kind, extra); setCover(addCoverItem(cover, item)); setCoverEl(`item:${item.id}`); setTool("design"); };
  const updatePage = (patch: Partial<BookPageData>) => {
    if (!page) return;
    commit({ ...design, pages: design.pages.map((p) => p.id === page.id ? { ...p, ...patch } : p) });
  };
  /* Interior clip art: same item model and helpers as the cover. */
  const pageItem = page?.items?.find((i) => i.id === pageEl);
  const setPageClip = (next: BookPageData) => commit({ ...design, pages: design.pages.map((p) => p.id === next.id ? next : p) });
  const patchPageItem = (patch: Partial<CoverItem>) => { if (page && pageItem) setPageClip(updateCoverItem(page, pageItem.id, patch)); };
  const addPageClip = (decoration: CoverDecoration) => {
    if (!page) return;
    const item = newCoverItem("decoration", { decoration, colour: "terracotta", x: 38, y: 38, w: 24, h: 24 });
    setPageClip(addCoverItem(page, item)); setPageEl(item.id); setSlot(null); setTool("design");
  };
  const addPageText = () => {
    if (!page) return;
    const item = newCoverItem("text", { x: 15, y: 72, w: 70, h: 14 });
    setPageClip(addCoverItem(page, item)); setPageEl(item.id); setSlot(null); setTool("design");
  };
  const applyLayout = (id: LayoutId) => {
    if (!page || page.layoutId === id) return;
    if (page.text.trim() && !getLayout(id).text && !window.confirm("This layout has no text area. Your caption will be saved but hidden until you choose a layout with text. Continue?")) return;
    const next = changeStudioLayout(design, page.id, id);
    commit(next);
    setSlot(null);
    if (next.pages.length > design.pages.length) setNotice("Extra photographs were kept on new pages.");
  };
  const insertEmoji = (emoji: string) => {
    if (!page) return;
    const el = captionRef.current;
    const start = el?.selectionStart ?? page.text.length;
    const end = el?.selectionEnd ?? page.text.length;
    updatePage({ text: page.text.slice(0, start) + emoji + page.text.slice(end) });
    requestAnimationFrame(() => {
      const pos = start + emoji.length;
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  };
  const selectSection = (next: typeof section, index = 0, fromBook = false) => { if (bookView && !fromBook) setJump((j) => ({ to: next === "front" ? 0 : next === "back" ? -1 : index + 1, id: j.id + 1 })); setPhotoMode("frame"); setSection(next); setCurrentPage(index); setSlot(null); setTool("design"); setConfirmRemove(false); setCoverEl(null); setPageEl(null); };
  const navigate = (direction: number) => {
    if (direction > 0) {
      if (section === "front") selectSection(design.pages.length ? "pages" : "back");
      else if (section === "pages" && spreadStart + 2 < design.pages.length) selectSection("pages", spreadStart + 2);
      else selectSection("back");
    } else {
      if (section === "back") selectSection(design.pages.length ? "pages" : "front", Math.max(0, design.pages.length - 1));
      else if (section === "pages" && spreadStart > 0) selectSection("pages", spreadStart - 2);
      else selectSection("front");
    }
  };
  const runAutofill = (mode: "fill" | "rearrange") => {
    const r = autofillStudio(design, order, { mode, style: autofillStyle });
    commit(r.design);
    setNotice(r.placed ? `${mode === "rearrange" ? "Re-arranged" : "Placed"} ${r.placed} photo${r.placed === 1 ? "" : "s"} on ${r.pages} page${r.pages === 1 ? "" : "s"}${r.added ? ` (${r.added} new)` : ""}.${r.unplaced ? ` The book is full at ${MAX_PAGES} pages, so ${r.unplaced} photo${r.unplaced === 1 ? " was" : "s were"} not placed.` : ""} Press Undo at the top to reverse.` : r.unplaced ? `The book is full at ${MAX_PAGES} pages, so ${r.unplaced} photo${r.unplaced === 1 ? " was" : "s were"} not placed.` : "Every photo is already in your book.");
  };
  /** Adds one page, or a spread (two facing pages), after the current page. Unused photos go on the new pages first. */
  /** Preview and ordering need the network; say so instead of doing nothing when the device is offline. */
  const needsNetwork = (what: string) => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) { toast.error(`You are offline. ${what} needs an internet connection. Your changes are saved on this device.`); return true; }
    return false;
  };
  const addPages = (count: 1 | 2) => {
    if (design.pages.length + count > MAX_PAGES) { setNotice(`A book can have up to ${MAX_PAGES} interior pages.`); return; }
    const used = new Set(design.pages.flatMap((p) => p.slots.map((s) => s.imageId)));
    const unused = order.filter((id) => !used.has(id));
    const insertAt = section === "pages" ? currentIndex + 1 : design.pages.length;
    const fresh = Array.from({ length: count }, (_, i) => newStudioPage("full-caption", unused[i] ? [unused[i]!] : []));
    const pages = [...design.pages]; pages.splice(insertAt, 0, ...fresh);
    commit({ ...design, pages }); selectSection("pages", insertAt); setPageIndex(insertAt); setSelectedPageId(pages[insertAt]?.id ?? null);
  };
  const addPage = () => addPages(1);
  const addSpread = () => addPages(2);

  const canvas = (readOnly = false) => section !== "pages" ? (
    <div className={cn("mx-auto w-full max-sm:px-4", zoom || readOnly ? "max-w-[520px]" : "max-w-[370px]")}>
      <StudioCoverDisplay palette={design.palette} cover={cover} images={images} binding={design.binding} back={section === "back"} spine={spineAppearance(design)}
        editing={readOnly ? undefined : { selected: coverEl, onSelect: (el) => { if (el !== coverEl) setPhotoMode("frame"); setCoverEl(el); setTool("design"); if (el === "photo" && !cover.imageId) setPhotoTarget({ cover: coverKey }); const item = cover.items?.find(i => `item:${i.id}` === el); if (item?.kind === "photo" && !item.imageId) setPhotoTarget({ cover: coverKey, itemId: item.id }); }, onEmptyClick: point => { setCoverEl("background"); setPhotoTarget({ cover: coverKey, point }); }, onText: (field, value) => updateCover({ [field]: value }), onItemChange: (item) => setCover(updateCoverItem(cover, item.id, photoMode === "crop" ? { crop: item.crop ?? { x: 50, y: 50, zoom: 1 } } : item)), photoMode, onPhotoChange: (value) => updateCover(photoMode === "crop" ? { crop: value.crop } : { photoFrame: value.frame, crop: value.crop }) }} />
    </div>
  ) : (
    <div className={cn("studio-open-book mx-auto", zoom || readOnly ? "max-w-[980px]" : "max-w-[740px]")}>
      {[spreadStart, spreadStart + 1].map((index) => {
        const spreadPage = design.pages[index];
        return <div key={spreadPage?.id ?? "blank"} aria-label={spreadPage ? `Page ${index + 1}` : undefined} aria-current={index === currentIndex ? "page" : undefined} className={cn("relative min-w-0", !readOnly && index === currentIndex && "ring-2 ring-primary")}>
          {spreadPage ? <StudioPageView palette={design.palette} font={design.front.font} page={spreadPage} images={images} interactive={!readOnly}
            selectedSlot={index === currentIndex ? slot : null}
            itemEditing={readOnly ? undefined : { selected: index === currentIndex && pageEl ? `item:${pageEl}` : null, onSelect: (el) => { setCurrentPage(index); setSlot(null); setPageEl(el?.startsWith("item:") ? el.slice(5) : null); setTool("design"); }, onText: () => undefined, onItemChange: (item) => setPageClip(updateCoverItem(spreadPage, item.id, item)) }}
            onSlotSelect={(i) => { setPageEl(null); if (index !== currentIndex || i !== slot) setPhotoMode("frame"); setCurrentPage(index); setSlot(i); setTool("photos"); if (!spreadPage.slots[i]?.imageId) setPhotoTarget({ pageId: spreadPage.id, slot: i }); }}
            onEmptyClick={point => { setCurrentPage(index); setTool("photos"); setPhotoTarget({ pageId: spreadPage.id, point }); }}
            onTextClick={() => { setCurrentPage(index); setSlot(null); setTool("design"); const el = document.getElementById("studio-caption"); el?.scrollIntoView({ behavior: "smooth", block: "center" }); (el as HTMLTextAreaElement | null)?.focus(); }}
            photoMode={photoMode}
            onPhotoChange={(i, value) => commit(updateStudioSlot(design, spreadPage.id, i, photoMode === "crop" ? { crop: value.crop } : { frame: value.frame, crop: value.crop }))}
            onCropChange={(i, crop) => { commit({ ...design, pages: design.pages.map((p) => p.id === spreadPage.id ? { ...p, slots: p.slots.map((s, j) => j === i ? { ...s, crop } : s) } : p) }); }}
          /> : <div className="aspect-square bg-studio-paper" aria-label="Blank facing page" />}
        </div>;
      })}
    </div>
  );

  const thumbnail = (kind: "front" | "pages" | "back", index = 0, compact = false) => {
    const active = section === kind && (kind !== "pages" || currentIndex === index);
    const thumbPage = design.pages[index];
    const label = kind === "front" ? "Front cover" : kind === "back" ? "Back cover" : `Page ${index + 1}`;
    return <Button key={thumbPage && kind === "pages" ? thumbPage.id : kind} variant="ghost" aria-label={`Select ${label.toLowerCase()}`} aria-pressed={active} onKeyDown={() => { thumbnailGesture.current = null; }} onClick={() => {
      const gesture = thumbnailGesture.current;
      if (compact && gesture && (gesture.moved || Math.abs((thumbnailStrip.current?.scrollLeft ?? 0) - gesture.scroll) > 8)) return;
      selectSection(kind, index);
    }}
      className={cn("studio-thumbnail h-auto shrink-0 flex-col gap-2 rounded-md p-2", compact ? "w-[80px]" : "w-full", active && "bg-secondary shadow-soft ring-2 ring-primary")}>
      <div className={cn("pointer-events-none w-full", !compact && "max-w-[100px]")}>
        {kind === "pages" && thumbPage ? <StudioPageView palette={design.palette} font={design.front.font} page={thumbPage} images={images} /> : <StudioCoverView palette={design.palette} cover={kind === "back" ? design.back : design.front} images={images} binding={design.binding} small />}
      </div>
      <span className="text-[11px] font-normal">{label}</span>
    </Button>;
  };

  return <section className="studio border-t border-border bg-background">
    <CoachMarks />
    {reorganize && <ReorganizePages design={design} images={images} onChange={(pages) => commit({ ...design, pages })} onOpenPage={(i) => { setReorganize(false); selectSection("pages", i); }} onClose={() => setReorganize(false)} />}
    <BookPhotoPicker open={photoTarget !== null} photos={photos} onClose={() => setPhotoTarget(null)} onChoose={insertPickedPhoto} onUpload={onAddPhotos} />
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border px-4 py-3 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button variant="ghost" size="icon" aria-label="Back to photos" title="Back to photos" onClick={onBack}><ArrowLeft /></Button>
        <div className="min-w-0"><h1 className="max-w-[190px] truncate text-2xl md:max-w-[340px]">{design.front.title || "Untitled book"}</h1><p className="text-[11px] text-muted-foreground">Design studio · {design.pages.length} interior pages</p></div>
      </div>
      <div className="ml-auto flex flex-wrap items-center gap-1 max-sm:w-full sm:gap-2">
        <Button variant="ghost" size="icon-sm" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!history.current.past.length} onClick={undo}><Undo2 /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Redo" title="Redo (Ctrl+Y)" disabled={!history.current.future.length} onClick={redo}><Redo2 /></Button>
        <Button variant="ghost" size="sm" onClick={onDesigns}><LayoutGrid /><span className="hidden sm:inline">Designs</span></Button>
        {draftsSlot}
        <div className="flex gap-2 max-sm:w-full">
        <Button variant="outline" size="sm" className="max-sm:h-11 max-sm:flex-1" disabled={saving} onClick={async () => { setSaving(true); try { await onSave(); } finally { setSaving(false); } }}><Save /><span>{saving ? "Saving…" : "Save draft"}</span></Button>
        <Button size="sm" variant="outline" className="max-sm:h-11 max-sm:flex-1" onClick={() => { if (needsNetwork("The preview")) return; setPreview(true); }}><Eye /><span className="hidden sm:inline">Preview book</span><span className="sm:hidden">Preview</span></Button>
        {onOrder && <Button size="sm" className="studio-cart-btn max-sm:h-11 max-sm:flex-1" onClick={() => { if (needsNetwork("Ordering")) return; onOrder(); }}><ShoppingBag /><span>Add to cart</span></Button>}
        </div>
      </div>
    </header>
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-2 text-[11px] text-muted-foreground">
      <span className="flex items-center gap-2"><BookOpen className="size-3.5" />{design.sizeId === "square-30" ? "Grand Square 30 × 30 cm" : "Classic Square 20 × 20 cm"} · {design.binding === "hardcover" ? "Hardcover" : "Softcover"} · {design.finish === "matte" ? "Matte" : "Gloss"}</span>
      <span role="status">{saveStatus || "Draft saved on this browser only"}</span>
    </div>
    <div className="studio-workspace">
      <nav className="studio-rail" aria-label="Editor tools">
        {([
          { id: "product", label: "Product", icon: <BookOpen /> },
          { id: "photos", label: "Photos", icon: <Image /> },
          { id: "text", label: "Text", icon: <Type /> },
          { id: "background", label: "Background", icon: <Image /> },
          { id: "border", label: "Borders", icon: <Square /> },
          { id: "clipart", label: "Clipart", icon: <Smile /> },
          { id: "layouts", label: "Layouts", icon: <LayoutGrid /> },
        ] as const).map((t) => <button key={t.id} type="button" className="studio-rail-btn" aria-pressed={tool === t.id || (t.id === "text" && tool === "design")} onClick={() => { if (t.id === "layouts" && section !== "pages" && design.pages.length) selectSection("pages"); setTool(t.id); if (section !== "pages") { if (t.id === "text") setCoverEl("title"); else if (t.id === "background") setCoverEl("background"); else if (t.id === "clipart") setCoverEl(null); } const anchor = t.id === "text" ? (section === "pages" ? "studio-caption" : "studio-text") : t.id === "background" ? "studio-bg" : t.id === "clipart" ? "studio-clipart" : null; if (anchor) setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }}>{t.icon}<span>{t.label}</span></button>)}
        <button type="button" className="studio-rail-btn" onClick={onDesigns}><Shapes /><span>Themes</span></button>
      </nav>
      <aside data-panel={tool} className="studio-properties min-w-0 border-r border-border bg-card p-5">
        <div className="studio-properties-inner">
          {photoMode === "crop" && cropTarget ? <div className="space-y-5" aria-label="Crop editing">
            <h2 className="text-2xl">Adjust crop</h2>
            <Field label="Zoom"><input aria-label="Zoom" type="range" min={1} max={3} step={0.05} value={cropTarget.zoom} className="mt-2 w-full accent-primary" onChange={e => changeCrop({ ...cropTarget, zoom: Number(e.target.value) })} /></Field>
            <div className="flex gap-2"><Button variant="outline" onClick={() => changeCrop({ x: 50, y: 50, zoom: 1 })}>Reset crop</Button><Button onClick={() => setPhotoMode("frame")}><Check />Done</Button></div>
          </div> : <>
          {tool === "border" ? <div className="space-y-5" aria-label="Photo borders">
            <div><p className="text-[10px] uppercase text-primary">Borders</p><h2 className="mt-1 text-2xl">Photo borders</h2></div>
            {section !== "pages" || !page ? <div className="space-y-3"><p className="text-sm text-muted-foreground">Borders go on the photos inside your book. Open a page to add one.</p>{design.pages.length > 0 && <Button variant="outline" className="w-full" onClick={() => selectSection("pages")}>Go to pages</Button>}</div> : <>
              <p className="text-xs text-muted-foreground">Page {currentIndex + 1}: every photo on this page</p>
              <div className="grid grid-cols-2 gap-2">{PHOTO_BORDERS.map((b) => [b.id, b.name] as const).map(([id, name]) => {
                const current = (page.photoBorder ?? "none") === id;
                return <button key={id} type="button" aria-pressed={current} onClick={() => commit({ ...design, pages: design.pages.map((p) => p.id === page.id ? { ...p, photoBorder: id === "none" ? undefined : id } : p) })} className={cn("flex flex-col items-center gap-2 rounded-md border p-3 text-xs", current ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}>
                  <span className={cn("block size-12 bg-muted-foreground/40", id === "thin" && "shadow-[inset_0_0_0_3px_var(--studio-paper)] outline outline-1 outline-border", id === "thick" && "shadow-[inset_0_0_0_7px_var(--studio-paper)] outline outline-1 outline-border", id === "polaroid" && "border-[4px] border-b-[12px] border-[var(--studio-paper)] outline outline-1 outline-border", !["none", "thin", "thick", "polaroid"].includes(id) && `studio-item-border-${id}`)} />{name}</button>;
              })}</div>
              <Button variant="outline" className="w-full" onClick={() => commit({ ...design, pages: design.pages.map((p) => ({ ...p, photoBorder: page.photoBorder })) })}>Use this border on every page</Button>
            </>}
          </div> : tool === "product" ? <div className="space-y-5" aria-label="Product">
            <div><p className="text-[10px] uppercase text-primary">Product</p><h2 className="mt-1 text-2xl">Your book</h2></div>
            <Field label="Project title"><input className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={design.front.title} placeholder="Add title" onChange={(e) => commit({ ...design, front: { ...design.front, title: e.target.value } })} /></Field>
            <div><Label className="text-xs text-muted-foreground">Cover</Label><div className="mt-2 grid grid-cols-2 gap-2">{(["hardcover", "softcover"] as const).map((b) => <button key={b} type="button" aria-pressed={design.binding === b} onClick={() => commit({ ...design, binding: b })} className={cn("rounded-md border p-3 text-left text-xs capitalize", design.binding === b ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}><BookOpen className="mb-1 size-4" />{b}</button>)}</div></div>
            <div><Label className="text-xs text-muted-foreground">Size</Label><div className="mt-2 grid grid-cols-2 gap-2">{([["square-20", "Classic Square", "20 × 20 cm"], ["square-30", "Grand Square", "30 × 30 cm"]] as const).map(([id, name, dims]) => <button key={id} type="button" aria-pressed={(design.sizeId ?? "square-20") === id} onClick={() => commit({ ...design, sizeId: id })} className={cn("rounded-md border p-3 text-left text-xs", (design.sizeId ?? "square-20") === id ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}><span className="block font-medium">{name}</span>{dims}</button>)}</div><p className="mt-1 text-[11px] text-muted-foreground">Landscape and A4 portrait are coming soon.</p></div>
            <div><Label className="text-xs text-muted-foreground">Finish</Label><div className="mt-2 grid grid-cols-2 gap-2">{(["gloss", "matte"] as const).map((f) => <button key={f} type="button" aria-pressed={(design.finish ?? "gloss") === f} onClick={() => commit({ ...design, finish: f })} className={cn("rounded-md border p-3 text-left text-xs capitalize", (design.finish ?? "gloss") === f ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}>{f}</button>)}</div></div>
            <dl className="divide-y divide-border rounded-md border border-border text-xs">
              <div className="flex justify-between p-3"><dt className="text-muted-foreground">Pages</dt><dd>{design.pages.length} interior</dd></div>
              <div className="flex justify-between p-3"><dt className="text-muted-foreground">Photos</dt><dd>{photos.length} uploaded</dd></div>

            </dl>
            <Button variant="outline" className="w-full" onClick={onDesigns}><Shapes />Change theme</Button>
            {onOrder && <Button className="w-full" onClick={() => { if (needsNetwork("Ordering")) return; onOrder(); }}><ShoppingBag />Add to cart</Button>}
          </div> : tool === "layouts" && section === "pages" && page ? <LayoutLibrary selectedId={page.layoutId} pageNumber={currentIndex + 1} onApply={applyLayout} /> : tool === "photos" ? <div className="space-y-4">
            <h2 className="text-2xl">Your photographs</h2>
            <div className="flex items-center gap-2">
              <div className="flex flex-1 rounded-md border border-border p-0.5 text-xs" role="tablist" aria-label="Show photos">
                {(["all", "unused", "used"] as const).map((f) => <button key={f} type="button" role="tab" aria-selected={photoFilter === f} onClick={() => setPhotoFilter(f)} className={cn("flex-1 rounded px-2 py-1 capitalize", photoFilter === f ? "bg-secondary font-medium" : "text-muted-foreground")}>{f}</button>)}
              </div>
              <Button size="sm" variant="outline" disabled={!order.length} title="Place every unused photo, adding pages if needed" onClick={() => runAutofill("fill")}>Autofill</Button>
            </div>
            <div className="space-y-2 rounded-md border border-border p-3">
              <Label className="text-xs text-muted-foreground" htmlFor="autofill-style">Layout style for new pages</Label>
              <select id="autofill-style" aria-label="Autofill style" className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={autofillStyle} onChange={(e) => setAutofillStyle(e.target.value as AutofillStyle)}>
                {AUTOFILL_STYLES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <p className="text-[11px] text-muted-foreground">{AUTOFILL_STYLES.find((s) => s.id === autofillStyle)?.hint}.</p>
              <Button size="sm" variant="ghost" className="w-full" disabled={!order.length || !design.pages.length} title="Take every photo off the pages and lay them out again in photo order. Captions, layouts and clip art stay." onClick={() => runAutofill("rearrange")}>Re-arrange all photos</Button>
              <p className="text-[11px] text-muted-foreground">Autofill keeps your photos where they are. Re-arrange lays them all out again in order, and Undo brings your pages back.</p>
            </div>
            <p className="text-xs text-muted-foreground">{photos.length} photos · {section === "pages" ? slot !== null ? `Page ${currentIndex + 1}, photo ${slot + 1}` : "No photo slot selected" : section === "front" ? "Front cover photograph" : "Back cover photograph"}</p>
            <div className="grid grid-cols-3 gap-2">
              {order.filter((id) => photoFilter === "all" || (photoFilter === "used") === usedIds.has(id)).map((id) => {
                const index = order.indexOf(id);
                const photo = photos.find((p) => p.id === id);
                if (!photo) return null;
                const active = section === "pages" ? page?.slots[slot ?? -1]?.imageId === id : cover.imageId === id;
                return <div key={id} className="min-w-0">
                  <Button variant="ghost" className={cn("relative h-auto w-full overflow-hidden rounded p-0", active && "ring-2 ring-primary")} aria-label={`Place ${photo.name}`} title={photo.name}
                    disabled={section === "pages" && slot === null} onClick={() => {
                      if (section === "pages" && page && slot !== null) commit(placeStudioPhoto(design, id, page.id, slot));
                      else { updateCover({ imageId: id, style: cover.style === "minimal" ? "editorial" : cover.style }); }
                    }}><img src={photo.url} alt={photo.name} className="aspect-square w-full object-cover" />{active && <Check className="absolute right-1 top-1 rounded-full bg-primary text-primary-foreground" />}</Button>
                  <div className="mt-1 flex justify-center">
                    <Button size="icon-sm" variant="ghost" aria-label={`Move ${photo.name} up`} title="Earlier in photo strip" disabled={index === 0} onClick={() => { onOrderChange(moveItem(order, index, index - 1)); }}><ChevronLeft /></Button>
                    <Button size="icon-sm" variant="ghost" aria-label={`Move ${photo.name} down`} title="Later in photo strip" disabled={index === order.length - 1} onClick={() => { onOrderChange(moveItem(order, index, index + 1)); }}><ChevronRight /></Button>
                  </div>
                </div>;
              })}
            </div>
            {onAddPhotos && <Label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-input text-sm font-normal hover:bg-secondary"><Plus className="size-4" />Upload photos<input type="file" accept="image/*" multiple className="sr-only" aria-label="Upload photos to book" onChange={(event) => { const files = Array.from(event.target.files ?? []).filter(f => f.type.startsWith("image/")); const [id] = onAddPhotos(files); if (id && section === "pages" && page && slot !== null) commit(placeStudioPhoto(design, id, page.id, slot)); event.target.value = ""; }} /></Label>}
            {section === "pages" && page && slot !== null && selectedCrop && <>
              {page.slots[slot]?.imageId && <PhotoAdjustments onStart={() => setPhotoMode("crop")} />}
              {selectedFrame && <PhotoFrameControls frame={selectedFrame} onChange={frame => commit(updateStudioSlot(design, page.id, slot, { frame }))} onReset={() => commit(updateStudioSlot(design, page.id, slot, { frame: page.slots[slot]?.free ? { ...selectedFrame, rotation: 0 } : undefined, crop: { x: 50, y: 50, zoom: 1 } }))} />}
              {page.slots[slot]?.imageId && <Button variant="outline" onClick={() => setPhotoTarget({ pageId: page.id, slot })}><Image />Replace photo</Button>}
              <Button variant="ghost" size="sm" className="text-destructive" disabled={!page.slots[slot]?.imageId} onClick={() => updatePage({ slots: page.slots.map((s, i) => i === slot ? { ...s, imageId: null } : s) })}><Trash2 />Remove page photo</Button>
            </>}
            <Button variant="outline" className="w-full" onClick={onBack}><Plus />Manage photo library</Button>
          </div> : section !== "pages" ? <div className="space-y-5">
            {(() => {
              const isFront = section === "front";
              const swatches = <div className="mt-2 flex flex-wrap gap-2">{design.palette && <Button variant="ghost" size="icon-sm" aria-label="Design colour" title="Design colour" aria-pressed={cover.colour === "template"} className={cn("studio-swatch studio-colour-template", cover.colour === "template" && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ "--tpl-cover": design.palette.cover } as React.CSSProperties} onClick={() => updateCover({ colour: "template", textColour: "template" })} />}{STUDIO_COLOURS.map((colour) => <Button key={colour} variant="ghost" size="icon-sm" aria-label={`${colour} cover colour`} title={colour} aria-pressed={cover.colour === colour} className={cn("studio-swatch", `studio-colour-${colour}`, cover.colour === colour && "ring-2 ring-primary ring-offset-2 ring-offset-card")} onClick={() => updateCover({ colour, textColour: colour === "ink" ? "light" : "dark" })} />)}</div>;
              const heading = (label: string) => <div className="flex items-start justify-between gap-2"><div><p className="text-[10px] uppercase text-primary">{isFront ? "Front cover" : "Back cover"}</p><h2 className="mt-1 text-2xl">{label}</h2></div>{coverEl && <Button variant="ghost" size="sm" onClick={() => setCoverEl(null)}><Check />Done</Button>}</div>;
              if (selectedItem) { const it = selectedItem; const kindName = it.kind === "text" ? "Text box" : it.kind === "photo" ? "Photo" : "Decoration";
                const colours = <div className="mt-2 flex flex-wrap gap-2">{[...CAPTION_COLOUR_SWATCHES, { id: "ivory" as const, name: "Ivory", value: "var(--studio-paper)" }].map((c) => <Button key={c.id} variant="ghost" size="icon-sm" aria-label={`${c.name} element colour`} aria-pressed={it.colour === c.id} className={cn("studio-swatch border border-border", it.colour === c.id && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: c.value }} onClick={() => patchItem({ colour: c.id })} />)}</div>;
                return <>
                {heading(kindName)}
                <p className="text-xs text-muted-foreground">Drag it on the cover to move it, and drag the round corner handle to resize.{it.kind === "text" ? " Tap it again to type on the cover." : ""}</p>
                {it.kind === "text" && <>
                  <Field label="Text"><Textarea aria-label="Text box content" className="mt-2" rows={2} value={it.text ?? ""} onChange={(e) => patchItem({ text: e.target.value })} /></Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Font"><select aria-label="Text box font" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={it.font ?? "serif"} onChange={(e) => patchItem({ font: e.target.value as CaptionStyle["font"] })}><option value="serif">Elegant serif</option><option value="sans">Modern sans</option><option value="script">Script</option><option value="playful">Handwritten</option></select></Field>
                    <Field label={`Size (${(it.size ?? 6).toFixed(1)})`}><input aria-label="Text box size" type="range" min={2} max={16} step={0.5} value={it.size ?? 6} className="mt-2 w-full accent-primary" onChange={(e) => patchItem({ size: Number(e.target.value) })} /></Field>
                  </div>
                  <div><Label className="text-xs text-muted-foreground">Alignment</Label><div className="mt-2 flex gap-2">{([["left", AlignLeft], ["center", AlignCenter], ["right", AlignRight]] as const).map(([a, Icon]) => <Button key={a} size="icon-sm" variant={(it.align ?? "center") === a ? "secondary" : "outline"} aria-label={`Align text ${a}`} aria-pressed={(it.align ?? "center") === a} onClick={() => patchItem({ align: a })}><Icon /></Button>)}</div></div>
                  <div><Label className="text-xs text-muted-foreground">Colour</Label>{colours}</div>
                </>}
                {it.kind === "photo" && <>
                  <div className="grid grid-cols-3 gap-2">{order.map((id) => { const photo = photos.find((p) => p.id === id); if (!photo) return null; const active = it.imageId === id;
                    return <Button key={id} variant="ghost" className={cn("relative h-auto w-full overflow-hidden rounded p-0", active && "ring-2 ring-primary")} aria-label={`Put ${photo.name} in this frame`} aria-pressed={active} onClick={() => patchItem({ imageId: id, crop: { x: 50, y: 50, zoom: 1 } })}><img src={photo.url} alt={photo.name} className="aspect-square w-full object-cover" />{active && <Check className="absolute right-1 top-1 rounded-full bg-primary text-primary-foreground" />}</Button>; })}</div>
                  {onAddPhotos && <Label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-input text-sm font-normal hover:bg-secondary"><Plus className="size-4" />Upload a photo<input type="file" accept="image/*" className="sr-only" aria-label="Upload a photo into this frame" onChange={(e) => { const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/")); e.target.value = ""; const [id] = onAddPhotos(files); if (id) patchItem({ imageId: id, crop: { x: 50, y: 50, zoom: 1 } }); else setNotice("Please choose an image file."); }} /></Label>}
                  {it.imageId && <PhotoAdjustments onStart={() => setPhotoMode("crop")} />}
                  <PhotoFrameControls frame={it} onChange={frame => patchItem(frame)} onReset={() => patchItem({ x: 30, y: 35, w: 40, h: 30, rotation: 0, crop: { x: 50, y: 50, zoom: 1 } })} />
                  <Field label="Frame"><select aria-label="Photo frame" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={it.border ?? "none"} onChange={(e) => patchItem({ border: e.target.value as CoverItem["border"] })}>{PHOTO_BORDERS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
                  {it.imageId && <Button variant="ghost" size="sm" onClick={() => patchItem({ imageId: null })}><X />Clear photo</Button>}
                </>}
                {it.kind === "decoration" && <>
                  <div><Label className="text-xs text-muted-foreground">Shape or Namibian clip art</Label><div className="mt-2"><ClipartPicker current={it.decoration} themeId={design.occasionId} onPick={(d) => patchItem({ decoration: d })} /></div></div>
                  <div><Label className="text-xs text-muted-foreground">Colour</Label>{colours}</div>
                  <ClipartLook item={it} patch={patchItem} />
                </>}
                <Field label={`Rotation (${it.rotation}°)`}><input aria-label="Element rotation" type="range" min={-180} max={180} step={1} value={it.rotation} className="mt-2 w-full accent-primary" onChange={(e) => patchItem({ rotation: Number(e.target.value) })} /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => setCover(moveCoverItemLayer(cover, it.id, 1))}><ArrowUp />Bring forward</Button>
                  <Button variant="outline" size="sm" onClick={() => setCover(moveCoverItemLayer(cover, it.id, -1))}><ArrowDown />Send backward</Button>
                  <Button variant="outline" size="sm" onClick={() => { const r = duplicateCoverItem(cover, it.id); setCover(r.cover); if (r.id) setCoverEl(`item:${r.id}`); }}><Copy />Duplicate</Button>
                  <Button variant="outline" size="sm" className="text-destructive" onClick={() => { setCover(removeCoverItem(cover, it.id)); setCoverEl(null); }}><Trash2 />Remove</Button>
                </div>
              </>; }
              if (coverEl === "title" || coverEl === "subtitle" || coverEl === "date" || coverEl === "dedication") return <>
                {heading(`Editing the ${coverEl}`)}
                <p className="text-xs text-muted-foreground">Type directly on the cover. These text settings apply to all cover text.</p>
                {isFront && coverEl === "title" && !cover.title.trim() && <p role="alert" className="text-xs text-destructive">Please enter a book title.</p>}
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Font"><select aria-label="Cover font" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={cover.font} onChange={(e) => updateCover({ font: e.target.value as StudioCover["font"] })}><option value="serif">Editorial serif</option><option value="sans">Modern sans</option></select></Field>
                  <Field label="Position"><select aria-label="Text placement" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={cover.placement} onChange={(e) => updateCover({ placement: e.target.value as StudioCover["placement"] })}><option value="top">Top</option><option value="center">Centre</option><option value="bottom">Bottom</option></select></Field>
                </div>
                <div id="studio-text" className="scroll-mt-4"><Label className="text-xs text-muted-foreground">Text colour</Label><div className="mt-2 flex flex-wrap gap-2">{design.palette && <Button aria-pressed={cover.textColour === "template"} variant={cover.textColour === "template" ? "secondary" : "outline"} size="sm" onClick={() => updateCover({ textColour: "template" })}><Type />Design</Button>}{(["dark", "light"] as const).map((c) => <Button key={c} aria-label={`${c} cover text`} aria-pressed={cover.textColour === c} variant={cover.textColour === c ? "secondary" : "outline"} size="sm" onClick={() => updateCover({ textColour: c })}><Type />{c === "dark" ? "Ink" : "Ivory"}</Button>)}</div></div>
                {coverEl !== "title" && cover[coverEl] && <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { updateCover({ [coverEl]: "" }); setCoverEl(null); }}><Trash2 />Remove {coverEl}</Button>}
              </>;
              if (coverEl === "photo") return <>
                {heading("Cover photograph")}
                <p className="text-xs text-muted-foreground">Choose one of your photos, or upload a new one.</p>
                <div className="grid grid-cols-3 gap-2">{order.map((id) => { const photo = photos.find((p) => p.id === id); if (!photo) return null; const active = cover.imageId === id;
                  return <Button key={id} variant="ghost" className={cn("relative h-auto w-full overflow-hidden rounded p-0", active && "ring-2 ring-primary")} aria-label={`Use ${photo.name} on cover`} aria-pressed={active} onClick={() => updateCover({ imageId: id, style: cover.style === "minimal" ? "editorial" : cover.style })}><img src={photo.url} alt={photo.name} className="aspect-square w-full object-cover" />{active && <Check className="absolute right-1 top-1 rounded-full bg-primary text-primary-foreground" />}</Button>; })}</div>
                {onAddPhotos && <Label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-input text-sm font-normal hover:bg-secondary"><Plus className="size-4" />Upload a new photo
                  <input type="file" accept="image/*" className="sr-only" aria-label="Upload a new cover photo" onChange={(e) => { const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/")); e.target.value = ""; const [id] = onAddPhotos(files); if (id) updateCover({ imageId: id, style: cover.style === "minimal" ? "editorial" : cover.style }); else setNotice("Please choose an image file."); }} /></Label>}
                {cover.style === "minimal" && <p className="text-[11px] text-muted-foreground">Choosing a photo switches the Minimal cover to Editorial so the photo can show.</p>}
                {cover.imageId && <PhotoAdjustments onStart={() => setPhotoMode("crop")} />}
                {cover.imageId && <PhotoFrameControls frame={cover.photoFrame ?? coverPhotoFrame(cover.style)} onChange={photoFrame => updateCover({ photoFrame })} onReset={() => updateCover({ photoFrame: undefined, crop: { x: 50, y: 50, zoom: 1 } })} />}
                <Button variant="ghost" size="sm" className="text-destructive" disabled={!cover.imageId} onClick={() => { updateCover({ imageId: null }); setCoverEl(null); }}><Trash2 />Remove cover photo</Button>
              </>;
              if (coverEl === "background") return <>
                {heading("Cover background")}
                <div id="studio-bg" className="scroll-mt-4"><Label className="text-xs text-muted-foreground">Background colour</Label>{swatches}</div>
                <Field label="Pattern"><select aria-label="Cover pattern" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm capitalize text-foreground" value={cover.pattern ?? "none"} onChange={(e) => updateCover({ pattern: e.target.value as StudioCover["pattern"] })}>{COVER_PATTERNS.map((p) => <option key={p} value={p}>{p === "none" ? "No pattern" : p}</option>)}</select></Field>
                <p className="text-[11px] text-muted-foreground">For a full photo background, choose the Photographic cover style below and pick your photo.</p>
                <div><Label className="text-xs text-muted-foreground">Cover style</Label><div className="mt-2 grid grid-cols-2 gap-2">{(isFront ? STUDIO_COVER_STYLES : STUDIO_COVER_STYLES.slice(0, 4)).map((st) => <Button key={st.id} aria-label={`${st.name} cover template`} aria-pressed={cover.style === st.id} variant={cover.style === st.id ? "secondary" : "outline"} className="h-auto min-w-0 flex-col gap-2 px-2 py-2" onClick={() => updateCover(selectStudioCoverStyle(cover, st.id))}>
                  <div className="w-12"><StudioCoverView palette={design.palette} cover={{ ...selectStudioCoverStyle(cover, st.id), title: "Memories" }} images={images} binding={design.binding} small /></div><span className="max-w-full whitespace-normal text-center text-[11px] leading-tight">{st.name}</span>
                </Button>)}</div>{cover.style === "linen" && <p className="mt-2 text-[11px] text-muted-foreground">Simulated printed texture, not physical linen.</p>}</div>
                {!isFront && <Button variant="outline" size="sm" className="w-full" onClick={() => commit({ ...design, back: { ...cover, colour: design.front.colour, font: design.front.font, textColour: design.front.textColour, style: STUDIO_COVER_STYLES.slice(0, 4).some((x) => x.id === design.front.style) ? design.front.style : cover.style } })}>Match front cover</Button>}
              </>;
              return <>
                {heading(isFront ? "Front cover" : "Back cover")}
                <p className="rounded-md border border-border bg-secondary/50 p-3 text-sm">Tap anything on the cover to edit it: the title or other text, the photo, or the background.</p>
                <div data-only="text" className="flex flex-wrap gap-2">
                  {(["title", "subtitle", "date", "dedication"] as const).filter((f) => !cover[f]).map((f) => <Button key={f} variant="outline" size="sm" onClick={() => setCoverEl(f)}><Plus />Add {f}</Button>)}
                  <Button variant="outline" size="sm" onClick={() => setCoverEl("photo")}><Image />{cover.imageId ? "Select cover photo" : "Add photo"}</Button>
                </div>
                <div id="studio-clipart" data-only="clipart" className="scroll-mt-4"><Label className="text-xs text-muted-foreground">Add free elements</Label><div className="mt-2 grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" className="h-auto flex-col gap-1 px-1 py-2" onClick={() => addItem("text")}><Type />Text box</Button>
                  <Button variant="outline" size="sm" className="h-auto flex-col gap-1 px-1 py-2" onClick={() => addItem("photo", { imageId: order[0] ?? null })}><Image />Photo</Button>
                  <Button variant="outline" size="sm" className="h-auto flex-col gap-1 px-1 py-2" onClick={() => addItem("decoration")}><Shapes />Decoration</Button>
                </div></div>
                <Field label="Book cover"><select aria-label="Book cover" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={design.binding} onChange={(e) => commit({ ...design, binding: e.target.value as StudioDesign["binding"] })}><option value="hardcover">Hardcover</option><option value="softcover">Softcover</option></select></Field>
                <div><Label className="text-xs text-muted-foreground">Spine</Label><div className="mt-2"><SpineEditor design={design} onChange={(spine) => commit({ ...design, spine })} /></div></div>
                <p className="text-[11px] text-muted-foreground">Material availability is subject to print-partner confirmation.</p>
              </>;
            })()}
          </div> : page ? <div className="space-y-5">
            <div><p className="text-[10px] uppercase text-primary">Page design</p><h2 className="mt-1 text-2xl">Page {currentIndex + 1}</h2></div>
            <div id="studio-bg" data-only="background" className="scroll-mt-4"><Label className="text-xs text-muted-foreground">Page background</Label><div className="mt-2 flex flex-wrap gap-2"><Button variant="outline" size="sm" aria-pressed={!page.background} onClick={() => updatePage({ background: undefined })}>Design</Button>{STUDIO_COLOURS.map((colour) => <Button key={colour} variant="ghost" size="icon-sm" aria-label={`${colour} page background`} title={colour} aria-pressed={page.background === colour} className={cn("studio-swatch", `studio-colour-${colour}`, page.background === colour && "ring-2 ring-primary ring-offset-2 ring-offset-card")} onClick={() => updatePage({ background: colour })} />)}</div></div>
            <Button variant="outline" className="w-full" onClick={() => setTool("layouts")}><LayoutGrid />Choose page layout</Button>
            <div id="studio-clipart" data-only="clipart" className="scroll-mt-4 space-y-3 rounded-md border border-border p-3">
              <div className="flex items-center justify-between gap-2"><Label className="text-xs text-muted-foreground">{pageItem ? (pageItem.kind === "text" ? "Selected text box" : "Selected clip art") : "Add a text box or clip art to this page"}</Label>{pageItem && <Button variant="ghost" size="sm" onClick={() => setPageEl(null)}><Check />Done</Button>}</div>
              {pageItem?.kind === "text" ? <>
                <p className="text-xs text-muted-foreground">Drag it on the page to move it, and drag the round corner handle to resize. Tap it again to type on the page.</p>
                <Field label="Text"><Textarea aria-label="Page text box content" className="mt-2" rows={2} value={pageItem.text ?? ""} onChange={(e) => patchPageItem({ text: e.target.value })} /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Font"><select aria-label="Page text box font" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={pageItem.font ?? "serif"} onChange={(e) => patchPageItem({ font: e.target.value as CaptionStyle["font"] })}><option value="serif">Elegant serif</option><option value="sans">Modern sans</option><option value="script">Script</option><option value="playful">Handwritten</option></select></Field>
                  <Field label={`Size (${(pageItem.size ?? 6).toFixed(1)})`}><input aria-label="Page text box size" type="range" min={2} max={16} step={0.5} value={pageItem.size ?? 6} className="mt-2 w-full accent-primary" onChange={(e) => patchPageItem({ size: Number(e.target.value) })} /></Field>
                </div>
                <div><Label className="text-xs text-muted-foreground">Alignment</Label><div className="mt-2 flex gap-2">{([["left", AlignLeft], ["center", AlignCenter], ["right", AlignRight]] as const).map(([a, Icon]) => <Button key={a} size="icon-sm" variant={(pageItem.align ?? "center") === a ? "secondary" : "outline"} aria-label={`Align page text ${a}`} aria-pressed={(pageItem.align ?? "center") === a} onClick={() => patchPageItem({ align: a })}><Icon /></Button>)}</div></div>
                <div><Label className="text-xs text-muted-foreground">Colour</Label><div className="mt-2 flex flex-wrap gap-2">{[...CAPTION_COLOUR_SWATCHES, { id: "ivory" as const, name: "Ivory", value: "var(--studio-paper)" }].map((c) => <Button key={c.id} variant="ghost" size="icon-sm" aria-label={`${c.name} page text colour`} aria-pressed={pageItem.colour === c.id} className={cn("studio-swatch border border-border", pageItem.colour === c.id && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: c.value }} onClick={() => patchPageItem({ colour: c.id })} />)}</div></div>
                <Field label={`Rotation (${pageItem.rotation}°)`}><input aria-label="Page text box rotation" type="range" min={-180} max={180} step={1} value={pageItem.rotation} className="mt-2 w-full accent-primary" onChange={(e) => patchPageItem({ rotation: Number(e.target.value) })} /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => page && setPageClip(moveCoverItemLayer(page, pageItem.id, 1))}><ArrowUp />Bring forward</Button>
                  <Button variant="outline" size="sm" onClick={() => page && setPageClip(moveCoverItemLayer(page, pageItem.id, -1))}><ArrowDown />Send backward</Button>
                  <Button variant="outline" size="sm" onClick={() => { if (!page) return; const r = duplicateCoverItem(page, pageItem.id); setPageClip(r.cover); if (r.id) setPageEl(r.id); }}><Copy />Duplicate</Button>
                  <Button variant="outline" size="sm" className="text-destructive" onClick={() => { if (page) setPageClip(removeCoverItem(page, pageItem.id)); setPageEl(null); }}><Trash2 />Remove</Button>
                </div>
              </> : pageItem ? <>
                <p className="text-xs text-muted-foreground">Drag it on the page to move it, and drag the round corner handle to resize. Choose another picture below to exchange it.</p>
                <ClipartPicker current={pageItem.decoration} onPick={(d) => patchPageItem({ decoration: d })} />
                <div><Label className="text-xs text-muted-foreground">Colour</Label><div className="mt-2 flex flex-wrap gap-2">{CAPTION_COLOUR_SWATCHES.map((c) => <Button key={c.id} variant="ghost" size="icon-sm" aria-label={`${c.name} clip art colour`} aria-pressed={pageItem.colour === c.id} className={cn("studio-swatch border border-border", pageItem.colour === c.id && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: c.value }} onClick={() => patchPageItem({ colour: c.id })} />)}</div></div>
                <ClipartLook item={pageItem} patch={patchPageItem} />
                <Field label={`Size (${Math.round(pageItem.w)}%)`}><input aria-label="Clip art size" type="range" min={6} max={90} step={1} value={pageItem.w} className="mt-2 w-full accent-primary" onChange={(e) => patchPageItem({ w: Number(e.target.value), h: Number(e.target.value) })} /></Field>
                <Field label={`Rotation (${pageItem.rotation}°)`}><input aria-label="Clip art rotation" type="range" min={-180} max={180} step={1} value={pageItem.rotation} className="mt-2 w-full accent-primary" onChange={(e) => patchPageItem({ rotation: Number(e.target.value) })} /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => page && setPageClip(moveCoverItemLayer(page, pageItem.id, 1))}><ArrowUp />Bring forward</Button>
                  <Button variant="outline" size="sm" onClick={() => page && setPageClip(moveCoverItemLayer(page, pageItem.id, -1))}><ArrowDown />Send backward</Button>
                  <Button variant="outline" size="sm" onClick={() => { if (!page) return; const r = duplicateCoverItem(page, pageItem.id); setPageClip(r.cover); if (r.id) setPageEl(r.id); }}><Copy />Duplicate</Button>
                  <Button variant="outline" size="sm" className="text-destructive" onClick={() => { if (page) setPageClip(removeCoverItem(page, pageItem.id)); setPageEl(null); }}><Trash2 />Remove</Button>
                </div>
              </> : <>
                <Button variant="outline" size="sm" className="w-full" onClick={addPageText}><Type />Add a text box</Button>
                <ClipartPicker themeId={design.occasionId} onPick={addPageClip} />
                {!!page.items?.length && <p className="text-[11px] text-muted-foreground">Tap any text box or clip art on the page to move, resize, change or remove it.</p>}
              </>}
            </div>
            {(() => {
              const cap = page.textStyle ?? defaultCaptionStyle();
              const setCap = (patch: Partial<CaptionStyle>) => updatePage({ textStyle: { ...cap, ...patch } });
              return <div data-only="text" className="space-y-4">
                {!getLayout(page.layoutId).text && <div className="rounded-md border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">
                  This page's layout has no space for a caption. <button type="button" className="font-medium text-primary underline underline-offset-2" onClick={() => { commit(changeStudioLayout(design, page.id, "full-caption")); setSlot(null); }}>Use the Photo + caption layout</button> and your photos and caption stay on the page.
                </div>}
                <Field label="Page title or caption"><Textarea ref={captionRef} id="studio-caption" aria-label="Page caption" className="mt-2" value={page.text} onChange={(e) => updatePage({ text: e.target.value })} /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Caption font"><select aria-label="Caption font" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={cap.font} onChange={(e) => setCap({ font: e.target.value as CaptionStyle["font"] })}><option value="serif">Elegant serif</option><option value="sans">Clean sans-serif</option><option value="script">Handwritten</option><option value="playful">Playful</option></select></Field>
                  <Field label="Caption size"><select aria-label="Caption size" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={cap.size} onChange={(e) => setCap({ size: e.target.value as CaptionStyle["size"] })}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></Field>
                </div>
                <div><Label className="text-xs text-muted-foreground">Caption colour</Label><div className="mt-2 flex flex-wrap gap-2">{CAPTION_COLOUR_SWATCHES.map((c) => <Button key={c.id} variant="ghost" size="icon-sm" aria-label={`${c.name} caption colour`} title={c.name} aria-pressed={cap.colour === c.id} className={cn("rounded-full border border-border", cap.colour === c.id && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: c.value }} onClick={() => setCap({ colour: c.id })} />)}</div></div>
                <div><Label className="text-xs text-muted-foreground">Caption alignment</Label><div className="mt-2 flex gap-2">{([{ id: "left", name: "Left", Icon: AlignLeft }, { id: "center", name: "Centre", Icon: AlignCenter }, { id: "right", name: "Right", Icon: AlignRight }] as const).map(({ id, name, Icon }) => <Button key={id} variant={cap.align === id ? "secondary" : "outline"} size="sm" aria-label={`Align caption ${name.toLowerCase()}`} aria-pressed={cap.align === id} onClick={() => setCap({ align: id })}><Icon />{name}</Button>)}</div></div>
                <div>
                  <Button variant="outline" size="sm" aria-expanded={emojiOpen} onClick={() => setEmojiOpen(!emojiOpen)}><Smile />Add emoji</Button>
                  {emojiOpen && <div role="group" aria-label="Choose an emoji" className="mt-2 grid grid-cols-6 gap-1 rounded-md border border-border p-2 sm:grid-cols-7">{CAPTION_EMOJIS.map(({ emoji, name }) => <Button key={name} variant="ghost" size="icon-sm" className="text-base" aria-label={`Insert ${name} emoji`} title={name} onClick={() => insertEmoji(emoji)}>{emoji}</Button>)}</div>}
                </div>
              </div>;
            })()}
            <div className="flex flex-wrap gap-2">{page.slots.map((s, i) => <Button key={i} variant="outline" size="sm" onClick={() => { setSlot(i); setTool("photos"); }} aria-label={`Edit photo ${i + 1}`}><Image />Photo {i + 1}{s.imageId ? "" : " · empty"}</Button>)}</div>
            <div className="flex items-center justify-between border-t border-border pt-4"><Label className="text-xs text-muted-foreground">Page order</Label><div className="flex"><Button variant="ghost" size="icon-sm" aria-label="Move page earlier" title="Move page earlier" disabled={currentIndex === 0} onClick={() => { commit({ ...design, pages: moveItem(design.pages, currentIndex, currentIndex - 1) }); }}><ArrowLeft /></Button><Button variant="ghost" size="icon-sm" aria-label="Move page later" title="Move page later" disabled={currentIndex === design.pages.length - 1} onClick={() => { commit({ ...design, pages: moveItem(design.pages, currentIndex, currentIndex + 1) }); }}><ArrowRight /></Button></div></div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={addSpread} disabled={design.pages.length + 2 > MAX_PAGES} title={design.pages.length + 2 > MAX_PAGES ? `A book can have up to ${MAX_PAGES} interior pages` : "Add two facing pages after this one"}><Plus />Add 2 pages</Button>
              <Button variant="ghost" onClick={addPage} title="Add a single page after this one"><Plus />Add 1 page</Button>
            </div>
            {design.pages.length % 2 === 1 && <p className="text-[11px] text-muted-foreground">Your last spread has one empty page. “Add 1 page” completes it.</p>}
            {confirmRemove ? <div className="space-y-2"><p className="text-xs text-muted-foreground">Remove this page? Its photos remain in your photo library.</p><div className="flex gap-2"><Button variant="destructive" size="sm" onClick={() => { commit({ ...design, pages: design.pages.filter((p) => p.id !== page.id) }); setSlot(null); setConfirmRemove(false); if (design.pages.length === 1) selectSection("front"); }}>Remove page</Button><Button variant="ghost" size="sm" onClick={() => setConfirmRemove(false)}>Cancel</Button></div></div> : <Button variant="ghost" className="w-full text-destructive" onClick={() => setConfirmRemove(true)}><Trash2 />Remove page</Button>}
          </div> : null}
          </>}
          {notice && <p role="status" className="mt-4 text-xs text-primary">{notice}</p>}
        </div>
      </aside>
      <div className="studio-canvas flex flex-col">
        <div className="flex items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <div className="flex gap-1">
            {(["front", "pages", "back"] as const).map((s) => <Button key={s} size="sm" variant={section === s ? "secondary" : "ghost"} disabled={s === "pages" && !design.pages.length} onClick={() => selectSection(s)}>{s === "front" ? "Front cover" : s === "back" ? "Back cover" : "Pages"}</Button>)}
          </div>
          <div className="flex items-center gap-1"><Button size="sm" variant={bookView ? "secondary" : "ghost"} aria-pressed={bookView} onClick={() => setBookView((v) => !v)}><BookOpen /><span className="hidden sm:inline">{bookView ? "Edit view" : "Book view"}</span></Button><Button variant="ghost" size="icon-sm" disabled={bookView} aria-label={zoom ? "Zoom out" : "Zoom in"} title={zoom ? "Zoom out" : "Zoom in"} onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut /> : <ZoomIn />}</Button></div>
        </div>
        <div className="flex min-h-[290px] flex-1 items-center px-5 py-8 sm:min-h-[430px] sm:px-8">{bookView ? <div className="mx-auto w-full max-w-5xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-4 py-3 text-sm"><span>Book view: pages turn like a real book. Editing is paused here, so dragging never turns a page.</span><Button size="sm" onClick={() => setBookView(false)}>Edit this page</Button></div>
          <Suspense fallback={<p role="status" className="py-24 text-center text-sm text-muted-foreground">Opening the book…</p>}>
            <FlipBook design={design} images={images} label="Book view" initialPosition={section === "front" ? 0 : section === "back" ? 9999 : spreadStart + 1} jump={jump}
              onPositionChange={(position, total) => { if (position <= 0) selectSection("front", 0, true); else if (position >= total - 1) selectSection("back", 0, true); else selectSection("pages", position - 1, true); }}
              fallback={<>{canvas()}</>} />
          </Suspense>
        </div> : canvas()}</div>
        <div className={cn("flex items-center justify-center gap-4 pb-5", bookView && "hidden")}>
          <Button variant="ghost" size="icon" aria-label="Previous spread" title="Previous spread" disabled={section === "front"} onClick={() => navigate(-1)}><ChevronLeft /></Button>
          <span className="min-w-[120px] text-center text-xs text-muted-foreground">{section === "front" ? "Front cover" : section === "back" ? "Back cover" : `Pages ${spreadStart + 1}${spreadStart + 1 < design.pages.length ? `–${spreadStart + 2}` : ""} of ${design.pages.length}`}</span>
          <Button variant="ghost" size="icon" aria-label="Next spread" title="Next spread" disabled={section === "back"} onClick={() => navigate(1)}><ChevronRight /></Button>
          <Button variant="outline" size="sm" disabled={!design.pages.length} onClick={() => setReorganize(true)}><LayoutGrid />Reorganize</Button>
        </div>
        <nav ref={thumbnailStrip} aria-label="Book page thumbnails" className="flex touch-pan-x gap-2 overflow-x-auto border-t border-border bg-background/60 p-3"
          onPointerDown={e => { thumbnailGesture.current = { x: e.clientX, y: e.clientY, scroll: e.currentTarget.scrollLeft, moved: false }; }}
          onPointerMove={e => { const g = thumbnailGesture.current; if (g && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) g.moved = true; }}>
          {thumbnail("front", 0, true)}{design.pages.map((p, i) => <div key={p.id} className="shrink-0">{thumbnail("pages", i, true)}</div>)}{thumbnail("back", 0, true)}
          <Button variant="ghost" className="h-[80px] w-[60px] shrink-0 self-center" aria-label="Add interior page" title={design.pages.length + 2 > MAX_PAGES ? `A book can have up to ${MAX_PAGES} interior pages` : "Add a spread (2 pages)"} disabled={design.pages.length + 2 > MAX_PAGES} onClick={addSpread}><Plus /></Button>
        </nav>
      </div>
    </div>
    <footer className="border-t border-border px-5 py-3 text-[11px] text-muted-foreground">Saved in this browser, not online. Clearing browser data removes your draft.</footer>
    {preview && <div role="dialog" aria-modal="true" aria-label="Book preview" className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background">
      <div className="flex items-center justify-between border-b border-border px-5 py-4"><div><h2 className="text-2xl">{design.front.title || "Book preview"}</h2><p className="text-xs text-muted-foreground">{design.pages.length} interior pages · Design preview, not a print-ready proof</p></div><Button variant="ghost" size="icon" aria-label="Close preview" onClick={() => setPreview(false)}><X /></Button></div>
      <div className="studio-canvas flex-1 px-5 py-10"><div className="mx-auto max-w-5xl">
        <Suspense fallback={<p role="status" className="py-24 text-center text-sm text-muted-foreground">Opening the book…</p>}>
          <FlipBook design={design} images={images} label="Your book" fallback={<><div className="studio-preview-stage">{canvas(true)}</div><div className="flex items-center justify-center gap-4 p-5"><Button variant="outline" size="icon" aria-label="Previous preview spread" disabled={section === "front"} onClick={() => navigate(-1)}><ChevronLeft /></Button><span className="text-sm">{section === "pages" ? `Pages ${spreadStart + 1}–${Math.min(spreadStart + 2, design.pages.length)}` : section === "front" ? "Front cover" : "Back cover"}</span><Button variant="outline" size="icon" aria-label="Next preview spread" disabled={section === "back"} onClick={() => navigate(1)}><ChevronRight /></Button></div></>} />
        </Suspense>
      </div></div>
      <div className="space-y-2 border-t border-border p-5 text-center">{onOrder ? <Button onClick={() => { setPreview(false); onOrder(); }}><ShoppingBag />Add to cart</Button> : <Button disabled>Add to cart</Button>}<p className="text-sm text-muted-foreground">You choose size and finish on the next step. Prices and payment details are confirmed at checkout.</p></div>
    </div>}
  </section>;
}
