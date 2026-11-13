import { BookPage } from "./BookPage";
import { Compass, Flower2, GraduationCap, Heart, Sun } from "lucide-react";
import type { BookPageData, BookTemplate, RenderImage } from "@/lib/book/types";
import type { StudioCover, StudioPalette } from "@/lib/book/studio";
import { cn } from "@/lib/utils";

const studioTemplate: BookTemplate = {
  id: "studio", name: "Studio", occasions: [], description: "", coverTitle: "", coverSubtitle: "", openingText: "", layoutSequence: [],
  theme: { paper: "var(--studio-paper)", ink: "var(--studio-dark)", accent: "var(--primary)", coverBg: "var(--studio-paper)", coverInk: "var(--studio-dark)", headingFont: "serif", italicTitles: false },
};

const paletteTemplate = (p: StudioPalette, font: "serif" | "sans"): BookTemplate => ({
  ...studioTemplate, theme: { paper: p.paper, ink: p.ink, accent: p.accent, coverBg: p.cover, coverInk: p.coverText, headingFont: font, italicTitles: p.italic },
});

const coverMotifs = { travel: Compass, family: Heart, wedding: Flower2, namibia: Sun, graduation: GraduationCap };

export type CoverElement = "title" | "subtitle" | "date" | "dedication" | "photo" | "background";
const TEXT_PLACEHOLDERS = { title: "Add a title", subtitle: "Add a subtitle", date: "Add a date", dedication: "Add a dedication" } as const;
type CoverText = keyof typeof TEXT_PLACEHOLDERS;

export type CoverEditing = {
  selected: CoverElement | null;
  onSelect: (el: CoverElement | null) => void;
  onText: (field: CoverText, value: string) => void;
};

export function StudioCoverView({ cover, images, binding, small = false, palette, editing }: {
  cover: StudioCover; images: Record<string, RenderImage>; binding: "hardcover" | "softcover"; small?: boolean; palette?: StudioPalette | undefined; editing?: CoverEditing | undefined;
}) {
  const vars = palette ? ({ "--tpl-cover": palette.cover, "--tpl-cover-text": palette.coverText } as React.CSSProperties) : undefined;
  const image = cover.imageId ? images[cover.imageId] : undefined;
  const crop = cover.crop ?? { x: 50, y: 50, zoom: 1 };
  const photoStyle = { objectPosition: `${crop.x}% ${crop.y}%`, transform: `scale(${crop.zoom})`, transformOrigin: `${crop.x}% ${crop.y}%` };
  const Motif = cover.style in coverMotifs ? coverMotifs[cover.style as keyof typeof coverMotifs] : undefined;
  const pick = (el: CoverElement) => (e: React.SyntheticEvent) => { e.stopPropagation(); editing?.onSelect(el); };
  const text = (field: CoverText, Tag: "h2" | "p", className: string) => {
    const value = cover[field];
    if (!editing) return value ? <Tag className={className}>{value}</Tag> : null;
    const active = editing.selected === field;
    const label = `Cover ${field}`;
    return <Tag className={cn(className, "studio-editable", active && "studio-editable-active", !value && !active && "studio-editable-empty")} onClick={pick(field)}>
      {active ? (field === "dedication"
        ? <textarea autoFocus aria-label={label} className="studio-inline-edit" rows={2} value={value} placeholder={TEXT_PLACEHOLDERS[field]} onChange={(e) => editing.onText(field, e.target.value)} />
        : <input autoFocus aria-label={label} className="studio-inline-edit" value={value} placeholder={TEXT_PLACEHOLDERS[field]} onChange={(e) => editing.onText(field, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") editing.onSelect(null); }} />)
        : <button type="button" className="studio-inline-trigger" aria-label={`Edit ${field}`}>{value || TEXT_PLACEHOLDERS[field]}</button>}
    </Tag>;
  };
  return (
    <div className={cn("studio-cover book-page aspect-square w-full", `studio-colour-${cover.colour}`, `studio-style-${cover.style}`, `studio-text-${cover.textColour}`, binding === "hardcover" && "studio-hardcover",
      editing && "cursor-pointer", editing?.selected === "background" && "studio-editable-bg")} style={vars}
      onClick={editing ? () => editing.onSelect("background") : undefined}>
      {editing && <button type="button" className="sr-only" onClick={pick("background")}>Edit cover background</button>}
      {image && cover.style !== "minimal" && (editing
        ? <button type="button" aria-label="Edit cover photograph" onClick={pick("photo")} className={cn("studio-cover-photo studio-editable p-0", editing.selected === "photo" && "studio-editable-active")}><img src={image.url} alt="Cover photograph" draggable={false} className="size-full object-cover" style={photoStyle} /></button>
        : <div className="studio-cover-photo overflow-hidden"><img src={image.url} alt="Cover photograph" draggable={false} className="size-full object-cover" style={photoStyle} /></div>)}
      {Motif && <div className="studio-cover-ornament" aria-hidden="true"><Motif strokeWidth={1.3} /></div>}
      <div className={cn("studio-cover-type", `studio-placement-${cover.placement}`, cover.font === "serif" ? "font-display" : "font-sans")}>
        {text("date", "p", "studio-cover-date")}
        {text("title", "h2", cn("studio-cover-title", cover.font === "sans" && "font-sans", palette?.italic && cover.font === "serif" && "italic"))}
        {text("subtitle", "p", "studio-cover-subtitle")}
        {text("dedication", "p", "studio-cover-dedication")}
      </div>
      {!small && cover.style === "minimal" && <div className="studio-cover-rule" />}
    </div>
  );
}

/** Single book shown with faux-3D depth: spine shade, page-block edge and a floor shadow. Visual mockup only. */
export function StudioCoverDisplay({ cover, images, binding, palette, back = false, editing }: {
  cover: StudioCover; images: Record<string, RenderImage>; binding: "hardcover" | "softcover"; palette?: StudioPalette | undefined; back?: boolean; editing?: CoverEditing | undefined;
}) {
  return (
    <div className={cn("studio-book-3d", back && "studio-book-3d-back")}>
      <div className="studio-book-3d-inner">
        <StudioCoverView cover={cover} images={images} binding={binding} palette={palette} editing={editing} />
      </div>
    </div>
  );
}

export function StudioPageView({ page, images, selectedSlot, onSlotSelect, onCropChange, onTextClick, interactive = false, palette, font = "serif" }: {
  palette?: StudioPalette | undefined; font?: "serif" | "sans";
  page: BookPageData; images: Record<string, RenderImage>; selectedSlot?: number | null;
  onSlotSelect?: (index: number) => void; onCropChange?: (index: number, crop: { x: number; y: number; zoom: number }) => void;
  onTextClick?: () => void; interactive?: boolean;
}) {
  const template = palette ? paletteTemplate(palette, font) : studioTemplate;
  const themed = page.background ? { ...template, theme: { ...template.theme, paper: `var(--studio-${page.background})` } } : template;
  return <BookPage page={page} template={themed} images={images} aspect={1} interactive={interactive} selectedSlot={selectedSlot} onSlotSelect={onSlotSelect} onCropChange={onCropChange} onTextClick={onTextClick} />;
}