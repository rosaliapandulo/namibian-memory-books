import "./book-materials.css";
import "./studio.css";
import { flatPoint, flatRect } from "@/lib/book/table-plane";
import { BookPage } from "./BookPage";
import { usePageAspect } from "./page-shape";
import { useCoverOpenSwipe } from "./useCoverOpenSwipe";
import { PhotoElement, type PhotoEditMode, type PhotoTransform } from "./PhotoElement";
import { Fragment, useRef, useState } from "react";
import { Circle, Compass, Flower2, GraduationCap, Heart, Leaf, Star, Sun } from "lucide-react";
import type { BookPageData, BookTemplate, RenderImage } from "@/lib/book/types";
import { NamibiaClipart } from "./NamibiaClipart";
import { getLinenColour, type LinenConfig } from "@/lib/book/linen";
import { artworkName, clampCoverItem, resizeCoverItem, coverPhotoFrame, isNamibiaClipart, type CoverItem, type StudioCover, type StudioDesign, type StudioPalette } from "@/lib/book/studio";
import type { SpreadHalf } from "@/lib/book/spread";
import type { PhotoFrame } from "@/lib/book/types";
import { isSafeCssColour, pageBackgroundColour, readableItemColour, resolvePageBackground, STUDIO_PAPER } from "@/lib/book/readable-colour";
import { cn } from "@/lib/utils";
import { snapCoverItem, type Guide } from "@/lib/book/snap";
import { FlowedFrame, OverflowBadge } from "./FlowedFrame";
import { TextBackdrop } from "./TextBackdrop";
import { panelTextColour } from "@/lib/book/text-panel";
import type { BookFlow } from "@/lib/typography/book-flow";
import type { TextLanguage } from "@/lib/typography/hyphenate";
import { smartTypography } from "@/lib/typography/smart";
import { kitOf, markDataSaver } from "@/lib/book/look-kit";
import { KitArt } from "./KitArt";

markDataSaver();

const studioTemplate: BookTemplate = {
  id: "studio", name: "Studio", occasions: [], description: "", coverTitle: "", coverSubtitle: "", openingText: "", layoutSequence: [],
  theme: { paper: "var(--studio-paper)", ink: "var(--studio-dark)", accent: "var(--primary)", coverBg: "var(--studio-paper)", coverInk: "var(--studio-dark)", headingFont: "serif", italicTitles: false },
};

const paletteTemplate = (p: StudioPalette, font: "serif" | "sans"): BookTemplate => ({
  ...studioTemplate, theme: { paper: p.paper, ink: p.ink, accent: p.accent, coverBg: p.cover, coverInk: p.coverText, headingFont: font, italicTitles: p.italic },
});

const coverMotifs = { travel: Compass, family: Heart, wedding: Flower2, namibia: Sun, graduation: GraduationCap };

export type CoverElement = "title" | "subtitle" | "date" | "dedication" | "photo" | "background" | `item:${string}`;
const TEXT_PLACEHOLDERS = { title: "Add a title", subtitle: "Add a subtitle", date: "Add a date", dedication: "Add a dedication" } as const;
type CoverText = keyof typeof TEXT_PLACEHOLDERS;

export type CoverEditing = {
  onOpenFirstSpread?: (() => void) | undefined;
  selected: CoverElement | null;
  onSelect: (el: CoverElement | null) => void;
  onText: (field: CoverText, value: string) => void;
  onItemChange?: (item: CoverItem) => void;
  photoMode?: PhotoEditMode;
  onPhotoChange?: (value: PhotoTransform) => void;
  onEmptyClick?: (point: { x: number; y: number }) => void;
};

const DECORATION_ICONS = { heart: Heart, star: Star, flower: Flower2, sun: Sun, compass: Compass, leaf: Leaf, circle: Circle } as const;
const ITEM_FONTS = { serif: "font-display", sans: "font-sans", script: "font-script", playful: "font-playful" } as const;
export const coverItemColour = (c: CoverItem["colour"]) => c === "ivory" ? "var(--studio-paper)" : c === "gold" ? "var(--gold)" : c === "ink" || !c ? "var(--studio-dark)" : `var(--studio-${c})`;

/** A swatch name or a safe CSS colour, as a CSS value; anything else is not drawn. */
const fillColour = (c: string): string | undefined => c === "ivory" || c === "gold" || c === "ink" || /^(terracotta|sage|rose)$/.test(c) ? coverItemColour(c as CoverItem["colour"]) : isSafeCssColour(c) ? c : undefined;
/** Backing, spacing and weight for a text box; every field is optional and missing means the plain look. */
export function textBoxStyle(item: CoverItem): React.CSSProperties {
  const fill = item.fill ? fillColour(item.fill.colour) : undefined;
  const alpha = item.fill ? Math.max(0, Math.min(1, item.fill.opacity)) : 0;
  const tint = fill ? `color-mix(in srgb, ${fill} ${Math.round(alpha * 100)}%, transparent)` : undefined;
  return {
    ...(item.italic ? { fontStyle: "italic" } : {}),
    ...(item.weight ? { fontWeight: item.weight } : {}),
    ...(item.letterSpacing !== undefined ? { letterSpacing: `${item.letterSpacing}em` } : {}),
    ...(item.lineHeight !== undefined ? { lineHeight: item.lineHeight } : {}),
    ...(tint ? { background: item.fill?.gradient ? `linear-gradient(to bottom, transparent, ${tint} 55%)` : tint, padding: "2.2cqw", boxSizing: "border-box" } : {}),
    ...(item.valign && item.valign !== "top" ? { display: "flex", flexDirection: "column", justifyContent: item.valign === "bottom" ? "flex-end" : "center" } : {}),
  };
}
/** The words of a text box, with the first letter set large when the box has a drop cap. */
function TextBoxWords({ item, children }: { item: CoverItem; children: string }) {
  if (!item.dropCap || !children) return <>{children}</>;
  const [first = "", ...rest] = Array.from(children);
  return <><span data-drop-cap="true" className="font-display" style={{ float: "left", fontSize: "3.3em", lineHeight: 0.82, paddingRight: "0.06em", paddingTop: "0.04em" }}>{first}</span>{rest.join("")}</>;
}

/** Where items may go. The cover and the page use the defaults; a spread passes rules that allow the whole pair. */
export type ItemGeometry = {
  clamp: (item: CoverItem) => CoverItem;
  resize: (item: CoverItem, dx: number, dy: number) => CoverItem;
  clampFrame: (frame: PhotoFrame) => PhotoFrame;
  /** x positions (percent) items snap to besides other items; default is the page centre. */
  centres?: readonly number[];
};

export function CoverItemsLayer({ items, images, editing, scope = "Cover", geometry, flow, language }: { items: CoverItem[]; images: Record<string, RenderImage>; editing?: CoverEditing | undefined; scope?: "Cover" | "Page"; geometry?: ItemGeometry | undefined; /** Flowed lines of the magazine text frames (see useBookFlow). Without it a frame shows its own words as a plain text box. */ flow?: BookFlow | undefined; language?: TextLanguage | undefined }) {
  const fit = geometry?.clamp ?? clampCoverItem;
  const fitResize = geometry?.resize ?? resizeCoverItem;
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<CoverItem | null>(null);
  const drag = useRef<{ pointerId: number; mode: "move" | "resize"; px: number; py: number; item: CoverItem; moved: boolean; wasSelected: boolean } | null>(null);
  const [typing, setTyping] = useState<string | null>(null);
  const [guides, setGuides] = useState<Guide[]>([]);
  const begin = (item: CoverItem, mode: "move" | "resize") => (e: React.PointerEvent) => {
    if (!editing || typing === item.id || drag.current || e.button !== 0) return;
    e.stopPropagation(); e.preventDefault();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const at = flatPoint(ref.current ?? e.currentTarget, e.clientX, e.clientY);
    drag.current = { pointerId: e.pointerId, mode, px: at.x, py: at.y, item, moved: false, wasSelected: editing.selected === `item:${item.id}` };
    if (!drag.current.wasSelected) setTyping(null);
    editing.onSelect(`item:${item.id}`);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; const el = ref.current;
    if (!d || d.pointerId !== e.pointerId || !el) return;
    const r = flatRect(el), at = flatPoint(el, e.clientX, e.clientY);
    const dx = (at.x - d.px) / r.width * 100, dy = (at.y - d.py) / r.height * 100;
    if (Math.abs(dx) + Math.abs(dy) > 0.5) d.moved = true;
    if (d.moved && d.mode === "move") {
      // Snap to the page centre and to the other items, and show the guide lines while the item is held.
      const snapped = snapCoverItem({ ...d.item, x: d.item.x + dx, y: d.item.y + dy }, items.filter((i) => i.id !== d.item.id), geometry?.centres);
      setLive(fit({ ...d.item, x: snapped.x, y: snapped.y }));
      setGuides(snapped.guides);
    } else if (d.moved) setLive(fitResize(d.item, dx, dy));
  };
  const cancel = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.pointerId !== e.pointerId) return;
    drag.current = null;
    setLive(null); setGuides([]);
  };
  const end = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (d.moved && live) editing?.onItemChange?.(live);
    else if (!d.moved && d.wasSelected && d.item.kind === "text" && d.mode === "move" && !flow?.get(d.item.id)?.continued) setTyping(d.item.id);
    cancel(e);
  };
  const editingAny = editing?.selected?.startsWith("item:");
  return <div ref={ref} className="pointer-events-none absolute inset-0 z-10">
    {editingAny && !geometry && <div className="studio-safe-area" aria-hidden="true" />}
    {guides.map((g) => <div key={`${g.axis}${g.pos}`} aria-hidden="true" className={cn("studio-guide", g.axis === "x" ? "studio-guide-v" : "studio-guide-h")} style={g.axis === "x" ? { left: `${g.pos}%` } : { top: `${g.pos}%` }} />)}
    {items.map((raw) => {
      const item = live?.id === raw.id ? live : raw;
      const selected = editing?.selected === `item:${item.id}`;
      if (raw.kind === "photo") return <PhotoElement key={raw.id} image={raw.imageId ? images[raw.imageId] : undefined} frame={raw} crop={raw.crop ?? { x: 50, y: 50, zoom: 1 }} selected={selected} interactive={!!editing} mode={editing?.photoMode} label={geometry ? "Spread photo" : "Cover photo"} {...(geometry ? { clampFrame: geometry.clampFrame } : {})} onSelect={() => editing?.onSelect(`item:${raw.id}`)} onChange={editing ? value => editing.onItemChange?.({ ...raw, ...value.frame, crop: value.crop }) : undefined} placeholderColor="var(--muted)" />;

      const styleOf = (it: CoverItem): React.CSSProperties => ({ left: `${it.x}%`, top: `${it.y}%`, width: `${it.w}%`, height: `${it.h}%`, transform: [it.rotation ? `rotate(${it.rotation}deg)` : "", it.flipX ? "scaleX(-1)" : ""].filter(Boolean).join(" ") || undefined, opacity: it.opacity !== undefined && it.opacity < 1 ? Math.max(0.1, it.opacity) : undefined });
      const style = styleOf(item);
      // While the item is being moved or resized, a pale copy stays where it started.
      const away = live?.id === raw.id && (live.x !== raw.x || live.y !== raw.y || live.w !== raw.w || live.h !== raw.h);
      // Children's text on a panel or in a bubble: the words are always the readable colour on the fill (src/lib/book/text-panel.ts).
      const backdrop = item.kind === "text" && (item.frame?.panel || item.bubble);
      const colour = coverItemColour(backdrop ? panelTextColour(item.frame?.panel ?? { colour: item.bubble!.fill, opacity: 1 }, item.colour) : item.colour);
      let body: React.ReactNode = null;
      const view = item.kind === "text" && item.frame ? flow?.get(item.id) : undefined;
      if (item.kind === "text" && view && !(typing === item.id && selected && !view.continued)) body = <div className="relative size-full"><FlowedFrame item={item} view={view} colour={colour} {...(language ? { language } : {})} />{editing && view.overflowed && <OverflowBadge />}</div>;
      else if (item.kind === "text") body = typing === item.id && selected
        ? <textarea autoFocus aria-label={`${scope} text box`} className="studio-inline-edit size-full resize-none" style={{ fontSize: `${item.size ?? 6}cqw`, color: colour, textAlign: item.align ?? "center" }} value={item.text ?? ""} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onChange={(e) => editing?.onItemChange?.({ ...raw, text: e.target.value })} onBlur={(e) => { setTyping(null); if (raw.frame) { const clean = smartTypography(e.target.value, language); if (clean !== e.target.value) editing?.onItemChange?.({ ...raw, text: clean }); } }} />
        : <div data-text-box className={cn("size-full overflow-hidden whitespace-pre-line leading-tight", ITEM_FONTS[item.font ?? "serif"])} style={{ fontSize: `${item.size ?? 6}cqw`, color: colour, textAlign: item.align ?? "center", overflowWrap: "anywhere", ...textBoxStyle(item), ...(!item.text && !editing ? { background: undefined } : {}) }}><div><TextBoxWords item={item}>{item.text || (editing ? "Your text" : "")}</TextBoxWords></div></div>;
      else if (item.kind === "photo") {
        const img = item.imageId ? images[item.imageId] : undefined;
        const crop = item.crop ?? { x: 50, y: 50, zoom: 1 };
        body = <div className={cn("size-full overflow-hidden", `studio-item-border-${item.border ?? "none"}`)}>{img
          ? <img src={img.url} alt="Cover photograph" draggable={false} className="size-full object-cover" style={{ objectPosition: `${crop.x}% ${crop.y}%`, transform: `scale(${crop.zoom})`, transformOrigin: `${crop.x}% ${crop.y}%` }} />
          : editing ? <div className="studio-item-empty grid size-full place-items-center text-[2.6cqw]">Choose a photo</div> : null}</div>;
      } else {
        const Icon = item.decoration && item.decoration !== "line" && item.decoration !== "rect" && !isNamibiaClipart(item.decoration) ? DECORATION_ICONS[item.decoration] : undefined;
        body = item.decoration === "rect" ? <div data-rect className="size-full" style={{ background: textBoxStyle(item).background ?? colour }} /> : isNamibiaClipart(item.decoration) ? <NamibiaClipart id={item.decoration} className="size-full" style={{ color: colour, ...(item.accent ? { "--clip-accent": coverItemColour(item.accent) } : {}) } as React.CSSProperties} /> : Icon ? <Icon className="size-full" strokeWidth={1.4} style={{ color: colour }} /> : <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2" style={{ background: colour }} />;
      }
      const selectable = !!editing && !(selected && typing === item.id);
      const itemName = item.kind === "decoration" ? artworkName(item.decoration) : item.kind === "text" ? item.text : undefined;
      const node = <div key={item.id} role={selectable ? "button" : undefined} tabIndex={selectable ? 0 : undefined}
        aria-label={selectable ? `${scope} ${item.kind}${itemName ? `: ${itemName}` : ""}` : undefined}
        aria-pressed={selectable ? selected : undefined}
        className={cn("absolute", editing && "pointer-events-auto touch-none cursor-move", selected && "studio-item-selected")} style={style}
        onPointerDown={begin(raw, "move")} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel}
        onClick={(e) => {
          e.stopPropagation();
          // Pointer taps are handled by the gesture above. Keyboard and assistive clicks have no click count.
          if (!selectable || e.detail !== 0) return;
          if (selected && item.kind === "text" && !view?.continued) setTyping(item.id);
          else editing.onSelect(`item:${item.id}`);
        }} onKeyDown={(e) => {
          if (!selectable || e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
          e.preventDefault();
          e.stopPropagation();
          if (!e.repeat) e.currentTarget.click();
        }}>
        {backdrop ? <><TextBackdrop panel={item.frame?.panel} bubble={item.bubble} /><div className="relative size-full">{body}</div></> : body}
        {selected && selectable && <span role="presentation" aria-label="Resize" className="studio-item-handle" onPointerDown={begin(raw, "resize")} />}
      </div>;
      return <Fragment key={item.id}>{away ? <div aria-hidden="true" data-drag-ghost className="studio-drag-ghost pointer-events-none absolute" style={{ ...styleOf(raw), opacity: undefined }}>{backdrop ? <><TextBackdrop panel={item.frame?.panel} bubble={item.bubble} /><div className="relative size-full">{body}</div></> : body}</div> : null}{node}</Fragment>;
    })}
  </div>;
}

export function StudioCoverView({ cover, images, binding, coverStock, linen, isBack = false, small = false, palette, editing, flow, language }: {
  flow?: BookFlow | undefined; language?: TextLanguage | undefined;
  cover: StudioCover; images: Record<string, RenderImage>; binding: "hardcover" | "softcover" | "linen"; coverStock?: StudioDesign["coverStock"] | undefined; linen?: LinenConfig | undefined; isBack?: boolean | undefined; small?: boolean; palette?: StudioPalette | undefined; editing?: CoverEditing | undefined;
}) {
  const aspect = usePageAspect();
  const isLinenStock = (coverStock === "linen" || binding === "linen") && !!linen;
  const linenSpec = isLinenStock ? getLinenColour(linen.colour) : undefined;
  const isFoilImprint = isLinenStock && !isBack && linen.coverStyle === "foil-imprint";
  const isPhotoWindow = isLinenStock && !isBack && linen.coverStyle === "photo-window";
  const foilClass = isFoilImprint
    ? cn("studio-linen-foil-text", linen.foilColour === "silver" ? "studio-linen-foil-silver" : "studio-linen-foil-gold")
    : undefined;
  const vars = (palette || (isLinenStock && linenSpec))
    ? ({
        ...(palette ? { "--tpl-cover": palette.cover, "--tpl-cover-text": palette.coverText } : {}),
        ...(isLinenStock && linenSpec
          ? {
              "--tpl-cover": linenSpec.clothBase,
              "--tpl-cover-text": linenSpec.darkCloth ? "#F4F1EA" : "#1E1D1B",
              "--linen-cloth-base": linenSpec.clothBase,
              "--linen-cloth-highlight": linenSpec.clothHighlight,
              "--linen-cloth-shadow": linenSpec.clothShadow,
              "--linen-bevel": linenSpec.boardBevel,
            }
          : {}),
      } as React.CSSProperties)
    : undefined;
  const image = cover.imageId ? images[cover.imageId] : undefined;
  const openSwipe = useCoverOpenSwipe(editing?.onOpenFirstSpread);
  const crop = cover.crop ?? { x: 50, y: 50, zoom: 1 };
  const Motif = !isLinenStock && cover.style in coverMotifs ? coverMotifs[cover.style as keyof typeof coverMotifs] : undefined;
  const pick = (el: CoverElement) => (e: React.SyntheticEvent) => { e.stopPropagation(); editing?.onSelect(el); };
  const text = (field: CoverText, Tag: "h2" | "p", className: string) => {
    const value = isFoilImprint && linen
      ? (field === "title" ? (linen.foilName || cover.title) : field === "date" ? (linen.foilDate || cover.date) : cover[field])
      : cover[field];
    const applyFoil = isFoilImprint && linen && (field === "title" || field === "date") ? foilClass : undefined;
    const foilAttr = applyFoil && linen ? linen.foilColour : undefined;
    if (!editing) return value ? <Tag className={className} data-linen-foil={foilAttr}>{applyFoil ? <span className={applyFoil}>{value}</span> : value}</Tag> : null;
    const active = editing.selected === field;
    // Empty optional lines stay off the cover (add them from the panel), so it never looks unfinished.
    if (!value && !active && field !== "title") return null;
    const label = `Cover ${field}`;
    return <Tag className={cn(className, "studio-editable", active && "studio-editable-active", !value && !active && "studio-editable-empty")} data-linen-foil={foilAttr} onClick={pick(field)}>
      {active ? (field === "dedication"
        ? <textarea autoFocus aria-label={label} className="studio-inline-edit" rows={2} value={value} placeholder={TEXT_PLACEHOLDERS[field]} onChange={(e) => editing.onText(field, e.target.value)} />
        : <input autoFocus aria-label={label} className="studio-inline-edit" value={value} placeholder={TEXT_PLACEHOLDERS[field]} onChange={(e) => editing.onText(field, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") editing.onSelect(null); }} />)
        : <button type="button" className={cn("studio-inline-trigger", applyFoil)} aria-label={`Edit ${field}`}>{value || TEXT_PLACEHOLDERS[field]}</button>}
    </Tag>;
  };
  const effectiveStyle = isLinenStock ? (isPhotoWindow ? "linen" : "minimal") : cover.style;
  return (
    <div
      data-linen-colour={isLinenStock && linenSpec ? linenSpec.id : undefined}
      data-linen-cloth={isLinenStock && linenSpec ? (linenSpec.darkCloth ? "dark" : "light") : undefined}
      data-linen-style={isLinenStock && !isBack ? linen.coverStyle : undefined}
      data-linen-foil={isFoilImprint ? linen.foilColour : undefined}
      className={cn(
        "studio-cover book-page w-full",
        isLinenStock && "studio-linen-stock",
        isLinenStock ? "studio-colour-template" : `studio-colour-${cover.colour}`,
        `studio-style-${effectiveStyle}`,
        isLinenStock ? "studio-text-template" : `studio-text-${cover.textColour}`,
        (binding === "hardcover" || binding === "linen" || coverStock === "linen") && "studio-hardcover",
        !isLinenStock && cover.pattern && cover.pattern !== "none" && `studio-pattern-${cover.pattern}`,
        editing && "cursor-pointer",
        editing?.selected === "background" && "studio-editable-bg",
      )}
      style={{ ...vars, aspectRatio: String(aspect), touchAction: openSwipe ? "pan-y pinch-zoom" : undefined }}
      {...openSwipe}
      onClick={editing ? e => { if (e.target !== e.currentTarget) return; const r = flatRect(e.currentTarget), at = flatPoint(e.currentTarget, e.clientX, e.clientY); if (editing.onEmptyClick) editing.onEmptyClick({ x: (at.x - r.left) / r.width * 100, y: (at.y - r.top) / r.height * 100 }); else editing.onSelect("background"); } : undefined}>
      {editing && <button type="button" className="sr-only" onClick={pick("background")}>Edit cover background</button>}
      {!isFoilImprint && (isPhotoWindow || cover.style !== "minimal") && (image || editing) && <PhotoElement image={image} frame={cover.photoFrame ?? coverPhotoFrame(effectiveStyle)} crop={crop} interactive={!!editing} selected={editing?.selected === "photo"} mode={editing?.photoMode} label="Edit cover photograph" className="studio-cover-photo" onSelect={() => editing?.onSelect("photo")} onChange={editing?.onPhotoChange} placeholderColor="var(--muted)" />}
      {!isLinenStock && kitOf(palette) && (!cover.items?.length || cover.kitArtEdited) && <KitArt kit={kitOf(palette)!} role="cover" edited={cover.kitArtEdited} />}
      {Motif && <div className="studio-cover-ornament" aria-hidden="true"><Motif strokeWidth={1.3} /></div>}
      <div className={cn("studio-cover-type", `studio-placement-${isFoilImprint ? "center" : cover.placement}`, cover.font === "serif" ? "font-display" : "font-sans")}>
        {isFoilImprint ? <>
          {text("title", "h2", cn("studio-cover-title", cover.font === "sans" && "font-sans", palette?.italic && cover.font === "serif" && "italic"))}
          {text("date", "p", "studio-cover-date studio-linen-foil-date")}
        </> : <>
          {text("date", "p", "studio-cover-date")}
          {text("title", "h2", cn("studio-cover-title", cover.font === "sans" && "font-sans", palette?.italic && cover.font === "serif" && "italic"))}
        </>}
        {text("subtitle", "p", "studio-cover-subtitle")}
        {text("dedication", "p", "studio-cover-dedication")}
      </div>
      {!small && !isLinenStock && cover.style === "minimal" && <div className="studio-cover-rule" />}
      {!!cover.items?.length && <CoverItemsLayer items={cover.items} images={images} editing={editing} flow={flow} language={language} />}
    </div>
  );
}

/** Single book shown with faux-3D depth: spine shade, page-block edge and a floor shadow. Visual mockup only. */
export function StudioCoverDisplay({ cover, images, binding, coverStock, linen, palette, back = false, editing, spine, flow, language }: {
  flow?: BookFlow | undefined; language?: TextLanguage | undefined;
  /** The spine wording and colours, drawn down the spine edge of the book. Missing or empty = no spine label. */
  spine?: { label: string; className: string; style?: React.CSSProperties | undefined } | undefined;
  cover: StudioCover; images: Record<string, RenderImage>; binding: "hardcover" | "softcover" | "linen"; coverStock?: StudioDesign["coverStock"] | undefined; linen?: LinenConfig | undefined; palette?: StudioPalette | undefined; back?: boolean; editing?: CoverEditing | undefined;
}) {
  const isLinenStock = (coverStock === "linen" || binding === "linen") && !!linen;
  const linenSpec = isLinenStock ? getLinenColour(linen.colour) : undefined;
  const materialBinding = coverStock === "linen" || binding === "linen" ? "hardcover" : binding;
  const boardEdgeColour = isLinenStock && linenSpec
    ? linenSpec.boardBevel
    : palette?.cover
      ? `color-mix(in oklab, ${palette.cover} 74%, #1a1410)`
      : cover.colour !== "template"
        ? `color-mix(in oklab, var(--studio-${cover.colour}) 74%, #1a1410)`
        : undefined;
  return (
    <div
      data-material-binding={materialBinding}
      className={cn("studio-book-3d", back && "studio-book-3d-back")}
      style={boardEdgeColour ? ({ "--book-board": boardEdgeColour } as React.CSSProperties) : undefined}
    >
      <div className="studio-book-3d-inner">
        <span aria-hidden="true" className="studio-book-depth studio-book-backboard pointer-events-none" />
        <span aria-hidden="true" className="studio-book-depth studio-book-pages pointer-events-none" />
        <span aria-hidden="true" className="studio-book-depth studio-book-pages-bottom pointer-events-none" />
        <StudioCoverView cover={cover} images={images} binding={binding} coverStock={coverStock} linen={linen} isBack={back} palette={palette} editing={editing} flow={flow} language={language} />
        <span aria-hidden="true" className="studio-book-depth studio-book-hinge pointer-events-none" />
        <span aria-hidden="true" className="studio-book-depth studio-book-sheen pointer-events-none" />
        {spine?.label && <div aria-hidden="true" className={cn("studio-spine3d", back ? "studio-spine3d-back" : "studio-spine3d-front", spine.className)} style={spine.style}><span>{spine.label}</span></div>}
      </div>
    </div>
  );
}

const PAGE_COLOURS = /^(ivory|terracotta|sage|ink|rose)$/;
export const pageLineColour = (c: string): string => c === "gold" ? "var(--gold)" : PAGE_COLOURS.test(c) ? `var(--studio-${c})` : isSafeCssColour(c) ? c : "currentColor";

export function StudioPageView({ page, images, selectedSlot, onSlotSelect, onSlotAction, onCropChange, onTextClick, onEmptyClick, photoMode, onPhotoChange, interactive = false, palette, font = "serif", itemEditing, pageNumber, spreadHalf, flow, language }: {
  /** Flowed lines of the magazine text frames in the book, and the book language (see useBookFlow). */
  flow?: BookFlow | undefined; language?: TextLanguage | undefined;
  /** This page's half of a picture that runs across the fold (see spreadHalf in spread.ts). Drawn above the photos and below the page's own text and clip art. */
  spreadHalf?: SpreadHalf | undefined;
  /** Printed page number for this page (see pageNumberFor), or none. */
  pageNumber?: { label: string; side: "left" | "right" | "centre" } | null | undefined;
  palette?: StudioPalette | undefined; font?: "serif" | "sans";
  /** Selection and change handlers for clip art on this page. */
  itemEditing?: CoverEditing | undefined;
  page: BookPageData; images: Record<string, RenderImage>; selectedSlot?: number | null;
  onSlotAction?: ((index: number, action: import("./PhotoFrameActions").FrameAction) => void) | undefined;
  onSlotSelect?: (index: number) => void; onCropChange?: (index: number, crop: { x: number; y: number; zoom: number }) => void;
  photoMode?: PhotoEditMode; onPhotoChange?: (index: number, value: PhotoTransform) => void;
  onTextClick?: () => void; interactive?: boolean;
  onEmptyClick?: (point: { x: number; y: number }) => void;
}) {
  const aspect = usePageAspect();
  const template = palette ? paletteTemplate(palette, font) : studioTemplate;
  const paper = resolvePageBackground(page.background, palette);
  // Default text turns light on a dark page, so a caption never disappears into its background.
  const lightText = paper && readableItemColour(pageBackgroundColour(page, palette)) === "ivory";
  const themed = paper ? { ...template, theme: { ...template.theme, paper, ...(lightText ? { ink: "var(--studio-paper)" } : {}) } } : template;
  const book = <BookPage page={page} template={themed} images={images} aspect={aspect} interactive={interactive} selectedSlot={selectedSlot} onSlotSelect={onSlotSelect} onSlotAction={onSlotAction} onCropChange={onCropChange} onTextClick={onTextClick} onEmptyClick={onEmptyClick} photoMode={photoMode} onPhotoChange={onPhotoChange} />;
  const kit = kitOf(palette);
  if (!kit && !page.items?.length && !pageNumber && !page.border && !spreadHalf) return book;
  // The wrapper is its own size container so text boxes (sized in cqw) scale with the page, as they do on the cover.
  return <div className={cn("relative", kit && `nmb-kit nmb-kit-tex-${kit.texture}`)} style={{ containerType: "inline-size", color: themed.theme.ink }}>{book}
    {kit && page.kit && <KitArt kit={kit} role={page.kit} edited={page.kitArtEdited} />}
    {spreadHalf && <div data-spread-half={spreadHalf.side} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden" style={spreadHalf.clipFoldPct ? { clipPath: spreadHalf.side === "left" ? `inset(0 ${spreadHalf.clipFoldPct}% 0 0)` : `inset(0 0 0 ${spreadHalf.clipFoldPct}%)` } : undefined}><CoverItemsLayer items={spreadHalf.items} images={images} scope="Page" flow={flow} language={language} /></div>}
    {!!page.items?.length && <CoverItemsLayer items={page.items} images={images} editing={itemEditing} scope="Page" flow={flow} language={language} />}
    {page.border && <div data-page-border aria-hidden="true" className="pointer-events-none absolute z-10" style={{ inset: `${page.border.inset}%`, border: `${page.border.width}cqw solid ${pageLineColour(page.border.colour)}` }} />}
    {pageNumber && <span data-page-number={pageNumber.side} aria-hidden="true" className="pointer-events-none absolute z-10 font-sans tabular-nums" style={{ bottom: "1.7cqw", fontSize: "2.3cqw", letterSpacing: "0.12em", opacity: 0.6, ...(pageNumber.side === "left" ? { left: "7cqw" } : pageNumber.side === "right" ? { right: "7cqw" } : { left: "50%", transform: "translateX(-50%)" }) }}>{pageNumber.label}</span>}
  </div>;
}
