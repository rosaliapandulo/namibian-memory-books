import { localUuid } from "@/lib/local-uuid";
import { PageNumberJump, StudioPageRail } from "./StudioPageRail";
import { PhotoUsageLink } from "./PhotoUsageLink";
import { StudioRetractableDock } from "./StudioRetractableDock";
import { addStudioCoverItem, setStudioCoverPhoto, withoutTemplatePainting, clampPhotoFrame, removeStudioSlot, shiftStudioSlotLayer, syncLinenCover, syncLinenFromFront } from "@/lib/book/studio";
import { defaultLinenConfig, FOIL_COLOURS, getLinenColour, LINEN_COLOUR_SPECS, LINEN_COVER_STYLES } from "@/lib/book/linen";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { Crop as CropIcon, FlipHorizontal2, Square, AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Copy, Shapes, Check, ChevronLeft, ChevronRight, Eye, Image, LayoutGrid, Minus, Plus, Redo2, Save, ShoppingBag, Smile, Trash2, Type, Undo2, X, ZoomIn, ZoomOut, ChevronDown, ChevronUp, Palette, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PopoverClose } from "@radix-ui/react-popover";
import "./editor-ribbon.css";
import "./book-preview-scenes.css";
import "./seated-reading.css";
import "./immersive-worktable.css";



import "./studio-bottom-controls.css";
import { BookStand } from "./BookStand";
import { DragSource, WorktableDrag, WorktableDrop, type WorktablePoint } from "./WorktableDrag";
import { NamibiaClipart } from "./NamibiaClipart";
import { kitArtEntries, kitOf, type KitArt } from "@/lib/book/look-kit";
import { ROOMS, RoomPicker, useStudioRoom } from "./RoomPicker";
import "./editor-tab-palettes.css";
import { StudioAppearance } from "./StudioAppearance";
import { CafeBackdrop, CafePhotoBackdrop, CafeSeatPicker, type CafeMode, type CafeSeat } from "./CafeWorkspace";
import { TAB_PALETTES, TAB_PALETTE_ON_ACCENT, readTabPalette, writeTabPalette } from "./editor-tab-palettes";
import { DisplayMenu } from "@/components/site/DisplayMenu";
import { Hint } from "./Hint";
import { QuickRow } from "./QuickRow";
import { CollapsibleSection } from "./CollapsibleSection";
import { useCollapsed, usePinsAndRecents } from "@/lib/prefs/personal-hooks";
import { recentsShown } from "@/lib/prefs/personal";
import { setPrefs, usePrefs } from "@/lib/prefs/prefs";
import { toStored } from "@/lib/prefs/rail";
import { RailGrip, useRailReorder } from "./RailReorder";
import { TaskOutline } from "./TaskOutline";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StudioCoverDisplay, StudioCoverView, StudioPageView, type CoverElement } from "./StudioBook";
import { SpineEditor, spineAppearance } from "./SpineEditor";
import { SharedAssetPicker } from "./SharedAssetPicker";
import { PhotoFrameControls } from "./PhotoFrameControls";
import type { PhotoEditMode } from "./PhotoElement";
const PhotoCropDialog = lazy(() => import("./PhotoCropDialog").then((m) => ({ default: m.PhotoCropDialog })));
import { SpreadOverlay, SpreadPanel } from "./SpreadEditor";
import { useBookFlow } from "./useBookFlow";
import { MagazineSection } from "./MagazineSection";
import { KidsSection } from "./KidsSection";
import { NarrationSection } from "./NarrationSection";
import { WordImportPanel } from "./WordImportPanel";
import { addSpreadItem, completePairs, pairIndexOf, setSpreadItemPhoto, spreadHalf, spreadItemsOf, updateSpreadItem } from "@/lib/book/spread";
import { getLayout } from "@/lib/book/layouts";
import { pageNumberFor } from "@/lib/book/page-extras";
import { designSampleImages } from "@/lib/book/design-templates";
import { ArrangeSummary, useArrange } from "./ArrangePanel";
import { addStudioPhotoAt, artworkName, AUTOFILL_STYLES, studioCrop, studioPhotoLocations, type AutofillStyle } from "@/lib/book/studio";
import { studioPageIndex } from "@/lib/book/studio";
import { resolveStudioLocation, type StudioLocation, type StudioReaderMode } from "@/lib/book/studio-location";
import { changeStudioLayout, coverPhotoFrame, updateStudioSlot, defaultCaptionStyle, newStudioPage, placeStudioPhoto, selectStudioCoverStyle, STUDIO_COVER_STYLES, STUDIO_COLOURS, COVER_DECORATIONS, COVER_PATTERNS, addCoverItem, duplicateCoverItem, moveCoverItemLayer, newCoverItem, removeCoverItem, updateCoverItem, type CoverItem, type StudioCover, type StudioDesign } from "@/lib/book/studio";
import { isNamibiaClipart, type CoverDecoration } from "@/lib/book/studio";
import { moveItem } from "@/lib/book/local-draft";
import { createPanelLoader } from "@/lib/book/editor-panels";
import { PanelSkeleton } from "./EditorSkeleton";
import { newTextColourFor } from "@/lib/book/readable-colour";
import { isDialogOpen, isTypingTarget, shortcutFor } from "@/lib/book/editor-shortcuts";
import { DEFAULT_RAIL_ORDER, TOOL_LABELS, activeRailTool, railGroups, readSimpleMode, saveStatusLine, writeSimpleMode, type EditorTool, type RailTool } from "@/lib/book/simple-mode";
import { photoUrl, thumbUrl } from "@/lib/book/sample-photos";
import { loadSamplePhotos } from "@/lib/book/sample-photo-files";
import { sheetAfterToolTap, toggleSheetSize, usePhoneLayout, type SheetState } from "@/lib/book/phone-sheet";
import { createHistory, recordChange, redoStep, undoStep, type History } from "@/lib/book/design-history";
import { duplicateFreeSlot, removeFreeSlot, shiftFreeSlotLayer } from "@/lib/book/free-slot";
import { editorProgress } from "@/lib/book/editor-progress";
import { ItemToolbar } from "./ItemToolbar";
import { FirstSpreadSuggestions } from "./FirstSpreadSuggestions";
import { FIRST_SPREAD_ACCEPT, canSuggestFirstSpread, firstSpreadProposals, isFirstSpreadImage, sameFirstSpread, type FirstSpreadProposal } from "@/lib/book/first-spread-suggestions";
// Heavy panels load the first time they are opened, not with the editor.
const loadLayoutLibrary = createPanelLoader(() => import("./LayoutLibrary"));
const PrintProof = lazy(() => import("./PrintProof").then((m) => ({ default: m.PrintProof })));
const loadReorganize = createPanelLoader(() => import("./ReorganizePages"));
const loadCoachMarks = createPanelLoader(() => import("./CoachMarks"));
const loadPhotoPicker = createPanelLoader(() => import("./BookPhotoPicker"));
const loadPhoneUpload = createPanelLoader(() => import("./PhoneUploadDialog"));
const loadClipartPicker = createPanelLoader(() => import("./ClipartPicker"));
const LayoutLibrary = lazy(() => loadLayoutLibrary.load().then((m) => ({ default: m.LayoutLibrary })));
const ReorganizePages = lazy(() => loadReorganize.load().then((m) => ({ default: m.ReorganizePages })));
const CoachMarks = lazy(() => loadCoachMarks.load().then((m) => ({ default: m.CoachMarks })));
const BookPhotoPicker = lazy(() => loadPhotoPicker.load().then((m) => ({ default: m.BookPhotoPicker })));
const PhoneUploadDialog = lazy(() => loadPhoneUpload.load().then((m) => ({ default: m.PhoneUploadDialog })));
const ClipartPicker = lazy(() => loadClipartPicker.load().then((m) => ({ default: m.ManagedClipartPicker })));
const FlipBook = lazy(() => import("./FlipBook").then((m) => ({ default: m.FlipBook })));
import { PhotoBorderChoices, PhotoBorderSelectOptions } from "./PhotoBorderChoices";
import type { CreationPhoto } from "@/lib/book/creation-draft";
import type { BookPageData, CaptionStyle, Crop, LayoutId, RenderImage } from "@/lib/book/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { PageShape } from "./page-shape";
import { TrimPicker } from "./TrimPicker";
import { BOOK_KIND_NAME, bookLimits, describeCounts, trimAspect, trimById, trimDimensions, trimsForKind } from "@/lib/book/trims";
import { PhotoQualityBadge, PlacedPhotoBadges } from "./PhotoQualityBadge";
import { qualityByPhoto } from "@/lib/photos/quality";
import { usePhotoSizes } from "@/lib/photos/use-photo-sizes";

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
  /** "studio" is the full-screen editor with Simple mode; "classic" is the older page-in-the-site layout (?shell=classic). */
  shell?: "studio" | "classic";
  /** Back to shop. When given, the link goes through the router instead of reloading the page. */
  onLeave?: () => void;
  /** The undo and redo lists. The page passes its own so that changes made outside the editor (Themes, Change look) can be undone here too. */
  history?: History<StudioDesign>;
  initialLocation?: StudioLocation | undefined;
  onLocationChange?: (location: StudioLocation) => void;
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label className="text-xs text-muted-foreground">{label}{children}</Label></div>;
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
  return <Button variant="outline" className="w-full" onClick={onStart}>Crop within frame</Button>;
}

export function BookStudio({ design, photos, order, saveStatus, onChange, onOrderChange, onSave, onBack, onDesigns, onAddPhotos, onOrder, draftsSlot, shell = "classic", onLeave, history: historyProp, initialLocation, onLocationChange, }: Props) {
  const { confirm, dialog: confirmDialog } = useConfirm();
  const studioShell = shell === "studio";
  const status = saveStatusLine(saveStatus);
  const [simple, setSimple] = useState(readSimpleMode);
  const [tabPalette, setTabPalette] = useState<(typeof TAB_PALETTES)[number]>(TAB_PALETTES[0]);
  useEffect(() => { if (studioShell) setTabPalette(readTabPalette()); }, [studioShell]);
  const [moreOpen, setMoreOpen] = useState(false);
  const [toolLabelsCompact, setToolLabelsCompact] = useState(false);
  const [sampling, setSampling] = useState(false);
  const [firstSpreadBatch, setFirstSpreadBatch] = useState<{ source: BookPageData[]; ids: string[] } | null>(null);
  const [firstSpreadDragging, setFirstSpreadDragging] = useState(false);
  const firstSpreadDragDepth = useRef(0);
  const firstSpreadFiles = useRef<HTMLInputElement>(null);
  const firstSpreadChoose = useRef<HTMLButtonElement>(null);
  const designRef = useRef(design);
  designRef.current = design;
  /** Page shape of this book (width / height) and the most pages it can have. */
  const aspect = trimAspect(design.sizeId);
  const MAX_PAGES = bookLimits(design).max;
  const panelRef = useRef<HTMLElement>(null);
  const [photoMode, setPhotoMode] = useState<PhotoEditMode>("frame");
  const colourPrefs = usePinsAndRecents("colour");
  const [, setSpreadToolsClosed] = useCollapsed("spread-tools");
  // Marks the page as the editor so phones can hide the promo bar and site header above it (see styles.css).
  useEffect(() => { document.documentElement.dataset["editor"] = "1"; return () => { delete document.documentElement.dataset["editor"]; }; }, []);
  const [coverEl, setCoverEl] = useState<CoverElement | null>(null);
  const [pageEl, setPageEl] = useState<string | null>(null);
  /** The selected picture across the fold (an id in the pair's spread items). */
  const [spreadEl, setSpreadEl] = useState<string | null>(null);
  const [startLocation] = useState(() => resolveStudioLocation(design.pages, initialLocation));
  const [section, setSection] = useState<StudioLocation["section"]>(startLocation.section);
  const [pageIndex, setPageIndex] = useState(startLocation.pageIndex ?? 0);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(startLocation.pageId ?? null);
  const thumbnailStrip = useRef<HTMLElement>(null);
  const thumbnailGesture = useRef<{ x: number; y: number; scroll: number; moved: boolean } | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [photoTarget, setPhotoTarget] = useState<{ cover?: "front" | "back"; itemId?: string; pageId?: string; slot?: number; point?: { x: number; y: number } } | null>(null);
  const [phoneUploadOpen, setPhoneUploadOpen] = useState(false);
  const [tool, setTool] = useState<EditorTool>("design");
  const phone = usePhoneLayout(studioShell);
  const [sheet, setSheet] = useState<SheetState>("closed");
  const sheetOpener = useRef<HTMLElement | null>(null);
  const closeSheet = () => { setSheet("closed"); const opener = sheetOpener.current; sheetOpener.current = null; if (opener?.isConnected) opener.focus(); };
  const [preview, setPreview] = useState(false);
  const designReview = import.meta.env["VITE_GOODNESS_DESIGN_REVIEW"] === "1";
  const slimPreview = studioShell && (import.meta.env.MODE === "production" || designReview);
  const [previewMode, setPreviewMode] = useState<StudioReaderMode | "proof">("reading");
  const atTable = previewMode === "tabletop";
  const previewOpener = useRef<HTMLElement | null>(null);
  const previewHeader = useRef<HTMLButtonElement>(null);
  // How the book is edited: upright, unless the customer picks the table (Appearance, or "Edit on table"). Looking at it on the table in Preview does not change this.
  const [presentation, setPresentation] = useState<StudioReaderMode>("reading");
  const openPreview = (opener: HTMLElement) => { previewOpener.current = opener; setPreviewMode(presentation); setPreview(true); };
  const closePreview = () => {
    setPreview(false);
    const opener = previewOpener.current;
    if (opener?.isConnected) requestAnimationFrame(() => opener.focus({ preventScroll: true }));
  };
  const changePresentation = (mode: StudioReaderMode) => {
    setPresentation(mode);
    setPreviewMode((current) => current === "proof" ? current : mode);
  };
  const showPreviewMode = (mode: "reading" | "tabletop" | "proof") => {
    setPreviewMode(mode);
    requestAnimationFrame(() => previewHeader.current?.focus({ preventScroll: true }));
  };
  const [previewScene, setPreviewScene] = useStudioRoom();
  const lastRoom = useRef<typeof previewScene>("cafe");
  if (previewScene !== "plain") lastRoom.current = previewScene;
  const [cafeSeat, setCafeSeat] = useState<CafeSeat | null>(null);
  const [cafeMode, setCafeMode] = useState<CafeMode>("3d");
  const [cafeReady, setCafeReady] = useState(false);
  const changeCafeMode = (mode: CafeMode) => { if (mode !== cafeMode) { setCafeReady(false); setCafeMode(mode); } };
  const changeWorkspaceRoom = (room: typeof previewScene) => { setCafeSeat(null); setCafeReady(false); setPreviewScene(room); };
  // A new tool opens at the top of its panel (tools that scroll to a part of the panel do so after this).
  useEffect(() => { panelRef.current?.scrollTo?.({ top: 0 }); }, [tool]);
  // Work that is not needed for the first paint (tips, photo picker, panels) waits until the browser is idle.
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const warm = () => { setIdle(true); for (const l of [loadPhotoPicker, loadLayoutLibrary, loadClipartPicker, loadReorganize, loadCoachMarks]) void l.preload(); };
    if (ric) { const id = ric(warm, { timeout: 1500 }); return () => window.cancelIdleCallback?.(id); }
    const t = setTimeout(warm, 300);
    return () => clearTimeout(t);
  }, []);
  // Book view: the same book as a page-turning flip book. Editing is paused there so dragging can never turn a page.
  const [bookView, setBookView] = useState(false);
  const [compactHeader, setCompactHeader] = useState(false);
  // The top bar tucks away so the book gets the room; on screens without hover it starts open, since there is nothing to reach with.
  const [headerPinned, setHeaderPinned] = useState(false);
  useEffect(() => { if (typeof window !== "undefined" && window.matchMedia?.("(hover: none)").matches) setHeaderPinned(true); }, []);
  const [pageStripOpen, setPageStripOpen] = useState(!studioShell);
  const [toolDockRequest, setToolDockRequest] = useState(0);
  const [coverView, setCoverView] = useState<"spine" | "whole" | null>(null);
  const [jump, setJump] = useState({ to: 0, id: 0 });
  const [autofillStyle, setAutofillStyle] = useState<AutofillStyle>("mixed");
  // Full-screen preview must close with Escape, like any modal dialog.
  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) closePreview(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);
  useEffect(() => { if (preview && slimPreview) previewHeader.current?.focus({ preventScroll: true }); }, [preview, slimPreview]);
  const [reorganize, setReorganize] = useState(false);
  const sheetWasOpen = useRef(false);
  // Escape closes the sheet. When it opens, focus moves into it and the book is scrolled up so it shows above the sheet.
  useEffect(() => {
    if (!phone || sheet === "closed") { sheetWasOpen.current = false; return; }
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented && !preview && !reorganize && !isDialogOpen(document)) closeSheet(); };
    window.addEventListener("keydown", onKey);
    if (!sheetWasOpen.current) {
      sheetWasOpen.current = true;
      panelRef.current?.focus({ preventScroll: true });
      const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset["motion"] === "reduce";
      requestAnimationFrame(() => document.querySelector(".studio-canvas")?.scrollIntoView?.({ block: "start", behavior: calm ? "auto" : "smooth" }));
    }
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, sheet, preview, reorganize]);
  const [photoFilter, setPhotoFilter] = useState<"all" | "unused" | "used">("all");
  const photoLocations = useMemo(() => studioPhotoLocations(design), [design]);
  const filteredPhotoIds = order.filter(id => photoFilter === "all" || (photoFilter === "used") === photoLocations.has(id));
  // How sharp each photo will print (editor shell only): real pixel sizes are read one photo at a time.
  const photoSizes = usePhotoSizes(studioShell ? photos : []);
  const photoQuality = useMemo(() => (studioShell ? qualityByPhoto(design, photoSizes) : {}), [studioShell, design, photoSizes]);
  const [zoom, setZoom] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const activeCafeSeat = studioShell && !preview && !focusMode && previewScene === "cafe" ? cafeSeat : null;
  const focusCanvas = studioShell && focusMode && !bookView && !coverView;
  const headerIsCompact = compactHeader || focusCanvas;
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);
  /** Plain-words message for screen readers after a keyboard nudge or delete. */
  const [announce, setAnnounce] = useState("");
  const nudgeBurst = useRef<{ id: string; at: number } | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const captionRef = useRef<HTMLTextAreaElement>(null);
  const ownHistory = useRef<History<StudioDesign>>(createHistory());
  const history = { current: historyProp ?? ownHistory.current };
  const progress = useMemo(() => editorProgress(design), [design]);
  // Sample pictures from a chosen template show until the customer's own photos take their places.
  const images: Record<string, RenderImage> = { ...designSampleImages(design), ...Object.fromEntries(photos.map((p) => [p.id, { id: p.id, url: p.url, width: 1024, height: 1024 }])) };
  const bookFlow = useBookFlow(design);
  const currentIndex = studioPageIndex(design.pages, selectedPageId, pageIndex);
  const page = design.pages[currentIndex];
  const locationPageId = page?.id;
  useEffect(() => {
    const location: StudioLocation = section === "pages" && locationPageId !== undefined
      ? { section, pageId: locationPageId, pageIndex: currentIndex }
      : { section: section === "back" ? "back" : "front" };
    onLocationChange?.(location);
  }, [section, locationPageId, currentIndex, onLocationChange]);
  const setCurrentPage = (index: number) => {
    const valid = studioPageIndex(design.pages, null, index);
    setPageIndex(valid); setSelectedPageId(design.pages[valid]?.id ?? null); setSpreadEl(null);
  };
  useEffect(() => {
    if (section === "pages") { setSelectedPageId(page?.id ?? null); setPageIndex(currentIndex); }
    const strip = thumbnailStrip.current;
    const active = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !active) return;
    const bounds = strip.getBoundingClientRect(), target = active.getBoundingClientRect();
    if (target.left < bounds.left || target.right > bounds.right) strip.scrollLeft += target.left - bounds.left - (bounds.width - target.width) / 2;
  }, [section, page?.id, currentIndex, design.pages.length, pageStripOpen]);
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
      else if (target.slot !== undefined) { commit(updateStudioSlot(design, p.id, target.slot, { imageId: id, crop: { x: 50, y: 50, zoom: 1 } })); void arrange.autoFit(p.id, target.slot, id); }
    } else if (target.cover) {
      const c = design[target.cover];
      if (target.point) { const item = newCoverItem("photo", { x: target.point.x - 20, y: target.point.y - 15, imageId: id }); commit({ ...design, [target.cover]: addStudioCoverItem(c, item, design.palette) }); setCoverEl(`item:${item.id}`); }
      else if (target.itemId) commit({ ...design, [target.cover]: updateCoverItem(c, target.itemId, { imageId: id, crop: { x: 50, y: 50, zoom: 1 } }) });
      else commit({ ...design, [target.cover]: setStudioCoverPhoto(c, id) });
    }
    setPhotoTarget(null); setPhotoMode("frame");
  };

  const commit = (next: StudioDesign) => {
    recordChange(history.current, design);
    setNotice("");
    onChange(next);
  };
  const undo = () => {
    const previous = undoStep(history.current, design);
    if (!previous) return;
    onChange(previous); setSlot(null);
  };
  const redo = () => {
    const next = redoStep(history.current, design);
    if (!next) return;
    onChange(next); setSlot(null);
  };
  const updateCover = (patch: Partial<StudioCover>) => {
    const next = { ...design, [section === "back" ? "back" : "front"]: { ...cover, ...patch } };
    commit(section === "front" ? syncLinenFromFront(next) : next);
  };
  const coverKey = section === "back" ? "back" : "front";
  const setCover = (next: StudioCover) => commit({ ...design, [coverKey]: next });
  const selectedItem = coverEl?.startsWith("item:") ? cover.items?.find((i) => `item:${i.id}` === coverEl) : undefined;
  const patchItem = (patch: Partial<CoverItem>) => { if (selectedItem) setCover(updateCoverItem(cover, selectedItem.id, patch)); };
  const spreadPhoto = section === "pages" ? spreadItemsOf(design, spreadStart).find((item) => item.id === spreadEl && item.kind === "photo") : undefined;
  const pageItem = page?.items?.find((i) => i.id === pageEl);
  const pagePhoto = pageItem?.kind === "photo" ? pageItem : undefined;
  const cropFrame = section === "pages" ? spreadPhoto ?? pagePhoto ?? selectedFrame : selectedItem?.kind === "photo" ? selectedItem : coverEl === "photo" ? cover.photoFrame ?? coverPhotoFrame(cover.style) : undefined;
  const cropId = section === "pages" ? spreadPhoto?.imageId ?? pagePhoto?.imageId ?? (slot !== null ? page?.slots[slot]?.imageId : undefined) : selectedItem?.kind === "photo" ? selectedItem.imageId : coverEl === "photo" ? cover.imageId : undefined;
  const cropImage = cropId ? images[cropId] : undefined;
  const cropTarget = (section === "pages" ? spreadPhoto?.crop ?? pagePhoto?.crop ?? selectedCrop : selectedItem?.kind === "photo" ? selectedItem.crop : cover.crop) ?? { x: 50, y: 50, zoom: 1 };
  const cropLauncher = useRef<HTMLElement | null>(null);
  const openCrop = () => {
    cropLauncher.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPhotoMode("crop");
  };
  const closeCrop = () => setPhotoMode("frame");
  const changeCrop = (crop: Crop) => {
    if (spreadPhoto && design.pages[spreadStart]) commit(updateSpreadItem(design, design.pages[spreadStart]!.id, spreadPhoto.id, { crop }));
    else if (section === "pages" && page && pagePhoto) setPageClip(updateCoverItem(page, pagePhoto.id, { crop }));
    else if (section === "pages" && page && slot !== null) commit(updateStudioSlot(design, page.id, slot, { crop }));
    else if (selectedItem?.kind === "photo") patchItem({ crop });
    else if (coverEl === "photo") updateCover({ crop });
  };
  const addItem = (kind: CoverItem["kind"], extra: Partial<CoverItem> = {}, keepTool = false) => {
    const step = (((cover.items ?? []).length % 7) - 3) * 7;
    const colour = newTextColourFor(design, coverKey);
    const item = newCoverItem(kind, {
      ...(kind !== "photo" && { colour }),
      ...(kind === "decoration" && { x: 40 + step, y: 40 + step }),
      ...extra,
    });
    setCover(addStudioCoverItem(cover, item, design.palette));
    setCoverEl(`item:${item.id}`);
    if (!keepTool) setTool("design");
  };
  const updatePage = (patch: Partial<BookPageData>) => {
    if (!page) return;
    commit({ ...design, pages: design.pages.map((p) => p.id === page.id ? { ...p, ...patch } : p) });
  };
  /* Interior clip art: same item model and helpers as the cover. */

  const setPageClip = (next: BookPageData) => commit({ ...design, pages: design.pages.map((p) => p.id === next.id ? next : p) });
  const patchPageItem = (patch: Partial<CoverItem>) => { if (page && pageItem) setPageClip(updateCoverItem(page, pageItem.id, patch)); };
  const addPageClip = (decoration: CoverDecoration) => {
    if (!page) return;
    const item = newCoverItem("decoration", { decoration, colour: newTextColourFor(design, "page", page), x: 38, y: 38, w: 24, h: 24 });
    setPageClip(addCoverItem(page, item)); setPageEl(item.id); setSlot(null); setTool(tool === "text" ? "text" : "design");
  };
  /* Magazine text frames: the selected text item wherever it lives (cover, page or across the fold) and how to add or change one. */
  const spreadLeft = design.pages[spreadStart];
  const spreadFrame = spreadEl ? spreadItemsOf(design, spreadStart).find((i) => i.id === spreadEl && i.kind === "text") : undefined;
  const worktable = slimPreview;
  const lookKit = kitOf(design.palette);
  const placeWorktableArt = (decoration: CoverDecoration, target?: string, point?: WorktablePoint) => {
    if (section !== "pages") {
      if (target && target !== "current-cover") return;
      const item = newCoverItem("decoration", { decoration, colour: newTextColourFor(design, coverKey),
        ...(point ? { x: point.x - 10, y: point.y - 10 } : {}) });
      setCover(addStudioCoverItem(cover, item, design.palette)); setCoverEl(`item:${item.id}`);
    } else {
      const index = target ? design.pages.findIndex((p) => p.id === target) : currentIndex;
      const destination = design.pages[index];
      if (!destination || index < spreadStart || index > spreadStart + 1) return;
      const item = newCoverItem("decoration", { decoration, colour: newTextColourFor(design, "page", destination),
        w: 24, h: 24, x: (point?.x ?? 50) - 12, y: (point?.y ?? 50) - 12 });
      setPageClip(addCoverItem(destination, item)); setCurrentPage(index); setPageEl(item.id); setSlot(null);
    }
    setPhotoMode("frame"); setTool("design"); setNotice("Clip art placed.");
  };
  const placeWorktablePhoto = (id: string, target?: string, point?: WorktablePoint) => {
    if (!photos.some(p => p.id === id)) return;
    if (section !== "pages") {
      if (target && target !== "current-cover") return;
      if (!cover.imageId || withoutTemplatePainting(cover) !== cover) {
        setCover(setStudioCoverPhoto(cover, id));
        setCoverEl("photo");
      } else {
        const p = point ?? { x: 50, y: 50 };
        const item = newCoverItem("photo", { imageId: id, x: p.x - 20, y: p.y - 15 });
        setCover(addStudioCoverItem(cover, item, design.palette));
        setCoverEl(`item:${item.id}`);
      }
    } else {
      const index = target ? design.pages.findIndex(p => p.id === target) : currentIndex;
      const p = design.pages[index];
      if (!p || index < spreadStart || index > spreadStart + 1) return;
      const rects = getLayout(p.layoutId).slots;
      const slotIndex = p.slots.findIndex((s, i) => {
        if (s.imageId || s.hidden) return false;
        if (!point) return true;
        const rect = s.frame ?? rects[i];
        return !!rect && point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
      });
      if (slotIndex >= 0) commit(updateStudioSlot(design, p.id, slotIndex, { imageId: id, crop: { x: 50, y: 50, zoom: 1 } }));
      else commit(addStudioPhotoAt(design, p.id, id, point ?? { x: 50, y: 50 }));
      setCurrentPage(index); setPageEl(null); setSlot(slotIndex >= 0 ? slotIndex : p.slots.length);
    }
    setPhotoMode("frame"); setNotice("Photo placed. Existing photos were kept.");
  };
  const selectedPhotoSlot = slot !== null ? page?.slots[slot] : undefined;
  const coverLabel = coverKey === "front" ? "Front cover" : "Back cover";
  const canvasLabel = coverView === "spine" ? "spine" : coverView === "whole" ? "whole cover"
    : section === "pages" ? `page ${currentIndex + 1}` : coverLabel.toLowerCase();
  const destinationLabel = section !== "pages" ? coverLabel.toLowerCase()
    : spreadPhoto ? `pages ${spreadStart + 1}–${spreadStart + 2}` : `page ${currentIndex + 1}`;
  const selectedPhotoId = section === "pages"
    ? (spreadPhoto ?? pagePhoto ?? selectedPhotoSlot)?.imageId
    : selectedItem?.kind === "photo" ? selectedItem.imageId : coverEl === "photo" ? cover.imageId : null;
  const photoAction = selectedPhotoId ? `Replace photo on ${destinationLabel}` : `Add photo to ${destinationLabel}`;
  const placePanelPhoto = (id: string) => {
    if (selectedPhotoId === id) return;
    const patch = { imageId: id, crop: studioCrop() };
    if (section === "pages") {
      if (!page) return;
      if (spreadPhoto && spreadLeft) commit(setSpreadItemPhoto(design, spreadLeft.id, spreadPhoto.id, id));
      else if (pagePhoto) patchPageItem(patch);
      else if (slot !== null && selectedPhotoSlot && !selectedPhotoSlot.hidden) commit(updateStudioSlot(design, page.id, slot, patch));
      else placeWorktablePhoto(id);
    } else if (selectedItem?.kind === "photo") patchItem(patch);
    else if (coverEl === "photo" || (!cover.imageId && withoutTemplatePainting(cover) === cover)) setCover(setStudioCoverPhoto(cover, id));
    else {
      const item = newCoverItem("photo", { imageId: id });
      setCover(addStudioCoverItem(cover, item, design.palette));
      setCoverEl(`item:${item.id}`);
    }
    setPhotoMode("frame");
  };
  const editKitPiece = (art: KitArt, key: string, pageIndex?: number) => {
    // Keep the original corner bleed until the reader actually moves or resizes the piece.
    const item = { ...newCoverItem("decoration", { decoration: art.clip, w: art.w, h: art.h, rotation: art.rotation, opacity: art.opacity, bleed: true }), x: art.x, y: art.y };
    if (pageIndex === undefined) {
      setCover(addCoverItem({ ...cover, kitArtEdited: [...(cover.kitArtEdited ?? []), key] }, item)); setCoverEl(`item:${item.id}`);
    } else {
      const destination = design.pages[pageIndex];
      if (!destination) return;
      setPageClip(addCoverItem({ ...destination, kitArtEdited: [...(destination.kitArtEdited ?? []), key] }, item));
      setCurrentPage(pageIndex); setPageEl(item.id); setSlot(null);
    }
    setPhotoMode("frame"); setTool("design"); setNotice("Template artwork selected. You can change or remove it without changing the template.");
  };
  const artOnBook = studioShell && tool === "clipart" ? (section === "pages"
    ? [spreadStart, spreadStart + 1].flatMap((index) => {
        const p = design.pages[index];
        if (!p) return [];
        return [
          ...(p.items ?? []).filter((item) => item.kind === "decoration").map((item, i) => ({
            key: item.id, decoration: item.decoration, name: `${artworkName(item.decoration)} · Page ${index + 1}`, position: i + 1,
            select: () => { setCurrentPage(index); setPageEl(item.id); setSlot(null); setPhotoMode("frame"); setTool("design"); },
          })),
          ...(lookKit && p.kit ? kitArtEntries(lookKit, p.kit, p.kitArtEdited).map(({ art, key }, i) => ({
            key: `${p.id}:${key}`, decoration: art.clip, name: `${artworkName(art.clip)} · Page ${index + 1} (template)`, position: i + 1, select: () => editKitPiece(art, key, index),
          })) : []),
        ];
      }).concat(spreadItemsOf(design, spreadStart).filter(item => item.kind === "decoration").map((item, index) => ({
        key: item.id, decoration: item.decoration, position: index + 1,
        name: `${artworkName(item.decoration)} · Pages ${spreadStart + 1}–${spreadStart + 2}`,
        select: () => {
          setSlot(null); setPageEl(null); setSpreadEl(item.id); setPhotoMode("frame");
          setSpreadToolsClosed(false); setTool("layouts");
        },
      })))
    : [
      ...(cover.items ?? []).filter((item) => item.kind === "decoration").map((item, i) => ({
        key: item.id, decoration: item.decoration, name: `${artworkName(item.decoration)} · ${coverLabel}`, position: i + 1,
        select: () => { setCoverEl(`item:${item.id}`); setPhotoMode("frame"); setTool("design"); },
      })),
      ...(lookKit && (!cover.items?.length || cover.kitArtEdited) ? kitArtEntries(lookKit, "cover", cover.kitArtEdited).map(({ art, key }, i) => ({
        key, decoration: art.clip, name: `${artworkName(art.clip)} · ${coverLabel} (template)`, position: i + 1, select: () => editKitPiece(art, key),
      })) : []),
    ]) : [];
  const magazineItem = section !== "pages" ? (selectedItem?.kind === "text" ? selectedItem : undefined) : pageItem?.kind === "text" ? pageItem : spreadFrame;
  const magazinePatch = (patch: Partial<CoverItem>) => {
    if (section !== "pages") patchItem(patch);
    else if (pageItem?.kind === "text") patchPageItem(patch);
    else if (spreadFrame && spreadLeft) commit(updateSpreadItem(design, spreadLeft.id, spreadFrame.id, patch));
  };
  const magazineAdd = (patch: Partial<CoverItem>, where: "here" | "spread") => {
    if (section !== "pages") { addItem("text", patch); return; }
    if (!page) return;
    const colour = newTextColourFor(design, "page", page);
    if (where === "spread" && spreadLeft) {
      const item = { id: localUuid(), kind: "text" as const, rotation: 0, x: 8, y: 14, w: 184, h: 74, colour, ...patch };
      commit(addSpreadItem(design, spreadLeft.id, item)); setSpreadEl(item.id); setPageEl(null); setSlot(null); setTool("design"); return;
    }
    const item = newCoverItem("text", { colour, ...patch });
    setPageClip(addCoverItem(page, item)); setPageEl(item.id); setSpreadEl(null); setSlot(null); setTool("design");
  };
  const magazine = <><MagazineSection design={design} item={magazineItem} flow={bookFlow} canSpread={section === "pages" && pairIndexOf(currentIndex) < completePairs(design)} onAdd={magazineAdd} onPatch={magazinePatch} onLanguage={(language) => commit({ ...design, language })} wordImport={<WordImportPanel getDesign={() => designRef.current} commit={commit} say={setNotice} />} /><KidsSection design={design} item={magazineItem} onAdd={magazineAdd} onPatch={magazinePatch} /><NarrationSection design={design} getDesign={() => designRef.current} commit={commit} /></>;
  /* Quick toolbar: the selected free item (clip art, text box or photo on the cover or a page, or a photo placed freely on a page). */
  const freeSlotOn = section === "pages" && page && slot !== null && page.slots[slot]?.free ? slot : null;
  const freeItemOn = section === "pages" ? pageItem : selectedItem;
  const holderItems = (section === "pages" ? page?.items : cover.items) ?? [];
  const freeIndex = freeItemOn ? holderItems.findIndex((i) => i.id === freeItemOn.id) : -1;
  const toolbarShown = !preview && !bookView && !coverView && !reorganize && photoMode === "frame" && (freeSlotOn !== null || !!freeItemOn);
  const backToCanvas = () => document.getElementById("studio-canvas")?.focus({ preventScroll: true });
  const removeFreeNow = () => {
    if (freeSlotOn !== null && page) { commit(removeFreeSlot(design, page.id, freeSlotOn)); setSlot(null); }
    else if (freeItemOn && section === "pages" && page) { setPageClip(removeCoverItem(page, freeItemOn.id)); setPageEl(null); }
    else if (freeItemOn) { setCover(removeCoverItem(cover, freeItemOn.id)); setCoverEl(null); }
    else return;
    setAnnounce("Removed. Press Control Z to bring it back.");
    backToCanvas();
  };
  const removePageFrame = (pageId: string, index: number) => {
    const next = removeStudioSlot(design, pageId, index);
    if (next === design) return;
    commit(next);
    setSlot(null);
    setPhotoTarget(null);
    setPhotoMode("frame");
    setAnnounce("Photo frame removed. Undo restores it.");
    setNotice("Photo frame removed. Your original is still in the photo library.");
  };
  const duplicateFreeNow = () => {
    if (freeSlotOn !== null && page) { const r = duplicateFreeSlot(design, page.id, freeSlotOn); if (r.slot === null) return; commit(r.design); setSlot(r.slot); }
    else if (freeItemOn && section === "pages" && page) { const r = duplicateCoverItem(page, freeItemOn.id); setPageClip(r.cover); if (r.id) setPageEl(r.id); }
    else if (freeItemOn) { const r = duplicateCoverItem(cover, freeItemOn.id); setCover(r.cover); if (r.id) setCoverEl(`item:${r.id}`); }
    else return;
    setAnnounce("Copied. The copy is selected.");
  };
  const layerFreeNow = (direction: 1 | -1) => {
    if (freeSlotOn !== null && page) commit(shiftFreeSlotLayer(design, page.id, freeSlotOn, direction));
    else if (freeItemOn && section === "pages" && page) setPageClip(moveCoverItemLayer(page, freeItemOn.id, direction));
    else if (freeItemOn) setCover(moveCoverItemLayer(cover, freeItemOn.id, direction));
    else return;
    setAnnounce(direction > 0 ? "Brought forward." : "Sent backward.");
  };
  /* Keyboard shortcuts. The listener is added once and always calls the latest handler. */
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => undefined);
  keyHandler.current = (e) => {
    if (e.defaultPrevented || e.isComposing || preview || bookView || coverView || reorganize || isTypingTarget(e.target) || isDialogOpen(document)) return;
    const action = shortcutFor(e);
    if (!action) return;
    if (action.type === "undo") { if (!history.current.past.length) return; e.preventDefault(); nudgeBurst.current = null; undo(); return; }
    if (action.type === "redo") { if (!history.current.future.length) return; e.preventDefault(); nudgeBurst.current = null; redo(); return; }
    const onPage = section === "pages" ? pageItem : undefined;
    const free = onPage ?? (section !== "pages" ? selectedItem : undefined);
    if (!free) return;
    e.preventDefault();
    if (action.type === "delete") { removeFreeNow(); return; }
    const next = { x: free.x + action.dx, y: free.y + action.dy };
    const now = Date.now();
    const burst = nudgeBurst.current?.id === free.id && now - nudgeBurst.current.at < 700;
    nudgeBurst.current = { id: free.id, at: now };
    const apply = (d: StudioDesign) => onChange(d);
    if (onPage && page) { const d = { ...design, pages: design.pages.map((p) => p.id === page.id ? updateCoverItem(p, free.id, next) : p) }; if (burst) apply(d); else commit(d); }
    else { const d = { ...design, [coverKey]: updateCoverItem(cover, free.id, next) }; if (burst) apply(d); else commit(d); }
    setAnnounce(`Moved ${action.dx < 0 ? "left" : action.dx > 0 ? "right" : action.dy < 0 ? "up" : "down"} ${Math.abs(action.dx || action.dy)} percent.`);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const addPageText = () => {
    if (!page) return;
    const item = newCoverItem("text", { x: 15, y: 72, w: 70, h: 14, colour: newTextColourFor(design, "page", page) });
    setPageClip(addCoverItem(page, item)); setPageEl(item.id); setSlot(null); setTool(tool === "text" ? "text" : "design");
  };
  const applyLayout = async (id: LayoutId) => {
    if (!page || page.layoutId === id) return;
    if (page.text.trim() && !getLayout(id).text && !(await confirm({ title: "This layout has no text area", description: "Your caption will be saved but hidden until you choose a layout with text.", confirmLabel: "Apply layout" }))) return;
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
  const followReadingLocation = (next: StudioLocation["section"], index = 0) => {
    if (next === section && (next !== "pages" || index === currentIndex)) return;
    setCoverView(null); setSection(next); setCurrentPage(index); setPhotoMode("frame");
    setSlot(null); setCoverEl(null); setPageEl(null);
  };
  const selectSection =(next: typeof section, index = 0, fromBook = false) => { setCoverView(null); if (bookView && !fromBook) setJump((j) => ({ to: next === "front" ? 0 : next === "back" ? -1 : index + 1, id: j.id + 1 })); setPhotoMode("frame"); setSection(next); setCurrentPage(index); setSlot(null); setTool("design"); setConfirmRemove(false); setCoverEl(null); setPageEl(null); };
  const jumpToCanvas = (section: StudioLocation["section"], index: number) => {
    selectSection(section, index);
    if (phone) { setSheet("closed"); sheetOpener.current = null; }
    // Focus after React has given the canvas the destination's accessible name.
    requestAnimationFrame(backToCanvas);
  };
  // Offer a next step only for the untouched photo area of the first spread.
  const firstSpreadPages = design.pages.slice(0, 2);
  const firstSpreadHasPhoto = firstSpreadPages.some((p) =>
    p.slots.some((s) => !!s.imageId) || p.items?.some((item) => item.kind === "photo" && !!item.imageId),
  ) || spreadItemsOf(design, 0).some((item) => item.kind === "photo" && !!item.imageId);
  const firstSpreadPageIndex = firstSpreadHasPhoto ? -1 : firstSpreadPages.findIndex((p) => p.slots.some((s) => !s.imageId));
  const firstSpreadPhoto = firstSpreadPages[firstSpreadPageIndex];
  const openFirstSpreadPhoto = () => {
    if (!firstSpreadPhoto) return;
    const firstOpenSlot = firstSpreadPhoto.slots.findIndex((s) => !s.imageId);
    if (firstOpenSlot < 0) return;
    selectSection("pages", firstSpreadPageIndex);
    setSlot(firstOpenSlot);
    setTool("photos");
    setPhotoTarget({ pageId: firstSpreadPhoto.id, slot: firstOpenSlot });
  };
  const firstSpreadReady = studioShell && !!onAddPhotos && !bookView && !coverView && !preview && !reorganize
    && section === "pages" && spreadStart === 0 && !photoTarget && canSuggestFirstSpread(design);
  const resetFirstSpreadDrag = () => {
    firstSpreadDragDepth.current = 0;
    setFirstSpreadDragging(false);
  };
  const collectFirstSpread = (files: File[]) => {
    if (!firstSpreadReady || !canSuggestFirstSpread(designRef.current) || !onAddPhotos) return;
    if (files.length < 2 || files.length > 4) {
      setNotice("Choose 2 to 4 photos for a layout, or use Add a photo for one.");
      return;
    }
    if (!files.every(isFirstSpreadImage)) {
      setNotice("Choose JPEG, PNG, WebP, AVIF, BMP or GIF images for the first spread.");
      return;
    }
    const source = designRef.current.pages.slice(0, 2);
    const ids = onAddPhotos(files);
    if (ids.length !== files.length) {
      setNotice("Some photos could not be imported. Imported files are still in Your photographs.");
      return;
    }
    setPhotoFilter("all");
    setNotice("");
    setFirstSpreadBatch({ source, ids });
  };
  const applyFirstSpread = (proposal: FirstSpreadProposal) => {
    const latest = designRef.current;
    if (!firstSpreadBatch || !firstSpreadReady || !sameFirstSpread(latest, firstSpreadBatch.source)
        || !firstSpreadBatch.ids.every((id) => images[id])) {
      setFirstSpreadBatch(null);
      setNotice("This spread or its photos changed. Nothing was replaced.");
      return;
    }
    commit({ ...latest, pages: [...proposal.pages, ...latest.pages.slice(2)] });
    setFirstSpreadBatch(null);
    setSlot(null);
    setNotice("Layout applied to the first spread. You can keep editing or use Undo.");
  };
  const isFileDrag = (event: DragEvent) => Array.from(event.dataTransfer.types).includes("Files");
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
  // Autofill and Re-arrange: a short summary first, then one change (one Undo). Also the smart-crop helpers.
  const arrange = useArrange({ getDesign: () => designRef.current, photos, order, style: autofillStyle, commit, say: setNotice });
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
  // "Go to page" from the checks before ordering (see OrderBookDialog): detail.pageId is "front", "back" or a page id.
  useEffect(() => {
    const go = (event: Event) => {
      const id = (event as CustomEvent<{ pageId?: string }>).detail?.pageId;
      if (id === "front" || id === "back") { selectSection(id); return; }
      const index = designRef.current.pages.findIndex((p) => p.id === id);
      if (index >= 0) selectSection("pages", index);
    };
    window.addEventListener("studio:go-to-page", go);
    return () => window.removeEventListener("studio:go-to-page", go);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  });

  const spine = spineAppearance(design);
  const activeCover = design.coverStock ?? design.binding;
  const isLinen = activeCover === "linen";
  const linenConfig = design.linen ?? defaultLinenConfig();
  const isFoilLinen = isLinen && linenConfig.coverStyle === "foil-imprint";
  const coverOverview = coverView === "spine" ? (
    <section className="mx-auto w-full max-w-sm space-y-3" aria-label="Spine">
      <h2 className="font-display text-2xl">Spine</h2>
      <SpineEditor design={design} onChange={(next) => commit({ ...design, spine: next })} />
    </section>
  ) : (
    <div className="studio-whole-cover mx-auto grid w-full max-w-[40rem] grid-cols-[minmax(0,1fr)_clamp(.75rem,3vw,1.5rem)_minmax(0,1fr)] items-stretch" aria-label="Whole cover preview">
      <button type="button" className="min-w-0 self-start text-xs" onClick={() => selectSection("back")} aria-label="Edit back cover">
        <StudioCoverView palette={design.palette} flow={bookFlow} language={design.language} cover={design.back} images={images} binding={design.binding} coverStock={design.coverStock} linen={design.linen} isBack />
        <span className="studio-jacket-caption">Back cover</span>
      </button>
      <button type="button" aria-label="Edit spine" onClick={() => setCoverView("spine")} className={cn("grid min-h-0 place-items-center overflow-hidden", spine.className)} style={{ ...spine.style, background: "var(--cover-colour)", color: "var(--cover-text)" }}>
        <span className="max-h-full truncate font-display text-xs" style={{ writingMode: "vertical-rl" }}>{spine.label || "Spine"}</span>
      </button>
      <button type="button" className="min-w-0 self-start text-xs" onClick={() => selectSection("front")} aria-label="Edit front cover">
        <StudioCoverView palette={design.palette} flow={bookFlow} language={design.language} cover={design.front} images={images} binding={design.binding} coverStock={design.coverStock} linen={design.linen} />
        <span className="studio-jacket-caption">Front cover</span>
      </button>
    </div>
  );
  const openFirstSpread = () => {
    selectSection("pages", 0);
    backToCanvas();
  };
  const canvas = (readOnly = false) => section !== "pages" ? (
    <div className={cn("studio-fit relative mx-auto w-full max-sm:px-4", zoom || readOnly ? "max-w-[520px]" : "max-w-[430px]", studioShell && !readOnly && "studio-fit-cover")} style={{ "--cover-k": aspect } as React.CSSProperties}>
      {!readOnly && worktable && <WorktableDrop id="current-cover" cover />}
      <StudioCoverDisplay palette={design.palette} flow={bookFlow} language={design.language} cover={cover} images={images} binding={design.binding} coverStock={design.coverStock} linen={design.linen} back={section === "back"} spine={spineAppearance(design)}
        editing={readOnly ? undefined : { onOpenFirstSpread: studioShell && section === "front" && design.pages.length ? openFirstSpread : undefined, selected: coverEl, onSelect: (el) => { if (el !== coverEl) setPhotoMode("frame"); setCoverEl(el); setTool("design"); if (el === "photo" && !cover.imageId) setPhotoTarget({ cover: coverKey }); const item = cover.items?.find(i => `item:${i.id}` === el); if (item?.kind === "photo" && !item.imageId) setPhotoTarget({ cover: coverKey, itemId: item.id }); }, onEmptyClick: point => { setCoverEl("background"); setPhotoTarget({ cover: coverKey, point }); }, onText: (field, value) => updateCover({ [field]: value }), onItemChange: (item) => setCover(updateCoverItem(cover, item.id, photoMode === "crop" ? { crop: item.crop ?? { x: 50, y: 50, zoom: 1 } } : item)), photoMode, onPhotoChange: (value) => updateCover(photoMode === "crop" ? { crop: value.crop } : { photoFrame: value.frame, crop: value.crop }) }} />
    </div>
  ) : (
    <div
      data-testid={!readOnly && firstSpreadReady ? "first-spread-drop" : undefined}
      className={cn("studio-open-book studio-fit mx-auto", zoom || readOnly ? "max-w-[980px]" : "max-w-[740px]", studioShell && !readOnly && "studio-fit-spread")}
      style={{ "--cover-k": aspect, "--book-k": 2 * aspect } as React.CSSProperties}
      {...(!readOnly && firstSpreadReady ? {
        onDragEnter: (event: DragEvent<HTMLDivElement>) => {
          if (!isFileDrag(event)) return;
          event.preventDefault();
          firstSpreadDragDepth.current += 1;
          setFirstSpreadDragging(true);
        },
        onDragOver: (event: DragEvent<HTMLDivElement>) => {
          if (!isFileDrag(event)) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        },
        onDragLeave: () => {
          firstSpreadDragDepth.current = Math.max(0, firstSpreadDragDepth.current - 1);
          if (!firstSpreadDragDepth.current) setFirstSpreadDragging(false);
        },
        onDrop: (event: DragEvent<HTMLDivElement>) => {
          if (!isFileDrag(event)) return;
          event.preventDefault();
          event.stopPropagation();
          resetFirstSpreadDrag();
          collectFirstSpread(Array.from(event.dataTransfer.files));
        },
      } : {})}
    >
      {!readOnly && firstSpreadReady && firstSpreadDragging && (
        <div className="pointer-events-none absolute inset-0 z-40 grid place-items-center rounded-sm border-2 border-dashed border-primary bg-card/85 px-4 text-center font-medium text-foreground">
          Drop 2 to 4 photos to see two layouts
        </div>
      )}
      {[spreadStart, spreadStart + 1].map((index) => {
        const spreadPage = design.pages[index];
        return <div key={spreadPage?.id ?? "blank"} aria-label={spreadPage ? `Page ${index + 1}` : undefined} aria-current={index === currentIndex ? "page" : undefined} className={cn("relative min-w-0", !readOnly && index === currentIndex && "ring-2 ring-primary")}>
          {!readOnly && worktable && spreadPage && <WorktableDrop id={spreadPage.id} />}
          {studioShell && !readOnly && spreadPage && <PlacedPhotoBadges design={design} page={spreadPage} sizes={photoSizes} />}
          {spreadPage ? <StudioPageView palette={design.palette} flow={bookFlow} language={design.language} font={design.front.font} page={spreadPage} images={images} pageNumber={pageNumberFor(design, index)} interactive={!readOnly} spreadHalf={readOnly ? spreadHalf(design, index) : undefined}
            selectedSlot={index === currentIndex ? slot : null}
            itemEditing={readOnly ? undefined : { selected: index === currentIndex && pageEl ? `item:${pageEl}` : null, onSelect: (el) => { setCurrentPage(index); setSpreadEl(null); setSlot(null); setPageEl(el?.startsWith("item:") ? el.slice(5) : null); setTool("design"); }, onText: () => undefined, onItemChange: (item) => setPageClip(updateCoverItem(spreadPage, item.id, item)) }}
            onSlotSelect={(i) => { setSpreadEl(null); setPageEl(null); if (index !== currentIndex || i !== slot) setPhotoMode("frame"); setCurrentPage(index); setSlot(i); setTool("photos"); if (studioShell) return; if (!spreadPage.slots[i]?.imageId) setPhotoTarget({ pageId: spreadPage.id, slot: i }); else if (phone) setSheet(sheetAfterToolTap("closed", false)); else setToolDockRequest((n) => n + 1); }}
            onSlotAction={studioShell ? (i, action) => {
               setCurrentPage(index); setSpreadEl(null); setSlot(i); setPageEl(null); setTool("photos");
               if (action === "remove") { removePageFrame(spreadPage.id, i); backToCanvas(); }
               else if (action === "pick") setPhotoTarget({ pageId: spreadPage.id, slot: i });
               else if (action === "crop") openCrop();
               else {
                 const layout = getLayout(spreadPage.layoutId).slots[i];
                 const frame = spreadPage.slots[i]?.frame ?? (layout && { ...layout, rotation: 0, layer: i });
                 if (frame) commit(updateStudioSlot(design, spreadPage.id, i, { frame: clampPhotoFrame({ ...frame, rotation: frame.rotation + 90 }, aspect) }));
               }
             } : undefined}
            onEmptyClick={point => { setCurrentPage(index); setTool("photos"); setPhotoTarget({ pageId: spreadPage.id, point }); }}
            onTextClick={() => { setCurrentPage(index); setSlot(null); setTool("design"); const el = document.getElementById("studio-caption"); el?.scrollIntoView({ behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" }); (el as HTMLTextAreaElement | null)?.focus(); }}
            photoMode={photoMode}
            onPhotoChange={(i, value) => commit(updateStudioSlot(design, spreadPage.id, i, photoMode === "crop" ? { crop: value.crop } : { frame: value.frame, crop: value.crop }))}
            onCropChange={(i, crop) => { commit({ ...design, pages: design.pages.map((p) => p.id === spreadPage.id ? { ...p, slots: p.slots.map((s, j) => j === i ? { ...s, crop } : s) } : p) }); }}
          /> : <div className="bg-studio-paper" style={{ aspectRatio: String(aspect) }} aria-label="Blank facing page" />}
        </div>;
      })}
      {!readOnly && !!spreadItemsOf(design, spreadStart).length && <SpreadOverlay flow={bookFlow} language={design.language} items={spreadItemsOf(design, spreadStart)} images={images} selectedId={spreadEl} photoMode={photoMode}
        onSelect={(id) => { setSpreadEl(id); if (id) { setSlot(null); setPageEl(null); setTool(spreadItemsOf(design, spreadStart).find((i) => i.id === id)?.kind === "text" ? "design" : "layouts"); } else setPhotoMode("frame"); }}
        onItemChange={(item) => { const left = design.pages[spreadStart]; if (left) commit(updateSpreadItem(design, left.id, item.id, item)); }} />}
    </div>
  );

  const chooseTool = (id: EditorTool) => {
    if (id === "layouts" && section !== "pages" && design.pages.length) selectSection("pages");
    setTool(id);
    if (section !== "pages") { if (id === "text") setCoverEl(null); else if (id === "background") setCoverEl("background"); else if (id === "clipart") setCoverEl(null); }
    if (id === "text") panelRef.current?.scrollTo({ top: 0 });
    const anchor = id === "background" ? "studio-bg" : id === "clipart" ? "studio-clipart" : null;
    if (anchor) setTimeout(() => {
      const existingArt = id === "clipart" ? document.getElementById("studio-placed-art") : null;
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset["motion"] === "reduce";
      (existingArt ?? document.getElementById(anchor))?.scrollIntoView?.({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    }, 60);
  };
  const chooseRailTool = (id: RailTool) => {
    if (id === "themes") { onDesigns(); return; }
    if (id === "cover") { selectSection(section === "back" ? "back" : "front"); return; }
    chooseTool(id);
  };
  const litTool = activeRailTool(tool, section, coverEl);
  const savedRail = usePrefs().railOrder;
  const groups = railGroups(simple, savedRail);
  const railFull = [...groups.main, ...groups.more];
  const rail = useRailReorder({ order: railFull, groupOf: (id) => (groups.more.includes(id as RailTool) ? groups.more : groups.main), labels: TOOL_LABELS, onOrder: (next) => setPrefs({ railOrder: toStored(next, DEFAULT_RAIL_ORDER) }) });
  const moreVisible = moreOpen || (litTool !== null && groups.more.includes(litTool));
  const toggleSimple = () => { const next = !simple; setSimple(next); writeSimpleMode(next); };
  const railIcons: Record<RailTool, React.ReactNode> = { photos: <Image />, text: <Type />, layouts: <LayoutGrid />, cover: <BookOpen />, clipart: <Smile />, border: <Square />, background: <Palette />, themes: <Shapes />, product: <Package /> };
  const railBtn = "studio-rail-btn min-h-12 py-1.5! text-xs! normal-case! tracking-normal!";
  const railButton = (id: RailTool) => <button key={id} type="button" className={railBtn} title={TOOL_LABELS[id]} {...rail.bind(id)} aria-pressed={id === "themes" ? undefined : litTool === id} onClick={(e) => { if (phone && id !== "themes") { sheetOpener.current = e.currentTarget; setSheet((s) => sheetAfterToolTap(s, litTool === id)); } chooseRailTool(id); }}>{railIcons[id]}<span>{TOOL_LABELS[id]}</span><RailGrip /></button>;
  const addSharedClipart = (file: File) => {
    const [imageId] = onAddPhotos?.([file]) ?? [];
    if (!imageId) { setNotice("Could not add this artwork."); return; }
    const current = designRef.current;
    if (section === "pages") {
      if (!page || !current.pages.some((item) => item.id === page.id)) return;
      recordChange(history.current, current);
      onChange(addStudioPhotoAt(current, page.id, imageId, { x: 50, y: 50 }));
      setNotice("Artwork added to the page.");
      return;
    }
    const item = newCoverItem("photo", { imageId, x: 38, y: 38, w: 24, h: 24 });
    recordChange(history.current, current);
    onChange({ ...current, [coverKey]: addStudioCoverItem(current[coverKey], item, current.palette) });
    setCoverEl(`item:${item.id}`);
    setTool("design");
    setNotice("Artwork added to the cover.");
  };

  const [pendingDrop, setPendingDrop] = useState<{ id: string; target: string; point: WorktablePoint } | null>(null);
  useEffect(() => {
    if (!pendingDrop || !photos.some((photo) => photo.id === pendingDrop.id)) return;
    setPendingDrop(null);
    placeWorktablePhoto(pendingDrop.id, pendingDrop.target, pendingDrop.point);
  }, [pendingDrop, photos]);
  const placeSample = (sample: { key: string; label: string }, target: string, point: WorktablePoint) => {
    const existing = photos.find((photo) => photo.name === `Sample - ${sample.label}.jpg`);
    if (existing) placeWorktablePhoto(existing.id, target, point);
    else void addSamplePhoto(sample.key, sample.label, (id) => setPendingDrop({ id, target, point }));
  };

  const addSamplePhoto = async (key: string, label: string, added?: (id: string) => void) => {
    if (!onAddPhotos || sampling) return;
    setSampling(true);
    try {
      const [file] = await loadSamplePhotos(fetch, [photoUrl(key)]);
      if (file) {
        const sample = new File([file], `Sample - ${label}.jpg`, { type: file.type });
        const [id] = onAddPhotos([sample]);
        if (id) {
          added?.(id);
          setPhotoFilter("all");
          setNotice(`Added ${label} to Your photographs.`);
          return;
        }
      }
      setNotice("The sample photo could not be added. Please try again.");
    } finally {
      setSampling(false);
    }
  };

  /** "Try with sample photos": adds the shipped pictures to the book and puts the first on the cover. */
  const trySamplePhotos = async () => {
    if (!onAddPhotos || sampling) return;
    setSampling(true);
    try {
      const ids = onAddPhotos(await loadSamplePhotos());
      const d = designRef.current;
      if (ids[0]) {
        recordChange(history.current, d);
        onChange({ ...d, front: setStudioCoverPhoto(d.front, ids[0]) });
        setNotice(`Added ${ids.length} sample photos. Swap them for your own any time.`);
      } else setNotice("The sample photos could not be loaded. Check your connection and try again.");
    } finally { setSampling(false); }
  };

  const pageIds = design.pages.map(({ id }) => id);
  const pageReorder = useRailReorder({
    order: pageIds,
    groupOf: () => pageIds,
    labels: Object.fromEntries(pageIds.map((id, index) => [id, `Page ${index + 1}`])),
    itemName: "page",
    onOrder: (ids) => {
      const byId = new Map(design.pages.map((page) => [page.id, page]));
      const pages = ids.flatMap((id) => byId.get(id) ?? []);
      if (pages.length === design.pages.length && pages.some((page, index) => page !== design.pages[index])) {
        commit({ ...design, pages });
      }
    },
  });

  const thumbnail = (kind: "front" | "pages" | "back", index = 0, compact = false) => {
    const active = section === kind && (kind !== "pages" || currentIndex === index);
    const thumbPage = design.pages[index];
    const label = kind === "front" ? "Front cover" : kind === "back" ? "Back cover" : `Page ${index + 1}`;
    const reorder = !studioShell && compact && kind === "pages" && thumbPage && pageIds.length > 1 ? pageReorder.bind(thumbPage.id) : undefined;
    return <Button key={thumbPage && kind === "pages" ? thumbPage.id : kind} {...reorder} variant="ghost" aria-label={`Select ${label.toLowerCase()}`} aria-pressed={active} onKeyDown={(event) => {
      thumbnailGesture.current = null;
      reorder?.onKeyDown(event);
    }} onClick={() => {
      const gesture = thumbnailGesture.current;
      if (!studioShell && compact && gesture && (gesture.moved || Math.abs((thumbnailStrip.current?.scrollLeft ?? 0) - gesture.scroll) > 8)) return;
      selectSection(kind, index);
    }}
      className={cn("studio-thumbnail h-auto shrink-0 flex-col gap-2 rounded-md p-2", compact ? "w-[80px]" : "w-full", active && "bg-secondary shadow-soft ring-2 ring-primary")}>
      <div className={cn("pointer-events-none w-full", !compact && "max-w-[100px]")}>
        {kind === "pages" && thumbPage ? <StudioPageView palette={design.palette} flow={bookFlow} language={design.language} font={design.front.font} page={thumbPage} images={images} spreadHalf={spreadHalf(design, index)} /> : <StudioCoverView palette={design.palette} flow={bookFlow} language={design.language} cover={kind === "back" ? design.back : design.front} images={images} binding={design.binding} coverStock={design.coverStock} linen={design.linen} isBack={kind === "back"} small />}
      </div>
      <span className="text-xs font-normal">{label}</span>
      {reorder && <RailGrip />}
    </Button>;
  };

  // The rail: the page before, the open one (larger, numbered) and the page after. Covers stay on the top tabs.
  const railPage = (index: number) => {
    const item = design.pages[index];
    if (!item) return <span key={`none-${index}`} className="studio-rail-page" aria-hidden="true" />;
    return <div key={item.id} className="studio-rail-page" data-current={index === currentIndex || undefined}>
      <button type="button"
      aria-label={`Select page ${index + 1}`} aria-pressed={section === "pages" && index === currentIndex} onClick={() => selectSection("pages", index)}>
      <span className="studio-rail-page-art" aria-hidden="true"><StudioPageView palette={design.palette} flow={bookFlow} language={design.language} font={design.front.font} page={item} images={images} spreadHalf={spreadHalf(design, index)} /></span>
      </button>
      {index === currentIndex
        ? <PageNumberJump current={index + 1} count={design.pages.length} onGo={number => jumpToCanvas("pages", number - 1)} />
        : <span className="studio-rail-page-label">Page {index + 1}</span>}
    </div>;
  };
  const railArrow = (step: -1 | 1) => <Button variant="ghost" size="icon" aria-label={step < 0 ? "Previous page" : "Next page"} title={step < 0 ? "Previous page" : "Next page"}
    disabled={section === "pages" && !design.pages[currentIndex + step]} onClick={() => selectSection("pages", section === "pages" ? currentIndex + step : currentIndex)}>{step < 0 ? <ChevronLeft /> : <ChevronRight />}</Button>;

  const previousSpread = <Button variant="ghost" size="icon" aria-label="Previous spread" title="Previous spread" disabled={section === "front"} onClick={() => navigate(-1)}><ChevronLeft /></Button>;
  const nextSpread = <Button variant="ghost" size="icon" aria-label="Next spread" title="Next spread" disabled={section === "back"} onClick={() => navigate(1)}><ChevronRight /></Button>;
  const reorganizeButton = <Button variant="outline" size="sm" title="Reorganize" disabled={!design.pages.length} onClick={() => setReorganize(true)}><LayoutGrid /><span>Reorganize</span></Button>;

  const readingStatus = (
    <div id="studio-reading-status" className={cn("studio-reading-status", studioShell && "studio-reading-footer shrink-0")}>
    <div className="studio-progress" data-testid="editor-progress">
      <div role="progressbar" aria-label="Book progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent} aria-valuetext={progress.label} className="studio-progress-track"><div className="studio-progress-fill" style={{ width: `${progress.percent}%` }} /></div>
      <p className="studio-progress-label" title={progress.label}>{studioShell && <span aria-hidden="true">{progress.percent}%</span>}<span className={studioShell ? "sr-only" : undefined}>{progress.label}</span></p>
    </div>
    </div>
  );

  const ghostPinned = (headerPinned || status.bar === "Not saved") && !focusCanvas;
  return <PageShape sizeId={design.sizeId}><WorktableDrag enabled={worktable} place={placeWorktableArt} placePhoto={placeWorktablePhoto} placeSample={placeSample}><section className={cn("studio bg-background", studioShell ? "flex min-h-full flex-col md:h-full" : "border-t border-border")}>{confirmDialog}
    <p aria-live="polite" aria-atomic="true" className="sr-only">{announce}</p>
    {idle && <Suspense fallback={null}><CoachMarks classic={!studioShell} hidden={pageStripOpen || preview || reorganize} /></Suspense>}
    {reorganize && <Suspense fallback={<PanelSkeleton label="Opening your pages" overlay />}><ReorganizePages design={design} images={images} activePageId={section === "pages" ? page?.id : undefined} onChange={(pages) => commit({ ...design, pages })} onOpenPage={(i) => { setReorganize(false); selectSection("pages", i); }} onClose={() => setReorganize(false)} /></Suspense>}
    {idle && <Suspense fallback={null}><BookPhotoPicker open={photoTarget !== null} photos={photos} onClose={() => setPhotoTarget(null)} onChoose={insertPickedPhoto} onUpload={onAddPhotos} onRemoveFrame={photoTarget?.pageId && photoTarget.slot !== undefined ? () => removePageFrame(photoTarget.pageId!, photoTarget.slot!) : undefined} /></Suspense>}
    {studioShell ? <>
      <a href="#studio-canvas" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-sm focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background">Skip to the book</a>
      <header className="studio-ghost" data-pinned={ghostPinned || undefined}>
        <div className="studio-ghost-whisper" aria-hidden="true"><span className="font-display">{design.front.title || "Untitled book"}</span><span className="studio-ghost-status" data-status={status.bar} /></div>
        <button type="button" className="studio-ghost-grab" aria-label={ghostPinned ? "Let the toolbar tuck away" : "Keep the toolbar open"} aria-pressed={ghostPinned} disabled={focusCanvas} onClick={() => setHeaderPinned((pinned) => !pinned)}><span aria-hidden="true" /></button>
        <div className="studio-editor-header studio-ghost-bar" data-compact={headerIsCompact || undefined}>
        <a href="/shop" data-header-secondary onClick={(e) => { if (onLeave) { e.preventDefault(); onLeave(); } }} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-sm pr-1 text-sm text-foreground hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft className="size-4" /><span>Back to shop</span></a>
        <img src="/brand/goodness-bindery-mark.svg" alt="" width={32} height={32} className="studio-editor-mark" data-header-secondary />
        <div className="studio-editor-identity">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2">
            <h1 className="min-w-0 max-w-full truncate font-display text-[1.65rem] leading-none">{design.front.title || "Untitled book"}</h1>
            <span className="shrink-0 rounded-sm border border-border px-1.5 py-0.5 text-xs text-muted-foreground">Draft</span>
          </div>
          <p role="status" className="truncate text-xs leading-5 text-muted-foreground">{status.bar}</p>
        </div>
        <div className="studio-editor-actions">

          <div className="studio-action-group" role="group" aria-label="History"><Button variant="ghost" size="icon" aria-label="Undo" title="Undo" disabled={!history.current.past.length} onClick={undo}><Undo2 /></Button>
          <Button variant="ghost" size="icon" aria-label="Redo" title="Redo" disabled={!history.current.future.length} onClick={redo}><Redo2 /></Button></div>
          <div className="studio-action-group" data-header-secondary>{draftsSlot}<DisplayMenu /></div>
          <div className="studio-commit-group ml-auto flex items-center gap-1 sm:gap-2">
            <Button variant="secondary" className="studio-quiet-action max-sm:w-11 max-sm:px-0" disabled={saving} onClick={async () => { setSaving(true); try { await onSave(); } finally { setSaving(false); } }}><Save /><span className="max-sm:sr-only">{saving ? "Saving…" : "Save"}</span></Button>
            <Button variant="secondary" className="studio-quiet-action max-sm:w-11 max-sm:px-0" onClick={(event) => { if (needsNetwork("The preview")) return; openPreview(event.currentTarget); }}><Eye /><span className="max-sm:sr-only">Preview</span></Button>
            {onOrder && <Button variant="cta" data-header-secondary className="studio-cart-btn min-h-11" onClick={() => { if (needsNetwork("Ordering")) return; onOrder(); }}><ShoppingBag /><span>Add to cart</span></Button>}
          </div>
        </div>
        </div>
      </header>
      {status.notice && <p role={status.bar === "Not saved" ? "alert" : "status"} className={cn("shrink-0 border-b border-border px-4 py-2 text-sm", status.bar === "Not saved" ? "bg-destructive/10 text-destructive" : "bg-secondary/50 text-muted-foreground")}>{status.notice}</p>}
    </> : <>
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border px-4 py-3 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button variant="ghost" size="icon" aria-label="Back to photos" title="Back to photos" onClick={onBack}><ArrowLeft /></Button>
        <div className="min-w-0"><h1 className="max-w-[190px] truncate text-2xl md:max-w-[340px]">{design.front.title || "Untitled book"}</h1><p className="text-xs text-muted-foreground">Design studio · {design.pages.length} interior pages</p></div>
      </div>
      <div className="ml-auto flex flex-wrap items-center gap-1 max-sm:w-full sm:gap-2">
        <Button variant="ghost" size="icon-sm" aria-label="Undo" title="Undo" disabled={!history.current.past.length} onClick={undo}><Undo2 /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Redo" title="Redo" disabled={!history.current.future.length} onClick={redo}><Redo2 /></Button>
        <Button variant="ghost" size="sm" onClick={onDesigns}><LayoutGrid /><span className="hidden sm:inline">Designs</span></Button>
        {draftsSlot}
        <div className="flex gap-2 max-sm:w-full">
        <Button variant="outline" size="sm" className="max-sm:h-11 max-sm:flex-1" disabled={saving} onClick={async () => { setSaving(true); try { await onSave(); } finally { setSaving(false); } }}><Save /><span>{saving ? "Saving…" : "Save draft"}</span></Button>
        <Button size="sm" variant="outline" className="max-sm:h-11 max-sm:flex-1" onClick={(event) => { if (needsNetwork("The preview")) return; openPreview(event.currentTarget); }}><Eye /><span className="hidden sm:inline">Preview book</span><span className="sm:hidden">Preview</span></Button>
        {onOrder && <Button variant="cta" size="sm" className="studio-cart-btn max-sm:h-11 max-sm:flex-1" onClick={() => { if (needsNetwork("Ordering")) return; onOrder(); }}><ShoppingBag /><span>Add to cart</span></Button>}
        </div>
      </div>
    </header>
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-2 text-xs text-muted-foreground">
      <span className="flex items-center gap-2"><BookOpen className="size-3.5" />{trimById(design.sizeId).name} {trimDimensions(trimById(design.sizeId))} · {BOOK_KIND_NAME[bookLimits(design).kind]} · {isLinen ? `Linen hardcover · ${getLinenColour(linenConfig.colour).name} · ${linenConfig.coverStyle === "foil-imprint" ? `Foil imprint (${linenConfig.foilColour === "silver" ? "Silver Foil" : "Gold Foil"})` : "Photo window"}` : `${design.binding === "hardcover" ? "Hardcover" : "Softcover"} · ${design.finish === "matte" ? "Matte" : "Gloss"}`}</span>
      <span role="status">{saveStatus || "Saved on this device"}</span>
    </div></>}
    {!studioShell && readingStatus}
    <div data-preview-scene={previewScene} data-presentation={slimPreview ? presentation : undefined} data-worktable={worktable || undefined} data-cafe-seat={activeCafeSeat ?? undefined} data-cafe-mode={activeCafeSeat ? cafeMode : undefined} data-cafe-model-ready={activeCafeSeat && cafeMode === "3d" && cafeReady ? "" : undefined} data-tab-palette={studioShell ? tabPalette.id : undefined} style={studioShell ? {
      "--editor-tab-accent": tabPalette.accent,
      "--editor-tab-tint": tabPalette.tint,
      "--editor-tab-ink": tabPalette.ink,
      "--editor-tab-on-accent": TAB_PALETTE_ON_ACCENT,
    } as React.CSSProperties : undefined} className={cn("studio-workspace", studioShell && "studio-ribbon-workspace flex-1 md:min-h-0!")}>
      {activeCafeSeat && (cafeMode === "3d" ? <CafeBackdrop seat={activeCafeSeat} onReady={setCafeReady} /> : <CafePhotoBackdrop seat={activeCafeSeat} />)}
      {(() => { const toolsNav = studioShell ? <nav ref={rail.navRef} className="studio-rail studio-ribbon" data-compact-tools={!phone && toolLabelsCompact || undefined} aria-label="Editor tools">
        {rail.liveRegion}
        {groups.main.map(railButton)}
        {groups.more.length > 0 && <>
          <button type="button" className={railBtn} title="More tools" aria-expanded={moreVisible} aria-controls="studio-more-tools" onClick={() => setMoreOpen(!moreVisible)}>{moreVisible ? <ChevronUp /> : <ChevronDown />}<span>More</span></button>
          {moreVisible && <div id="studio-more-tools" role="group" aria-label="More tools" className="contents">{groups.more.map(railButton)}</div>}
        </>}
        <button type="button" className={cn(railBtn, "studio-ribbon-mode mt-auto rounded-none border-t border-border pt-3 max-lg:mt-0 max-lg:border-l max-lg:border-t-0")} onClick={toggleSimple} title={simple ? "Show all tools" : "Show fewer tools"}>{!phone && toolLabelsCompact && <Shapes aria-hidden="true" />}<span>{simple ? "Show all tools" : "Show fewer tools"}</span></button>
        {!phone && toolLabelsCompact && <button type="button" className={railBtn} aria-label="Expand tool labels" title="Expand tool labels" onClick={() => setToolLabelsCompact(false)}><ChevronDown aria-hidden="true" /></button>}
      </nav> : <nav className="studio-rail" aria-label="Editor tools">
        {([
          { id: "product", label: "Product", icon: <BookOpen /> },
          { id: "photos", label: "Photos", icon: <Image /> },
          { id: "text", label: "Text", icon: <Type /> },
          { id: "background", label: "Background", icon: <Image /> },
          { id: "border", label: "Borders", icon: <Square /> },
          { id: "clipart", label: "Clipart", icon: <Smile /> },
          { id: "layouts", label: "Layouts", icon: <LayoutGrid /> },
        ] as const).map((t) => <button key={t.id} type="button" className="studio-rail-btn" aria-pressed={tool === t.id || (t.id === "text" && tool === "design")} onClick={() => chooseTool(t.id)}>{t.icon}<span>{t.label}</span></button>)}
        <button type="button" className="studio-rail-btn" onClick={onDesigns}><Shapes /><span>Themes</span></button>
      </nav>;
      const properties = <aside ref={panelRef} tabIndex={-1} onScroll={(event) => { if (studioShell && !phone && event.currentTarget.scrollTop > 28) setToolLabelsCompact(true); }} aria-label="Tool panel" data-panel={tool} data-sheet={phone ? sheet : undefined} inert={phone && sheet === "closed"} className={cn("studio-properties min-w-0 border-r border-border bg-card p-5", studioShell && "md:max-h-none! md:min-h-0")}>
        {phone && <div className="studio-sheet-bar">
          <button type="button" tabIndex={-1} aria-hidden="true" className="studio-sheet-grip" onClick={() => setSheet(toggleSheetSize)}><span aria-hidden="true" /></button>
          <button type="button" className="studio-sheet-btn" aria-label={sheet === "full" ? "Make the panel shorter" : "Make the panel taller"} onClick={() => setSheet(toggleSheetSize)}>{sheet === "full" ? <ChevronDown /> : <ChevronUp />}</button>
          <button type="button" className="studio-sheet-btn" aria-label="Close panel" onClick={closeSheet}><X /></button>
        </div>}
        <div className="studio-properties-inner">
          {tool === "clipart" && artOnBook.length > 0 && <section id="studio-placed-art" data-only="clipart" aria-label="Artwork already on the book" className="mb-3 rounded-lg border border-border p-2">
            <h3 className="px-1 text-sm font-semibold">On this book</h3>
            <p className="px-1 text-xs">Edit the artwork already on these pages.</p>
            {artOnBook.map(({ key, decoration, name, position, select }) => <Button key={key} type="button" variant="ghost" className="mt-1 min-h-11 h-auto w-full justify-start whitespace-normal text-left" onClick={select}>
              {isNamibiaClipart(decoration) ? <NamibiaClipart id={decoration} className="size-7 shrink-0" /> : <Smile aria-hidden="true" />}Edit {name}{artOnBook.some(other => other.key !== key && other.name === name) && ` · #${position}`}
            </Button>)}
          </section>}
          {tool === "border" ? <div className="space-y-5" aria-label="Photo borders">
            <h2 className="text-2xl">Photo borders</h2>
            {section !== "pages" || !page ? <div className="space-y-3"><p className="text-sm text-muted-foreground">Borders go on the photos inside your book. Open a page to add one.</p>{design.pages.length > 0 && <Button variant="outline" className="w-full" onClick={() => selectSection("pages")}>Go to pages</Button>}</div> : <>
              <p className="text-xs text-muted-foreground">Page {currentIndex + 1}: every photo on this page</p>
              <PhotoBorderChoices value={page.photoBorder} onPick={(id) => commit({ ...design, pages: design.pages.map((p) => p.id === page.id ? { ...p, photoBorder: id === "none" ? undefined : id } : p) })} />
              <Button variant="outline" className="w-full" onClick={() => commit({ ...design, pages: design.pages.map((p) => ({ ...p, photoBorder: page.photoBorder })) })}>Use this border on every page</Button>
            </>}
          </div> : tool === "product" ? <div className="space-y-5" aria-label="Product">
            <div><h2 className="text-2xl">Book settings</h2><p className="mt-1 text-sm text-muted-foreground">Set the title, cover and page shape.</p></div>
            <Field label="Project title"><input className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={design.front.title} placeholder="Add title" onChange={(e) => commit(syncLinenFromFront({ ...design, front: { ...design.front, title: e.target.value } }))} /></Field>
            <div><Label className="text-xs text-muted-foreground">Cover</Label><div className="mt-2 grid grid-cols-3 gap-2">{(["hardcover", "softcover", "linen"] as const).map((b) => <button key={b} type="button" aria-pressed={activeCover === b} onClick={() => {
              if (b === "linen") {
                commit(syncLinenCover({ ...design, binding: "hardcover" }, design.linen ?? defaultLinenConfig()));
              } else {
                commit({ ...design, binding: b, coverStock: b, finish: design.finish ?? "matte" });
              }
            }} className={cn("min-h-11 rounded-md border p-3 text-left text-xs capitalize", activeCover === b ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}><BookOpen className="mb-1 size-4" />{b === "linen" ? "Linen hardcover" : b}</button>)}</div></div>
            {isLinen && (
              <div className="space-y-4 rounded-md border border-border p-3" aria-label="Linen hardcover options">
                <div>
                  <Label className="text-xs text-muted-foreground">Linen colour ({getLinenColour(linenConfig.colour).name})</Label>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Linen colour">
                    {LINEN_COLOUR_SPECS.map((c) => {
                      const selected = linenConfig.colour === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-label={c.name}
                          aria-pressed={selected}
                          title={c.name}
                          onClick={() => commit(syncLinenCover(design, { colour: c.id }))}
                          className={cn(
                            "inline-flex min-h-11 min-w-11 items-center justify-center rounded-[4px] border p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            selected ? "border-2 border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/40",
                          )}
                        >
                          <span aria-hidden="true" className="block size-7 rounded-[2px] border border-black/15" style={{ backgroundColor: c.swatchHex }} />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Cover style</Label>
                  <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Linen cover style">
                    {LINEN_COVER_STYLES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        aria-pressed={linenConfig.coverStyle === st.id}
                        onClick={() => commit(syncLinenCover(design, { coverStyle: st.id }))}
                        className={cn(
                          "min-h-11 rounded-md border p-3 text-left text-xs",
                          linenConfig.coverStyle === st.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40",
                        )}
                      >
                        {st.name}
                      </button>
                    ))}
                  </div>
                </div>
                {linenConfig.coverStyle === "foil-imprint" && (
                  <div className="space-y-3 border-t border-border pt-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Foil colour</Label>
                      <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Foil colour">
                        {FOIL_COLOURS.map((fc) => (
                          <button
                            key={fc.id}
                            type="button"
                            aria-pressed={linenConfig.foilColour === fc.id}
                            onClick={() => commit(syncLinenCover(design, { foilColour: fc.id }))}
                            className={cn(
                              "min-h-11 rounded-md border p-2.5 text-left text-xs",
                              linenConfig.foilColour === fc.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40",
                            )}
                          >
                            {fc.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    <Field label="Name">
                      <input
                        aria-label="Foil name"
                        className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                        value={linenConfig.foilName}
                        placeholder="Clara & Lukas"
                        onChange={(e) => commit(syncLinenCover(design, { foilName: e.target.value }))}
                      />
                    </Field>
                    <Field label="Date">
                      <input
                        aria-label="Foil date"
                        className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                        value={linenConfig.foilDate}
                        placeholder="14 October 2026"
                        onChange={(e) => commit(syncLinenCover(design, { foilDate: e.target.value }))}
                      />
                    </Field>
                  </div>
                )}
              </div>
            )}
            <div><Label className="text-xs text-muted-foreground">Page shape</Label><TrimPicker className="mt-2" trims={trimsForKind(bookLimits(design).kind)} value={trimById(design.sizeId).id} onChange={(id) => commit({ ...design, sizeId: id })} /><p className="mt-2 text-xs text-muted-foreground">{BOOK_KIND_NAME[bookLimits(design).kind]}: {describeCounts(bookLimits(design).counts)} pages. This book has {design.pages.length}.</p></div>
            <CollapsibleSection id="book-format-options" title={isLinen ? "Page numbering" : "Page numbering and finish"}>
              <div className="space-y-4">
            <div><Label className="text-xs text-muted-foreground">Page numbers</Label><div className="mt-2 grid grid-cols-2 gap-2">{([["Off", undefined], ["On", { position: "outside", style: "plain", skipFirst: true, skipFullBleed: true } as const]] as const).map(([name, value]) => <button key={name} type="button" aria-pressed={!!design.pageNumbers === !!value} onClick={() => commit({ ...design, pageNumbers: value })} className={cn("min-h-11 rounded-md border p-3 text-left text-xs", !!design.pageNumbers === !!value ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}>{name}</button>)}</div></div>
            {!isLinen && <div><Label className="text-xs text-muted-foreground">Finish</Label><div className="mt-2 grid grid-cols-2 gap-2">{(["gloss", "matte"] as const).map((f) => <button key={f} type="button" aria-pressed={(design.finish ?? "gloss") === f} onClick={() => commit({ ...design, finish: f })} className={cn("min-h-11 rounded-md border p-3 text-left text-xs capitalize", (design.finish ?? "gloss") === f ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}>{f}</button>)}</div></div>}
              </div>
            </CollapsibleSection>
            <dl className="divide-y divide-border rounded-md border border-border text-xs">
              <div className="flex justify-between p-3"><dt className="text-muted-foreground">Pages</dt><dd>{design.pages.length} interior</dd></div>
              <div className="flex justify-between p-3"><dt className="text-muted-foreground">Photos</dt><dd>{photos.length} uploaded</dd></div>

            </dl>
            <Button variant="outline" className="w-full" onClick={onDesigns}><Shapes />Change theme</Button>
            {onOrder && <Button variant="cta" className="w-full" onClick={() => { if (needsNetwork("Ordering")) return; onOrder(); }}><ShoppingBag />Add to cart</Button>}
          </div> : tool === "layouts" && section === "pages" && page ? <div className="space-y-5">
            <Suspense fallback={<PanelSkeleton label="Opening layouts" />}><LayoutLibrary selectedId={page.layoutId} pageNumber={currentIndex + 1} onApply={applyLayout} sizeId={design.sizeId} /></Suspense>
            <CollapsibleSection id="spread-tools" title="Spread tools" className="space-y-3">
              <SpreadPanel design={design} pageIndex={currentIndex} photos={photos} order={order} selectedId={spreadEl} onSelect={setSpreadEl} onCrop={openCrop} onChange={commit} />
            </CollapsibleSection>
          </div> : tool === "photos" ? <div className="space-y-4">
            <h2 className="text-2xl">Your photographs</h2>
            {onAddPhotos && <Label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm bg-foreground px-3 text-sm font-medium text-background hover:bg-foreground/85 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"><Plus className="size-4" />Upload photos<input type="file" accept="image/*" multiple className="sr-only" aria-label="Upload photos to book" onChange={(event) => { const files = Array.from(event.target.files ?? []).filter(f => f.type.startsWith("image/")); const [id] = onAddPhotos(files); if (id) setPhotoFilter("all"); if (id && section === "pages" && page && slot !== null) commit(placeStudioPhoto(design, id, page.id, slot)); event.target.value = ""; }} /></Label>}
            {onAddPhotos && <Button size="sm" variant="outline" className="min-h-11 w-full" onClick={() => setPhoneUploadOpen(true)}>From your phone</Button>}
            {onAddPhotos && phoneUploadOpen && <Suspense fallback={null}><PhoneUploadDialog open={phoneUploadOpen} onOpenChange={setPhoneUploadOpen} onAddPhotos={onAddPhotos} /></Suspense>}
            {onAddPhotos && <SharedAssetPicker kind="image" onAdd={(file) => { if (onAddPhotos([file]).length) { setPhotoFilter("all"); setNotice("Image added to Your photographs."); } }} />}
            {order.length === 0 && (
              <p className="text-sm text-muted-foreground">Upload photos from this device or send them from your phone.</p>
            )}
            {order.length > 0 && <>
              <Hint id="photos-place">Select a photo to place it in your book.</Hint>
            <div className="flex items-center gap-2">
              <div className="flex flex-1 rounded-md border border-border p-0.5 text-xs" role="group" aria-label="Show photos">
                {(["all", "unused", "used"] as const).map((f) => <button key={f} type="button" aria-pressed={photoFilter === f} onClick={() => setPhotoFilter(f)} className={cn("flex-1 min-h-11 min-w-11 rounded px-2 py-1 capitalize", photoFilter === f ? "bg-secondary font-medium" : "text-muted-foreground")}>{f}</button>)}
              </div>
              <Button size="sm" variant="outline" className="min-h-11" disabled={!order.length} title="Place every unused photo, adding pages if needed" onClick={() => void arrange.ask("fill")}>Autofill</Button>
            </div>
            <p className="text-sm font-medium">{photoAction}</p>
            {filteredPhotoIds.length === 0 && photoFilter !== "all" && <p role="status" className="text-sm text-muted-foreground">
              {photoFilter === "unused" ? "All your photos are in the book." : "You haven’t placed any photos yet."}
            </p>}
            <div className="grid grid-cols-3 gap-2">
              {filteredPhotoIds.map((id) => {
                const index = order.indexOf(id);
                const photo = photos.find((p) => p.id === id);
                if (!photo) return null;
                const active = selectedPhotoId === id;
                return <div key={id} className="min-w-0">
                  <DragSource data={{ photo: { id, url: photo.url, name: photo.name } }}><Button variant="ghost" className={cn("relative h-auto w-full overflow-hidden rounded p-0", active && "ring-2 ring-primary")} aria-label={`${photoAction}: ${photo.name}`} title={`${photoAction}: ${photo.name}`}
                    disabled={section === "pages" && !page} onClick={() => placePanelPhoto(id)}><img draggable={false} src={photo.url} alt="" width={160} height={160} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />{active && <Check className="absolute right-1 top-1 rounded-full bg-primary text-primary-foreground" />}{photoQuality[id] && <PhotoQualityBadge quality={photoQuality[id]!} compact className="pointer-events-none absolute bottom-1 left-1" />}</Button></DragSource>
                  <PhotoUsageLink name={photo.name} locations={photoLocations.get(id) ?? []} onGo={location => {
                    const index = location.section === "pages" ? design.pages.findIndex(p => p.id === location.pageId) : 0;
                    if (index < 0) return;
                    jumpToCanvas(location.section, index);
                  }} />
                  <div className="mt-1 flex justify-center">
                    <Button size="icon-sm" variant="ghost" className="pointer-coarse:min-h-11 pointer-coarse:min-w-11" aria-label={`Move ${photo.name} up`} title="Earlier in photo strip" disabled={index === 0} onClick={() => { onOrderChange(moveItem(order, index, index - 1)); }}><ChevronLeft /></Button>
                    <Button size="icon-sm" variant="ghost" className="pointer-coarse:min-h-11 pointer-coarse:min-w-11" aria-label={`Move ${photo.name} down`} title="Later in photo strip" disabled={index === order.length - 1} onClick={() => { onOrderChange(moveItem(order, index, index + 1)); }}><ChevronRight /></Button>
                  </div>
                </div>;
              })}
            </div>
            </>}
            {arrange.phase && <ArrangeSummary phase={arrange.phase} onArrange={() => void arrange.run()} onCancel={arrange.cancel} />}
            {section === "pages" && page && slot !== null && selectedCrop && <>
              {page.slots[slot]?.imageId && <PhotoAdjustments onStart={openCrop} />}
               {page.slots[slot]?.imageId && <Button variant="outline" className="w-full" disabled={arrange.fitting} onClick={() => void arrange.fitBest(page.id, slot).then((o) => setNotice(o === "done" ? "Moved the photo so the best part shows. Undo puts it back." : "This photo already fits the frame well."))}>{arrange.fitting ? "Looking..." : "Fit the best part"}</Button>}
              {selectedFrame && <PhotoFrameControls frame={selectedFrame} onChange={frame => commit(updateStudioSlot(design, page.id, slot, { frame }))} onReset={() => commit(updateStudioSlot(design, page.id, slot, { frame: page.slots[slot]?.free ? { ...selectedFrame, rotation: 0 } : undefined }))} />}
              {page.slots[slot]?.imageId && <Button variant="outline" onClick={() => setPhotoTarget({ pageId: page.id, slot })}><Image />Replace photo</Button>}
              <Button variant="ghost" size="sm" className="text-destructive" disabled={!page.slots[slot]?.imageId} onClick={() => updatePage({ slots: page.slots.map((s, i) => i === slot ? { ...s, imageId: null } : s) })}><Trash2 />Clear photo, keep frame</Button>
              {page.slots[slot]?.imageId && <div role="group" aria-label="Photo layer order" className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => { const next = shiftStudioSlotLayer(design, page.id, slot, 1); if (next !== design) commit(next); }}>Bring forward</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => { const next = shiftStudioSlotLayer(design, page.id, slot, -1); if (next !== design) commit(next); }}>Send backward</Button>
              </div>}
              <Button variant="outline" size="sm" className="min-h-11 text-destructive" onClick={() => removePageFrame(page.id, slot)}><Trash2 />Remove frame</Button>
            </>}
            <Button variant="outline" className="min-h-11 w-full" onClick={onBack}><Plus />Manage photo library</Button>
            {order.length > 0 && (
            <details className="border-t border-border">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">Arrangement options</summary>
              <div className="space-y-2 pb-2">
              <Label className="text-xs text-muted-foreground" htmlFor="autofill-style">Layout style for new pages</Label>
              <select id="autofill-style" aria-label="Autofill style" className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={autofillStyle} onChange={(e) => setAutofillStyle(e.target.value as AutofillStyle)}>
                {AUTOFILL_STYLES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <p className="text-xs text-muted-foreground">{AUTOFILL_STYLES.find((s) => s.id === autofillStyle)?.hint}.</p>
              <Button size="sm" variant="ghost" className="w-full" disabled={!order.length || !design.pages.length} title="Take every photo off the pages and lay them out again in photo order. Captions, layouts and clip art stay." onClick={() => void arrange.ask("rearrange")}>Re-arrange all photos</Button>
              <p className="text-xs text-muted-foreground">Autofill keeps your photos where they are. Re-arrange lays them all out again in order, and Undo brings your pages back.</p>
              </div>
            </details>
            )}
            {onAddPhotos && (
              <details className="border-t border-border">
                <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">Sample photos</summary>
                <p className="text-xs text-muted-foreground">Tap a sample to add it to Your photographs.</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {([
                    ["dunes", "Sand dunes"], ["deadvlei", "Deadvlei"], ["etosha-elephants", "Elephants"],
                    ["zebra-waterhole", "Zebras"], ["dune-hikers", "Hikers"], ["wedding-field", "Wedding"],
                    ["wedding-sunset", "Wedding at sunset"], ["baby-foot", "Baby foot"], ["baby-feet-held", "Baby feet"],
                  ] as const).map(([key, label]) => {
                    const added = photos.some((photo) => photo.name === `Sample - ${label}.jpg`);
                    return (
                      <DragSource key={key} data={{ sample: { key, label, url: thumbUrl(key) } }}><Button type="button" variant="outline" disabled={sampling || added}
                        aria-label={added ? `${label} already added` : `Add sample photo: ${label}`}
                        onClick={() => void addSamplePhoto(key, label)}
                        className="relative h-auto min-h-11 w-full overflow-hidden p-0">
                        <img draggable={false} src={thumbUrl(key)} alt="" width={160} height={160} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                        {added && <Check aria-hidden="true" className="absolute right-1 top-1 rounded-full bg-primary text-primary-foreground" />}
                      </Button></DragSource>
                    );
                  })}
                </div>
              </details>
            )}
          </div> : section !== "pages" ? <div className="space-y-5">
            {(() => {
              const isFront = section === "front";
              const recentColours = recentsShown(colourPrefs.recents, (c) => (STUDIO_COLOURS as readonly string[]).includes(c));
              const swatches = <><QuickRow pinned={[]} recent={recentColours.map((c) => ({ id: c, label: `${c} cover colour`, onUse: () => updateCover({ colour: c as (typeof STUDIO_COLOURS)[number], textColour: c === "ink" ? "light" : "dark" }), content: <span aria-hidden="true" className={cn("studio-swatch", `studio-colour-${c}`)} /> }))} /><div className="mt-2 flex flex-wrap gap-2">{design.palette && <Button variant="ghost" size="icon-sm" aria-label="Design colour" title="Design colour" aria-pressed={cover.colour === "template"} className={cn("studio-swatch studio-colour-template", cover.colour === "template" && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ "--tpl-cover": design.palette.cover } as React.CSSProperties} onClick={() => updateCover({ colour: "template", textColour: "template" })} />}{STUDIO_COLOURS.map((colour) => <Button key={colour} variant="ghost" size="icon-sm" aria-label={`${colour} cover colour`} title={colour} aria-pressed={cover.colour === colour} className={cn("studio-swatch", `studio-colour-${colour}`, cover.colour === colour && "ring-2 ring-primary ring-offset-2 ring-offset-card")} onClick={() => { colourPrefs.addRecent(colour); updateCover({ colour, textColour: colour === "ink" ? "light" : "dark" }); }} />)}</div></>;
              const heading = (label: string) => <div className="flex items-start justify-between gap-2"><div><p className="text-xs uppercase text-primary">{isFront ? "Front cover" : "Back cover"}</p><h2 className="mt-1 text-2xl">{label}</h2></div>{coverEl && <Button variant="ghost" size="sm" onClick={() => setCoverEl(null)}><Check />Done</Button>}</div>;
              if (selectedItem && tool !== "clipart") { const it = selectedItem; const kindName = it.kind === "text" ? "Text box" : it.kind === "photo" ? "Photo" : "Decoration";
                const colours = <div className="mt-2 flex flex-wrap gap-2">{[...CAPTION_COLOUR_SWATCHES, { id: "ivory" as const, name: "Ivory", value: "var(--studio-paper)" }].map((c) => <Button key={c.id} variant="ghost" size="icon-sm" aria-label={`${c.name} element colour`} aria-pressed={it.colour === c.id} className={cn("studio-swatch border border-border", it.colour === c.id && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: c.value }} onClick={() => patchItem({ colour: c.id })} />)}</div>;
                return <>
                {heading(kindName)}
                <p className="text-xs text-muted-foreground">Drag it on the cover to move it, and drag the round corner handle to resize.{it.kind === "text" ? " Tap it again to type on the cover." : ""}</p>
                {it.kind === "text" && magazine}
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
                    return <Button key={id} variant="ghost" className={cn("relative h-auto w-full overflow-hidden rounded p-0", active && "ring-2 ring-primary")} aria-label={`Put ${photo.name} in this frame`} aria-pressed={active} onClick={() => patchItem({ imageId: id, crop: { x: 50, y: 50, zoom: 1 } })}><img src={photo.url} alt={`Photo ${photos.indexOf(photo) + 1}`} width={160} height={160} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />{active && <Check className="absolute right-1 top-1 rounded-full bg-primary text-primary-foreground" />}</Button>; })}</div>
                  {onAddPhotos && <Label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-input text-sm font-normal hover:bg-secondary"><Plus className="size-4" />Upload a photo<input type="file" accept="image/*" className="sr-only" aria-label="Upload a photo into this frame" onChange={(e) => { const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/")); e.target.value = ""; const [id] = onAddPhotos(files); if (id) patchItem({ imageId: id, crop: { x: 50, y: 50, zoom: 1 } }); else setNotice("Please choose an image file."); }} /></Label>}
                  {it.imageId && <PhotoAdjustments onStart={openCrop} />}
                  <PhotoFrameControls frame={it} onChange={frame => patchItem(frame)} onReset={() => patchItem({ x: 30, y: 35, w: 40, h: 30, rotation: 0, crop: { x: 50, y: 50, zoom: 1 } })} />
                  <Field label="Frame"><select aria-label="Photo frame" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={it.border ?? "none"} onChange={(e) => patchItem({ border: e.target.value as CoverItem["border"] })}><PhotoBorderSelectOptions /></select></Field>
                  {it.imageId && <Button variant="ghost" size="sm" onClick={() => patchItem({ imageId: null })}><X />Clear photo</Button>}
                </>}
                {it.kind === "decoration" && <>
                  <div><Label className="text-xs text-muted-foreground">Shape or Namibian clip art</Label><div className="mt-2"><Suspense fallback={<PanelSkeleton label="Opening clip art" />}><ClipartPicker current={it.decoration} themeId={design.occasionId} onPick={(d) => patchItem({ decoration: d })} /></Suspense></div></div>
                  <div><Label className="text-xs text-muted-foreground">Colour</Label>{colours}</div>
                  <ClipartLook item={it} patch={patchItem} />
                </>}
                <Field label={`Rotation (${it.rotation}°)`}><input aria-label="Element rotation" type="range" min={-180} max={180} step={1} value={it.rotation} className="mt-2 w-full accent-primary" onChange={(e) => patchItem({ rotation: Number(e.target.value) })} /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => setCover(moveCoverItemLayer(cover, it.id, 1))}><ArrowUp />Bring forward</Button>
                  <Button variant="outline" size="sm" onClick={() => setCover(moveCoverItemLayer(cover, it.id, -1))}><ArrowDown />Send backward</Button>
                  <Button variant="outline" size="sm" onClick={() => { const r = duplicateCoverItem(cover, it.id); setCover(r.cover); if (r.id) setCoverEl(`item:${r.id}`); }}><Copy />Duplicate</Button>
                  <Button variant="outline" size="sm" className="text-destructive" onClick={() => { setCover(removeCoverItem(cover, it.id)); setCoverEl(null); }}><Trash2 />Delete</Button>
                </div>
              </>; }
              if (coverEl === "title" || coverEl === "subtitle" || coverEl === "date" || coverEl === "dedication") return <>
                {heading(`Editing the ${coverEl}`)}
                <p className="text-xs text-muted-foreground">Edit the words here or on the cover. Font, position and colour apply to all cover text.</p>
                <Field label={coverEl === "title" ? "Book title" : coverEl === "subtitle" ? "Subtitle" : coverEl === "date" ? "Date" : "Dedication"}>
                  <input className="mt-2 min-h-11 w-full rounded-sm border border-input bg-background px-3 text-sm" value={cover[coverEl] ?? ""} onChange={(event) => updateCover({ [coverEl]: event.target.value })} />
                </Field>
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
                  return <Button key={id} variant="ghost" className={cn("relative h-auto w-full overflow-hidden rounded p-0", active && "ring-2 ring-primary")} aria-label={`Use ${photo.name} on cover`} aria-pressed={active} onClick={() => setCover(setStudioCoverPhoto(cover, id))}><img src={photo.url} alt={`Photo ${photos.indexOf(photo) + 1}`} width={160} height={160} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />{active && <Check className="absolute right-1 top-1 rounded-full bg-primary text-primary-foreground" />}</Button>; })}</div>
                {onAddPhotos && <Label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-input text-sm font-normal hover:bg-secondary"><Plus className="size-4" />Upload a new photo
                  <input type="file" accept="image/*" className="sr-only" aria-label="Upload a new cover photo" onChange={(e) => { const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/")); e.target.value = ""; const [id] = onAddPhotos(files); if (id) setCover(setStudioCoverPhoto(cover, id)); else setNotice("Please choose an image file."); }} /></Label>}
                {cover.style === "minimal" && <p className="text-xs text-muted-foreground">Choosing a photo switches the Minimal cover to Editorial so the photo can show.</p>}
                {cover.imageId && <PhotoAdjustments onStart={openCrop} />}
                {cover.imageId && <PhotoFrameControls frame={cover.photoFrame ?? coverPhotoFrame(cover.style)} onChange={photoFrame => updateCover({ photoFrame })} onReset={() => updateCover({ photoFrame: undefined, crop: { x: 50, y: 50, zoom: 1 } })} />}
                <Button variant="ghost" size="sm" className="text-destructive" disabled={!cover.imageId} onClick={() => { updateCover({ imageId: null }); setCoverEl(null); }}><Trash2 />Remove cover photo</Button>
              </>;
              if (coverEl === "background") return <>
                {heading("Cover background")}
                <div id="studio-bg" className="scroll-mt-4"><Label className="text-xs text-muted-foreground">Background colour</Label>{swatches}</div>
                <Field label="Pattern"><select aria-label="Cover pattern" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm capitalize text-foreground" value={cover.pattern ?? "none"} onChange={(e) => updateCover({ pattern: e.target.value as StudioCover["pattern"] })}>{COVER_PATTERNS.map((p) => <option key={p} value={p}>{p === "none" ? "No pattern" : p}</option>)}</select></Field>
                <p className="text-xs text-muted-foreground">For a full photo background, choose the Photographic cover style below and pick your photo.</p>
                <div><Label className="text-xs text-muted-foreground">Cover style</Label><div className="mt-2 grid grid-cols-2 gap-2">{(isFront ? STUDIO_COVER_STYLES : STUDIO_COVER_STYLES.slice(0, 4)).map((st) => <Button key={st.id} aria-label={`${st.name} cover template`} aria-pressed={cover.style === st.id} variant={cover.style === st.id ? "secondary" : "outline"} className="h-auto min-w-0 flex-col gap-2 px-2 py-2" onClick={() => updateCover(selectStudioCoverStyle(cover, st.id))}>
                  <div className="w-12"><StudioCoverView palette={design.palette} cover={{ ...selectStudioCoverStyle(cover, st.id), title: "Memories" }} images={images} binding={design.binding} small /></div><span className="max-w-full whitespace-normal text-center text-xs leading-tight">{st.name}</span>
                </Button>)}</div>{cover.style === "linen" && <p className="mt-2 text-xs text-muted-foreground">Simulated printed texture, not physical linen.</p>}</div>
                {!isFront && <Button variant="outline" size="sm" className="w-full" onClick={() => commit({ ...design, back: { ...cover, colour: design.front.colour, font: design.front.font, textColour: design.front.textColour, style: STUDIO_COVER_STYLES.slice(0, 4).some((x) => x.id === design.front.style) ? design.front.style : cover.style } })}>Match front cover</Button>}
              </>;
              return <>
                {heading(isFront ? "Front cover" : "Back cover")}
                <p className="text-sm text-muted-foreground">Select text, a photo or the background on the cover to edit it.</p>
                <div data-only="text" className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {(["title", "subtitle", "date", "dedication"] as const).map((field) => (
                      <Button key={field} variant="outline" size="sm" className="min-h-11" onClick={() => setCoverEl(field)}>
                        {cover[field] ? "Edit" : "Add"} {field}
                      </Button>
                    ))}
                  </div>
                  <Button variant="outline" size="sm" className="min-h-11 w-full" onClick={() => addItem("text")}><Type />Add a text box</Button>
                  {!isFoilLinen && <Button variant="ghost" size="sm" className="min-h-11 w-full" onClick={() => setCoverEl("photo")}><Image />{cover.imageId ? "Select cover photo" : "Add photo"}</Button>}
                </div>

                {magazine}
                <div id="studio-clipart" data-only="clipart" className="scroll-mt-4"><Label className="text-xs text-muted-foreground">Add free elements</Label><div className="mt-2 grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" className="h-auto flex-col gap-1 px-1 py-2" onClick={() => addItem("text")}><Type />Text box</Button>
                  <Button variant="outline" size="sm" className="h-auto flex-col gap-1 px-1 py-2" onClick={() => addItem("photo", { imageId: order[0] ?? null })}><Image />Photo</Button>
                  <Button variant="outline" size="sm" className="h-auto flex-col gap-1 px-1 py-2" onClick={() => addItem("decoration")}><Shapes />Decoration</Button>
                </div>
                {tool === "clipart" && selectedItem?.kind === "decoration" && <p role="status" className="mt-3 rounded-md border border-border bg-secondary/50 p-3 text-sm">Your new piece is selected on the cover. Select another design to add it, or select the artwork on the cover to edit it.</p>}{tool === "clipart" && !selectedItem && <p className="mt-3 text-xs text-muted-foreground">Select artwork to add it to the cover.</p>}{tool === "clipart" && <div className="mt-3"><Suspense fallback={<PanelSkeleton label="Opening clip art" />}><ClipartPicker current={selectedItem?.kind === "decoration" ? selectedItem.decoration : undefined} themeId={design.occasionId} onPick={(d) => addItem("decoration", { decoration: d }, true)} /></Suspense></div>}</div>
                <Field label="Book cover"><select aria-label="Book cover" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={activeCover} onChange={(e) => {
                  const nextCover = e.target.value as "hardcover" | "softcover" | "linen";
                  if (nextCover === "linen") {
                    commit(syncLinenCover({ ...design, binding: "hardcover" }, design.linen ?? defaultLinenConfig()));
                  } else {
                    commit({ ...design, binding: nextCover, coverStock: nextCover, finish: design.finish ?? "matte" });
                  }
                }}><option value="hardcover">Hardcover</option><option value="softcover">Softcover</option><option value="linen">Linen hardcover</option></select></Field>
                {coverView !== "spine" && <CollapsibleSection id="cover-spine" title="Spine"><SpineEditor design={design} onChange={(spine) => commit({ ...design, spine })} /></CollapsibleSection>}
                <p className="text-xs text-muted-foreground">Material availability is subject to print-partner confirmation.</p>
              </>;
            })()}
          </div> : page ? <div className="space-y-5">
            <div><p className="text-xs uppercase text-primary">Page design</p><h2 className="mt-1 text-2xl">Page {currentIndex + 1}</h2></div>
            {(() => {
              const cap = page.textStyle ?? defaultCaptionStyle();
              const setCap = (patch: Partial<CaptionStyle>) => updatePage({ textStyle: { ...cap, ...patch } });
              return <div data-only={tool === "text" && pageItem?.kind === "text" ? "caption" : "text"} className="space-y-4">
                <Button variant="outline" className="min-h-11 w-full" onClick={addPageText}><Type />Add a text box</Button>
                {!getLayout(page.layoutId).text && <div className="rounded-md border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">
                  This page's layout has no space for a caption. <button type="button" className="font-medium text-primary underline underline-offset-2" onClick={() => { commit(changeStudioLayout(design, page.id, "full-caption")); setSlot(null); }}>Use the Photo + caption layout</button> and your photos and caption stay on the page.
                </div>}
                <Field label="Page title or caption"><Textarea ref={captionRef} id="studio-caption" aria-label="Page caption" className="mt-2" value={page.text} onChange={(e) => updatePage({ text: e.target.value })} /></Field>
                <CollapsibleSection id="page-caption-style" title="Caption styling" className="space-y-4">
                <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-3">
                  <Field label="Caption font"><select aria-label="Caption font" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={cap.font} onChange={(e) => setCap({ font: e.target.value as CaptionStyle["font"] })}><option value="serif">Elegant serif</option><option value="sans">Clean sans-serif</option><option value="script">Handwritten</option><option value="playful">Playful</option></select></Field>
                  <Field label="Caption size"><select aria-label="Caption size" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={cap.size} onChange={(e) => setCap({ size: e.target.value as CaptionStyle["size"] })}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></Field>
                </div>
                <div><Label className="text-xs text-muted-foreground">Caption colour</Label><div className="mt-2 flex flex-wrap gap-2">{CAPTION_COLOUR_SWATCHES.map((c) => <Button key={c.id} variant="ghost" size="icon-sm" aria-label={`${c.name} caption colour`} title={c.name} aria-pressed={cap.colour === c.id} className={cn("rounded-full border border-border", cap.colour === c.id && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: c.value }} onClick={() => setCap({ colour: c.id })} />)}</div></div>
                <div><Label className="text-xs text-muted-foreground">Caption alignment</Label><div className="mt-2 flex flex-wrap gap-2">{([{ id: "left", name: "Left", Icon: AlignLeft }, { id: "center", name: "Centre", Icon: AlignCenter }, { id: "right", name: "Right", Icon: AlignRight }] as const).map(({ id, name, Icon }) => <Button key={id} variant={cap.align === id ? "secondary" : "outline"} size="sm" aria-label={`Align caption ${name.toLowerCase()}`} aria-pressed={cap.align === id} onClick={() => setCap({ align: id })}><Icon />{name}</Button>)}</div></div>
                <div>
                  <Button variant="outline" size="sm" aria-expanded={emojiOpen} onClick={() => setEmojiOpen(!emojiOpen)}><Smile />Add emoji</Button>
                  {emojiOpen && <div role="group" aria-label="Choose an emoji" className="mt-2 grid grid-cols-6 gap-1 rounded-md border border-border p-2 sm:grid-cols-7">{CAPTION_EMOJIS.map(({ emoji, name }) => <Button key={name} variant="ghost" size="icon-sm" className="text-base" aria-label={`Insert ${name} emoji`} title={name} onClick={() => insertEmoji(emoji)}>{emoji}</Button>)}</div>}
                </div>
                </CollapsibleSection>
              </div>;
            })()}
            <div id="studio-bg" data-only="background" className="scroll-mt-4"><h3 className="font-display text-xl">Page background</h3><div className="mt-2 flex flex-wrap gap-2"><Button variant="outline" size="sm" aria-pressed={!page.background} onClick={() => updatePage({ background: undefined })}>Use design colour</Button>{STUDIO_COLOURS.map((colour) => <Button key={colour} variant="ghost" size="icon-sm" aria-label={`${colour} page background`} title={colour} aria-pressed={page.background === colour} className={cn("studio-swatch", `studio-colour-${colour}`, page.background === colour && "ring-2 ring-primary ring-offset-2 ring-offset-card")} onClick={() => updatePage({ background: colour })} />)}</div></div>
            <Button data-only="background" variant="outline" className="min-h-11 w-full" onClick={() => setTool("layouts")}><LayoutGrid />Choose page layout</Button>
            {magazine}
            <div id="studio-clipart" data-only={pageItem?.kind === "text" ? "text clipart" : "clipart"} className="scroll-mt-4 space-y-3 rounded-sm border border-border p-3">
              <div className="flex items-center justify-between gap-2"><Label className="text-xs text-muted-foreground">{pageItem ? (pageItem.kind === "text" ? "Selected text box" : "Selected clip art") : "Add artwork to this page"}</Label>{pageItem && <Button variant="ghost" size="sm" onClick={() => setPageEl(null)}><Check />Done</Button>}</div>
              {pageItem?.kind === "text" ? <>
                <p className="text-xs text-muted-foreground">Drag it on the page to move it, and drag the round corner handle to resize. Tap it again to type on the page.</p>
                <Field label="Text"><Textarea aria-label="Page text box content" className="mt-2" rows={2} value={pageItem.text ?? ""} onChange={(e) => patchPageItem({ text: e.target.value })} /></Field>
                <CollapsibleSection id="page-text-options" title="Text options" className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Font"><select aria-label="Page text box font" className="mt-2 h-10 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground" value={pageItem.font ?? "serif"} onChange={(e) => patchPageItem({ font: e.target.value as CaptionStyle["font"] })}><option value="serif">Elegant serif</option><option value="sans">Modern sans</option><option value="script">Script</option><option value="playful">Handwritten</option></select></Field>
                  <Field label={`Size (${(pageItem.size ?? 6).toFixed(1)})`}><input aria-label="Page text box size" type="range" min={2} max={16} step={0.5} value={pageItem.size ?? 6} className="mt-2 w-full accent-primary" onChange={(e) => patchPageItem({ size: Number(e.target.value) })} /></Field>
                </div>
                <div className="flex gap-2"><Button size="sm" variant="outline" aria-pressed={!!pageItem.italic} onClick={() => patchPageItem({ italic: !pageItem.italic })}>Italic</Button><Button size="sm" variant="outline" aria-pressed={!!pageItem.dropCap} onClick={() => patchPageItem({ dropCap: !pageItem.dropCap })}>Large first letter</Button></div>
                <div><Label className="text-xs text-muted-foreground">Alignment</Label><div className="mt-2 flex gap-2">{([["left", AlignLeft], ["center", AlignCenter], ["right", AlignRight]] as const).map(([a, Icon]) => <Button key={a} size="icon-sm" variant={(pageItem.align ?? "center") === a ? "secondary" : "outline"} aria-label={`Align page text ${a}`} aria-pressed={(pageItem.align ?? "center") === a} onClick={() => patchPageItem({ align: a })}><Icon /></Button>)}</div></div>
                <div><Label className="text-xs text-muted-foreground">Colour</Label><div className="mt-2 flex flex-wrap gap-2">{[...CAPTION_COLOUR_SWATCHES, { id: "ivory" as const, name: "Ivory", value: "var(--studio-paper)" }].map((c) => <Button key={c.id} variant="ghost" size="icon-sm" aria-label={`${c.name} page text colour`} aria-pressed={pageItem.colour === c.id} className={cn("studio-swatch border border-border", pageItem.colour === c.id && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: c.value }} onClick={() => patchPageItem({ colour: c.id })} />)}</div></div>
                </CollapsibleSection>
                <Field label={`Rotation (${pageItem.rotation}°)`}><input aria-label="Page text box rotation" type="range" min={-180} max={180} step={1} value={pageItem.rotation} className="mt-2 w-full accent-primary" onChange={(e) => patchPageItem({ rotation: Number(e.target.value) })} /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => page && setPageClip(moveCoverItemLayer(page, pageItem.id, 1))}><ArrowUp />Bring forward</Button>
                  <Button variant="outline" size="sm" onClick={() => page && setPageClip(moveCoverItemLayer(page, pageItem.id, -1))}><ArrowDown />Send backward</Button>
                  <Button variant="outline" size="sm" onClick={() => { if (!page) return; const r = duplicateCoverItem(page, pageItem.id); setPageClip(r.cover); if (r.id) setPageEl(r.id); }}><Copy />Duplicate</Button>
                  <Button variant="outline" size="sm" className="text-destructive" onClick={() => { if (page) setPageClip(removeCoverItem(page, pageItem.id)); setPageEl(null); }}><Trash2 />Remove</Button>
                </div>
              </> : pageItem ? <>
                <p className="text-xs text-muted-foreground">Drag it on the page to move it, and drag the round corner handle to resize. Choose another picture below to exchange it.</p>
                <Suspense fallback={<PanelSkeleton label="Opening clip art" />}><ClipartPicker current={pageItem.decoration} onPick={(d) => patchPageItem({ decoration: d })} /></Suspense>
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
                <Suspense fallback={<PanelSkeleton label="Opening clip art" />}><ClipartPicker themeId={design.occasionId} onPick={addPageClip} /></Suspense>
                {!!page.items?.length && <p className="text-xs text-muted-foreground">Tap any text box or clip art on the page to move, resize, change or remove it.</p>}
              </>}
            </div>
            <div data-only="background" className="flex flex-wrap gap-2">{page.slots.map((s, i) => <Button key={i} variant="outline" size="sm" onClick={() => { setSlot(i); setTool("photos"); }} aria-label={`Edit photo ${i + 1}`}><Image />Photo {i + 1}{s.imageId ? "" : " · empty"}</Button>)}</div>
            <section data-only="page-actions" aria-label="Page management" className="space-y-3 border-t border-border pt-4">
              <h3 className="font-display text-xl">Manage pages</h3>
            <div className="flex items-center justify-between"><span className="text-sm text-muted-foreground">Move this page</span><div className="flex"><Button variant="ghost" size="icon-sm" aria-label="Move page earlier" title="Move page earlier" disabled={currentIndex === 0} onClick={() => { commit({ ...design, pages: moveItem(design.pages, currentIndex, currentIndex - 1) }); }}><ArrowLeft /></Button><Button variant="ghost" size="icon-sm" aria-label="Move page later" title="Move page later" disabled={currentIndex === design.pages.length - 1} onClick={() => { commit({ ...design, pages: moveItem(design.pages, currentIndex, currentIndex + 1) }); }}><ArrowRight /></Button></div></div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={addSpread} disabled={design.pages.length + 2 > MAX_PAGES} title={design.pages.length + 2 > MAX_PAGES ? `A book can have up to ${MAX_PAGES} interior pages` : "Add two facing pages after this one"}><Plus />Add 2 pages</Button>
              <Button variant="ghost" onClick={addPage} title="Add a single page after this one"><Plus />Add 1 page</Button>
            </div>
            {design.pages.length % 2 === 1 && <p className="text-xs text-muted-foreground">Your last spread has one empty page. “Add 1 page” completes it.</p>}
            {confirmRemove ? <div className="space-y-2"><p className="text-xs text-muted-foreground">Remove this page? Its photos remain in your photo library.</p><div className="flex gap-2"><Button variant="destructive" size="sm" onClick={() => { commit({ ...design, pages: design.pages.filter((p) => p.id !== page.id) }); setSlot(null); setConfirmRemove(false); if (design.pages.length === 1) selectSection("front"); }}>Remove page</Button><Button variant="ghost" size="sm" onClick={() => setConfirmRemove(false)}>Cancel</Button></div></div> : <Button variant="ghost" className="w-full text-destructive" onClick={() => setConfirmRemove(true)}><Trash2 />Remove page</Button>}
            </section>
          </div> : null}

          {tool === "clipart" && onAddPhotos && <SharedAssetPicker kind="clipart" onAdd={addSharedClipart} />}
          {notice && <p role="status" className="mt-4 text-xs text-primary">{notice}</p>}
        </div>
      </aside>;
      if (!studioShell) return <>{toolsNav}{properties}</>;
      return <>
        <StudioRetractableDock position="left" label="Editing tools" openRequest={toolDockRequest}>
          {toolsNav}{!phone && properties}
        </StudioRetractableDock>
        {phone && properties}
      </>;
      })()}
      <div data-canvas-mode={studioShell ? focusCanvas ? "focus" : "fit" : undefined} className={cn("studio-canvas flex flex-col", studioShell && "studio-docked-canvas md:min-h-0")}>
        <div className={cn("studio-room-controls flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6", studioShell && "studio-canvas-tools shrink-0")}>
          <div className={cn("flex gap-1", studioShell && "studio-section-tabs flex-wrap")} role="group" aria-label="Book sections">
            {(["front", "pages", "back"] as const).map((s) => <Button key={s} size="sm" variant={section === s && !coverView ? "secondary" : "ghost"} aria-pressed={section === s && !coverView} disabled={s === "pages" && !design.pages.length} onClick={() => selectSection(s)}>{s === "front" ? "Front cover" : s === "back" ? "Back cover" : "Pages"}</Button>)}
            {studioShell && !bookView && section !== "pages" && (["spine", "whole"] as const).map((view) => (
              <Button key={view} size="sm" variant="ghost" aria-pressed={coverView === view} onClick={() => { setCoverView(view); setPhotoMode("frame"); }}>
                {view === "spine" ? "Spine" : "Whole cover"}
              </Button>
            ))}
          </div>
          {studioShell && !bookView && readingStatus}
          <div className="flex flex-wrap items-center gap-1">
          {studioShell && !bookView && !coverView && !preview && !reorganize && cropImage && cropFrame && (
            <Button type="button" variant="outline" size="sm" aria-haspopup="dialog" onClick={openCrop} className="studio-crop-shortcut min-h-10 gap-2 px-3 [@media(pointer:coarse)]:min-h-11">
              <CropIcon aria-hidden="true" />Crop photo
            </Button>
          )}{slimPreview && presentation === "tabletop" && previewScene !== "plain" && !bookView && !coverView && <BookStand />}{studioShell ? <StudioAppearance room={previewScene} onRoomChange={changeWorkspaceRoom} presentation={slimPreview ? presentation : undefined} onPresentationChange={changePresentation} onTryCafe={designReview ? (mode) => { setPreviewScene("cafe"); setFocusMode(false); changeCafeMode(mode); setCafeSeat((seat) => seat ?? "window"); } : undefined} palette={tabPalette} onPaletteChange={(next) => { setTabPalette(next); writeTabPalette(next.id); }} /> : <RoomPicker room={previewScene} onChange={setPreviewScene} />}{!slimPreview && <Button size="sm" variant={bookView ? "secondary" : "ghost"} aria-pressed={bookView} aria-label={bookView ? "Edit view" : "Book view"} onClick={() => { setCoverView(null); if (bookView) { setBookView(false); } else { setCompactHeader(true); setBookView(true); } }}><BookOpen /><span className="hidden sm:inline">{bookView ? "Edit view" : "Book view"}</span></Button>}{activeCafeSeat && <CafeSeatPicker seat={activeCafeSeat} mode={cafeMode} onModeChange={changeCafeMode} onChange={setCafeSeat} onExit={() => changeWorkspaceRoom("plain")} />}{studioShell ? (
            <div className="studio-canvas-modes" role="group" aria-label="Canvas view">
              <Button variant="ghost" size="sm" disabled={bookView || !!coverView} aria-pressed={!focusCanvas} aria-controls="studio-canvas" onClick={() => setFocusMode(false)}>Fit spread</Button>
              <Button variant="ghost" size="sm" disabled={bookView || !!coverView} aria-pressed={focusCanvas} aria-controls="studio-canvas" onClick={() => setFocusMode(true)}>Focus mode</Button>
            </div>
          ) : <Button variant="ghost" size="icon-sm" disabled={bookView || !!coverView} aria-label={zoom ? "Zoom out" : "Zoom in"} title={zoom ? "Zoom out" : "Zoom in"} onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut /> : <ZoomIn />}</Button>}</div>
        </div>
        <div id="studio-canvas" role="region" aria-label={`Book canvas, ${canvasLabel}`} tabIndex={-1} onClick={(event) => {
          if (!studioShell || bookView || coverView || event.target !== event.currentTarget) return;
          if (slot === null && !coverEl && !pageEl && !spreadEl) return;
          setSlot(null); setCoverEl(null); setPageEl(null); setSpreadEl(null); setPhotoMode("frame"); setTool("design");
        }} className={cn("flex min-h-[290px] flex-1 items-center px-5 py-8 focus:outline-none sm:min-h-[430px] sm:px-8", studioShell && "studio-canvas-viewport md:min-h-0 md:items-start md:overflow-auto md:py-3 md:[&>*]:my-auto")}>{bookView ? <div className="mx-auto w-full max-w-5xl">
          <div className="studio-book-view-banner mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-4 py-3 text-sm"><span>Book view: pages turn like a real book. Editing is paused here, so dragging never turns a page.</span><Button size="sm" onClick={() => setBookView(false)}>Edit this page</Button></div>
          <Suspense fallback={<p role="status" className="py-24 text-center text-sm text-muted-foreground">Opening the book…</p>}>
            <FlipBook design={design} images={images} label="Book view" initialPosition={section === "front" ? 0 : section === "back" ? 9999 : spreadStart + 1} jump={jump}
              onPositionChange={(position, total) => { if (position <= 0) selectSection("front", 0, true); else if (position >= total - 1) selectSection("back", 0, true); else selectSection("pages", position - 1, true); }}
              fallback={<>{canvas(true)}</>} />
          </Suspense>
        </div> : coverView ? coverOverview : canvas()}</div>
        {toolbarShown && <ItemToolbar
          anchorSelector={section === "pages" ? '#studio-canvas [aria-current="page"] .studio-item-selected, #studio-canvas [aria-current="page"] .studio-photo-selected' : "#studio-canvas .studio-item-selected, #studio-canvas .studio-photo-selected"}
          hasTurnHandle={freeSlotOn !== null || freeItemOn?.kind === "photo"} phone={phone} sheet={panelRef.current}
          canForward={freeSlotOn !== null || (freeIndex >= 0 && freeIndex < holderItems.length - 1)} canBackward={freeSlotOn !== null ? (page?.slots[freeSlotOn]?.frame?.layer ?? freeSlotOn) > 0 : freeIndex > 0}
          onDelete={removeFreeNow} onDuplicate={duplicateFreeNow} onForward={() => layerFreeNow(1)} onBackward={() => layerFreeNow(-1)} />}
        <div className={studioShell ? "studio-bottom-controls" : "contents"}>
        {studioShell && section === "front" && !bookView && !coverView && !design.front.imageId && !isFoilLinen && <div data-testid="cover-invitation" className="studio-cover-invitation">
          <Button aria-label="Choose a cover photo" title="Choose a cover photo" className="min-h-11" onClick={() => { setCoverEl("photo"); setPhotoTarget({ cover: coverKey }); }}><Image aria-hidden="true" /><span>Cover photo</span></Button>
          {onAddPhotos && <button type="button" aria-label="Try with sample photos" title="Try with sample photos" disabled={sampling} onClick={() => void trySamplePhotos()} className="inline-flex h-9 items-center text-sm text-foreground underline underline-offset-4 hover:text-primary-deep disabled:opacity-60"><Shapes aria-hidden="true" size={16} /><span>{sampling ? "Adding..." : "Samples"}</span></button>}
        </div>}
        {studioShell && !bookView && !coverView && firstSpreadPhoto &&
          ((section === "front" && !!design.front.imageId) || (section === "pages" && spreadStart === 0)) && (
          <div className="studio-cover-invitation">
            {section === "front" ? (
              <Button title="Edit first spread" className="min-h-11" variant="outline" onClick={openFirstSpread}>
                <BookOpen aria-hidden="true" /><span>Edit first spread</span>
              </Button>
            ) : (
              <>
                {firstSpreadReady && (
                  <>
                    <input ref={firstSpreadFiles} type="file" multiple accept={FIRST_SPREAD_ACCEPT} hidden
                      onChange={(event) => {
                        const files = Array.from(event.currentTarget.files ?? []);
                        event.currentTarget.value = "";
                        if (files.length) collectFirstSpread(files);
                      }} />
                    <Button title="Choose 2 to 4 photos" ref={firstSpreadChoose} className="min-h-11" onClick={() => firstSpreadFiles.current?.click()}>
                      <LayoutGrid aria-hidden="true" /><span>Choose 2 to 4 photos</span>
                    </Button>

                  </>
                )}
                <Button aria-label="Add a photo to the first spread" title="Add a photo to the first spread" className="min-h-11" variant={firstSpreadReady ? "outline" : "default"} onClick={openFirstSpreadPhoto}>
                  <Image aria-hidden="true" /><span>Add photo</span>
                </Button>
              </>
            )}
          </div>
        )}
        {!studioShell && <div className={cn("flex items-center justify-center gap-4 pb-5", bookView && "hidden")}>
          {previousSpread}
          <span className="min-w-[120px] text-center text-xs text-muted-foreground">{section === "front" ? "Front cover" : section === "back" ? "Back cover" : `Pages ${spreadStart + 1}${spreadStart + 1 < design.pages.length ? `–${spreadStart + 2}` : ""} of ${design.pages.length}`}</span>
          {nextSpread}
          {reorganizeButton}
        </div>}
        {studioShell ? !bookView && <StudioRetractableDock position="bottom" label="Page thumbnails" text={pageStripOpen || section !== "pages" ? "Pages" : `Page ${currentIndex + 1} of ${design.pages.length}`} onOpenChange={setPageStripOpen}>
          {pageStripOpen && <StudioPageRail
            aspect={aspect}
            previous={railArrow(-1)}
            next={railArrow(1)}
            actions={<><Button variant="ghost" size="sm" title="Add a single page after this one" disabled={design.pages.length >= MAX_PAGES} onClick={addPage}><Plus /><span>Add page</span></Button>{reorganizeButton}</>}
          >{[-1, 0, 1].map((offset) => railPage(currentIndex + offset))}</StudioPageRail>}
        </StudioRetractableDock> : (() => { const thumbnails = <nav id="studio-thumbnail-strip" hidden={!pageStripOpen} ref={(element) => { thumbnailStrip.current = element; pageReorder.navRef.current = element; }} aria-label="Book page thumbnails" className={cn("touch-pan-x gap-2 overflow-x-auto border-t border-border bg-background/60 p-3", pageStripOpen ? "flex" : "hidden", studioShell && "studio-page-strip shrink-0")}
          onPointerDown={e => { thumbnailGesture.current = { x: e.clientX, y: e.clientY, scroll: e.currentTarget.scrollLeft, moved: false }; }}
          onPointerMove={e => { const g = thumbnailGesture.current; if (g && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) g.moved = true; }}>
          {pageStripOpen && <>{pageReorder.liveRegion}
          {thumbnail("front", 0, true)}{design.pages.map((p, i) => <div key={p.id} className="shrink-0">{thumbnail("pages", i, true)}</div>)}{thumbnail("back", 0, true)}
          <Button variant="ghost" className="h-[80px] w-[60px] shrink-0 self-center" aria-label="Add interior page" title={design.pages.length + 2 > MAX_PAGES ? `A book can have up to ${MAX_PAGES} interior pages` : "Add a spread (2 pages)"} disabled={design.pages.length + 2 > MAX_PAGES} onClick={addSpread}><Plus /></Button></>}
        </nav>;
          return thumbnails;
        })()}
        </div>
      </div>
    </div>
    {!studioShell && <footer className="border-t border-border px-5 py-3 text-xs text-muted-foreground">Saved on this device only, not online. Clearing your browser data removes your draft.</footer>}
    {firstSpreadBatch && <FirstSpreadSuggestions
      design={design}
      images={images}
      proposals={firstSpreadProposals(firstSpreadBatch.source, firstSpreadBatch.ids)}
      available={sameFirstSpread(design, firstSpreadBatch.source) && firstSpreadBatch.ids.every((id) => !!images[id])}
      onApply={applyFirstSpread}
      onClose={() => setFirstSpreadBatch(null)}
      onReturnFocus={() => { if (firstSpreadChoose.current?.isConnected) firstSpreadChoose.current.focus(); else backToCanvas(); }}
    />}
    {photoMode === "crop" && cropImage && cropFrame && <Suspense fallback={null}>
      <PhotoCropDialog key={cropImage.id} src={cropImage.url} crop={cropTarget} aspect={aspect * cropFrame.w / cropFrame.h}
        onApply={changeCrop} onClose={closeCrop} onRestoreFocus={() => { if (cropLauncher.current?.isConnected && !cropLauncher.current.closest("[inert]")) cropLauncher.current.focus(); else backToCanvas(); }} />
    </Suspense>}
    {preview && (() => {
      const position = section === "front" ? 0 : section === "back" ? 9999 : (slimPreview ? currentIndex : spreadStart) + 1;
      return <div role="dialog" aria-modal="true" aria-label="Book preview" data-preview-ui={slimPreview ? "" : undefined} data-slim-reader={slimPreview && previewMode !== "proof" ? "" : undefined} data-tabletop-seat={atTable ? cafeSeat ?? "window" : undefined} data-table-room={atTable ? previewScene : undefined} data-preview-scene={previewMode === "reading" ? previewScene : "plain"} className="studio-preview-room fixed inset-0 z-50 flex flex-col overflow-y-auto bg-background">
      {slimPreview ? <header className="studio-room-controls studio-slim-preview-header">
        <div className="studio-preview-title"><h2>{design.front.title || "Book preview"}</h2><span>{previewMode === "proof" ? "Print proof" : atTable ? "Tabletop view" : "Reading view"}</span></div>
        <Button ref={previewHeader} type="button" size="sm" variant="outline" className="studio-slim-mode" onClick={() => showPreviewMode(previewMode === "proof" ? presentation : atTable ? "reading" : "tabletop")}>{previewMode === "proof" ? "Back to book" : atTable ? "Reading view" : "Tabletop view"}</Button>
        {atTable && <Button type="button" size="sm" onClick={() => { setBookView(false); changePresentation("tabletop"); closePreview(); }}>Edit on table</Button>}
        {atTable && <Button type="button" size="sm" variant="outline" onClick={() => setPreviewScene(previewScene === "plain" ? lastRoom.current : "plain")}>{previewScene === "plain" ? "Show room" : "Plain"}</Button>}
        {previewMode !== "proof" && <Button type="button" size="sm" variant="outline" onClick={() => showPreviewMode("proof")}>Print proof</Button>}
        {previewMode !== "proof" && onOrder && <Button type="button" size="sm" variant="cta" onClick={() => { setPreview(false); onOrder(); }}><ShoppingBag />Add to cart</Button>}
        <Button variant="ghost" size="icon" aria-label="Close preview" onClick={closePreview}><X /></Button>
      </header> : <div className="studio-room-controls flex items-center justify-between gap-3 border-b border-border bg-card px-5 py-4"><div className="min-w-0"><h2 className="text-2xl">{design.front.title || "Book preview"}</h2><p className="text-xs text-muted-foreground">{design.pages.length} interior pages · Design preview, not a print-ready proof</p></div><Button variant="ghost" size="icon" aria-label="Close preview" onClick={closePreview}><X /></Button></div>}
      {!slimPreview && !atTable && studioShell && !design.front.imageId && !isFoilLinen && <p className="studio-room-controls border-b border-border bg-secondary/50 px-5 py-2 text-center text-sm">Add a cover photo to finish your cover.</p>}
      {!slimPreview && !atTable && <div className="studio-room-controls px-5 pt-3"><TaskOutline id="preview" current={1} className="max-w-2xl" /></div>}
      {!slimPreview && <div role="group" aria-label="Preview mode" className="studio-room-controls flex flex-wrap items-center justify-center gap-1.5 border-b border-border bg-card px-3 py-1.5">
        <Button type="button" variant={previewMode === "reading" ? "ink" : "outline"} aria-pressed={previewMode === "reading"} onClick={() => setPreviewMode("reading")}>Reading view</Button>
        {studioShell && designReview && <Button type="button" variant={atTable ? "ink" : "outline"} aria-pressed={atTable} onClick={() => setPreviewMode("tabletop")}>Tabletop view</Button>}
        <Button type="button" variant={previewMode === "proof" ? "ink" : "outline"} aria-pressed={previewMode === "proof"} onClick={() => setPreviewMode("proof")}>Print proof</Button>
      </div>}
      {!slimPreview && previewMode === "reading" && <div role="group" aria-label="Preview background" className="studio-room-controls flex flex-wrap items-center justify-center gap-1.5 border-b border-border bg-card px-3 py-1.5">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Background</span>
        {ROOMS.map(({ id, label }) => (
          <Button key={id} type="button" size="sm" variant={previewScene === id ? "ink" : "outline"} aria-pressed={previewScene === id}
            onClick={() => setPreviewScene(id)} className="min-h-10 [@media(pointer:coarse)]:min-h-11">{label}</Button>
        ))}
      </div>}
      {previewMode === "proof" ? (
        <div className="flex-1 px-4 py-6 sm:px-6">
          <Suspense fallback={<p role="status" className="py-12 text-center text-sm text-muted-foreground">Opening the print proof.</p>}>
            <PrintProof design={design} images={images} photoSizes={photoSizes} onTargetChange={slimPreview ? (target) => target.kind === "spread" ? followReadingLocation("pages", target.start) : followReadingLocation(target.kind) : undefined} initialTarget={position === 0 ? { kind: "front" } : position >= design.pages.length + 1 ? { kind: "back" } : { kind: "spread", start: Math.floor((position - 1) / 2) * 2 }} />
          </Suspense>
        </div>
      ) : <div data-seat={atTable ? cafeSeat ?? "window" : undefined} className={atTable ? "seated-room flex-1" : "studio-canvas studio-preview-scene flex-1 px-5 py-10"}><div className={atTable ? "seated-room-book" : "mx-auto max-w-5xl"}>
        <Suspense fallback={<p role="status" className="py-24 text-center text-sm text-muted-foreground">Opening the book…</p>}>
          <FlipBook design={design} images={images} className={cn("bindery-tabletop", atTable && "seated-flipbook")} seated={atTable} singleWhenUpright label="Your book" initialPosition={position} onPositionChange={slimPreview ? (sheet, total) => followReadingLocation(sheet <= 0 ? "front" : sheet >= total - 1 ? "back" : "pages", Math.max(0, sheet - 1)) : undefined} extraReadingTools={slimPreview ? <>
            <label className="studio-preview-background-choice"><span>Background</span><select value={previewScene} onChange={(event) => { const room = ROOMS.find(({ id }) => id === event.currentTarget.value); if (room) setPreviewScene(room.id); }}>
              {ROOMS.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
            </select></label>
          </> : undefined} fallback={<><div className="studio-preview-stage">{canvas(true)}</div><div className="flex items-center justify-center gap-4 p-5"><Button variant="outline" size="icon" aria-label="Previous preview spread" disabled={section === "front"} onClick={() => navigate(-1)}><ChevronLeft /></Button><span className="text-sm">{section === "pages" ? `Pages ${spreadStart + 1}–${Math.min(spreadStart + 2, design.pages.length)}` : section === "front" ? "Front cover" : "Back cover"}</span><Button variant="outline" size="icon" aria-label="Next preview spread" disabled={section === "back"} onClick={() => navigate(1)}><ChevronRight /></Button></div></>} />
        </Suspense>
      </div></div>}
      {(!slimPreview || previewMode === "proof") && <div className="studio-room-controls space-y-2 border-t border-border p-5 text-center">{onOrder ? <Button variant="cta" onClick={() => { setPreview(false); onOrder(); }}><ShoppingBag />Add to cart</Button> : <Button disabled>Add to cart</Button>}<p className="text-sm text-muted-foreground">{isLinen ? "You choose size and cover options on the next step." : "You choose size and finish on the next step."} Prices and payment details are confirmed at checkout.</p></div>}
    </div>; })()}
  </section></WorktableDrag></PageShape>;
}
