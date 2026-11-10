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

export function StudioCoverView({ cover, images, binding, small = false, palette }: {
  cover: StudioCover; images: Record<string, RenderImage>; binding: "hardcover" | "softcover"; small?: boolean; palette?: StudioPalette | undefined;
}) {
  const vars = palette ? ({ "--tpl-cover": palette.cover, "--tpl-cover-text": palette.coverText } as React.CSSProperties) : undefined;
  const image = cover.imageId ? images[cover.imageId] : undefined;
  const Motif = cover.style in coverMotifs ? coverMotifs[cover.style as keyof typeof coverMotifs] : undefined;
  return (
    <div className={cn("studio-cover book-page aspect-square w-full", `studio-colour-${cover.colour}`, `studio-style-${cover.style}`, `studio-text-${cover.textColour}`, binding === "hardcover" && "studio-hardcover")} style={vars}>
      {image && cover.style !== "minimal" && <img src={image.url} alt="Cover photograph" draggable={false} className="studio-cover-photo" />}
      {Motif && <div className="studio-cover-ornament" aria-hidden="true"><Motif strokeWidth={1.3} /></div>}
      <div className={cn("studio-cover-type", `studio-placement-${cover.placement}`, cover.font === "serif" ? "font-display" : "font-sans")}>
        {cover.date && <p className="studio-cover-date">{cover.date}</p>}
        {cover.title && <h2 className={cn("studio-cover-title", cover.font === "sans" && "font-sans", palette?.italic && cover.font === "serif" && "italic")}>{cover.title}</h2>}
        {cover.subtitle && <p className="studio-cover-subtitle">{cover.subtitle}</p>}
        {cover.dedication && <p className="studio-cover-dedication">{cover.dedication}</p>}
      </div>
      {!small && cover.style === "minimal" && <div className="studio-cover-rule" />}
    </div>
  );
}

/** Single book shown with faux-3D depth: spine shade, page-block edge and a floor shadow. Visual mockup only. */
export function StudioCoverDisplay({ cover, images, binding, palette, back = false }: {
  cover: StudioCover; images: Record<string, RenderImage>; binding: "hardcover" | "softcover"; palette?: StudioPalette | undefined; back?: boolean;
}) {
  return (
    <div className={cn("studio-book-3d", back && "studio-book-3d-back")}>
      <div className="studio-book-3d-inner">
        <StudioCoverView cover={cover} images={images} binding={binding} palette={palette} />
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
  return <BookPage page={page} template={palette ? paletteTemplate(palette, font) : studioTemplate} images={images} aspect={1} interactive={interactive} selectedSlot={selectedSlot} onSlotSelect={onSlotSelect} onCropChange={onCropChange} onTextClick={onTextClick} />;
}