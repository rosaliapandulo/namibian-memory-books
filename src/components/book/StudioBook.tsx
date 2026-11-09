import { BookPage } from "./BookPage";
import type { BookPageData, BookTemplate, RenderImage } from "@/lib/book/types";
import type { StudioCover } from "@/lib/book/studio";
import { cn } from "@/lib/utils";

const studioTemplate: BookTemplate = {
  id: "studio", name: "Studio", occasions: [], description: "", coverTitle: "", coverSubtitle: "", openingText: "", layoutSequence: [],
  theme: { paper: "var(--studio-paper)", ink: "var(--studio-dark)", accent: "var(--primary)", coverBg: "var(--studio-paper)", coverInk: "var(--studio-dark)", headingFont: "serif", italicTitles: false },
};

export function StudioCoverView({ cover, images, binding, small = false }: {
  cover: StudioCover; images: Record<string, RenderImage>; binding: "hardcover" | "softcover"; small?: boolean;
}) {
  const image = cover.imageId ? images[cover.imageId] : undefined;
  return (
    <div className={cn("studio-cover book-page aspect-square w-full", `studio-colour-${cover.colour}`, `studio-style-${cover.style}`, `studio-text-${cover.textColour}`, binding === "hardcover" && "studio-hardcover")}>
      {image && cover.style !== "minimal" && <img src={image.url} alt="Cover photograph" draggable={false} className="studio-cover-photo" />}
      <div className={cn("studio-cover-type", `studio-placement-${cover.placement}`, cover.font === "serif" ? "font-display" : "font-sans")}>
        {cover.date && <p className="studio-cover-date">{cover.date}</p>}
        {cover.title && <h2 className={cn("studio-cover-title", cover.font === "sans" && "font-sans")}>{cover.title}</h2>}
        {cover.subtitle && <p className="studio-cover-subtitle">{cover.subtitle}</p>}
        {cover.dedication && <p className="studio-cover-dedication">{cover.dedication}</p>}
      </div>
      {!small && cover.style === "minimal" && <div className="studio-cover-rule" />}
    </div>
  );
}

export function StudioPageView({ page, images, selectedSlot, onSlotSelect, onCropChange, onTextClick, interactive = false }: {
  page: BookPageData; images: Record<string, RenderImage>; selectedSlot?: number | null;
  onSlotSelect?: (index: number) => void; onCropChange?: (index: number, crop: { x: number; y: number; zoom: number }) => void;
  onTextClick?: () => void; interactive?: boolean;
}) {
  return <BookPage page={page} template={studioTemplate} images={images} aspect={1} interactive={interactive} selectedSlot={selectedSlot} onSlotSelect={onSlotSelect} onCropChange={onCropChange} onTextClick={onTextClick} />;
}