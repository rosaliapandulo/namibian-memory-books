import {
  FOIL_COLOURS,
  LINEN_COVER_STYLES,
  LINEN_SAMPLE_PHOTOS,
  getLinenColour,
  type FoilColourId,
  type LinenColourId,
  type LinenCoverStyle,
} from "@/lib/book/linen";
import { cn } from "@/lib/utils";
import "./linen-hardcover-preview.css";

export interface LinenHardcoverPreviewProps {
  colour: LinenColourId;
  coverStyle: LinenCoverStyle;
  foilColour: FoilColourId;
  foilName: string;
  foilDate: string;
  photoUrl?: string | null;
  photoAlt?: string;
  sizeLabel?: string;
  className?: string;
}

export function LinenHardcoverPreview({
  colour,
  coverStyle,
  foilColour,
  foilName,
  foilDate,
  photoUrl,
  photoAlt = "Cover photograph preview",
  sizeLabel,
  className,
}: LinenHardcoverPreviewProps) {
  const colourSpec = getLinenColour(colour);
  const styleName = LINEN_COVER_STYLES.find((s) => s.id === coverStyle)?.name ?? "Photo window";
  const foilLabel = FOIL_COLOURS.find((f) => f.id === foilColour)?.name ?? "Gold Foil";
  const resolvedPhotoUrl = photoUrl || LINEN_SAMPLE_PHOTOS[0]!.url;

  const foilContent = [foilName.trim(), foilDate.trim()].filter(Boolean).join(" ");
  const summaryParts = [
    `${colourSpec.name} linen hardcover`,
    styleName,
    coverStyle === "foil-imprint" ? foilLabel : null,
    coverStyle === "foil-imprint" ? foilContent || null : photoAlt || null,
    sizeLabel ?? null,
  ].filter(Boolean);

  return (
    <figure className={cn("min-w-0", className)}>
      <div
        className="linen-preview-stage"
        role="img"
        aria-label={summaryParts.join(", ")}
        data-linen-preview
        data-linen-colour={colourSpec.id}
        data-cover-style={coverStyle}
        data-foil-colour={foilColour}
      >
        <div className="linen-preview-shadow" aria-hidden="true" />
        <div
          className="linen-preview-book"
          data-linen-colour={colourSpec.id}
          data-dark-cloth={colourSpec.darkCloth ? "true" : "false"}
          data-cover-style={coverStyle}
          data-foil-colour={foilColour}
        >
          <div className="linen-preview-backboard" aria-hidden="true" />
          <div className="linen-preview-pages" aria-hidden="true" />
          <div className="linen-preview-pages-bottom" aria-hidden="true" />
          <div className="linen-preview-board">
            <div className="linen-preview-spine-groove" aria-hidden="true" />
            {coverStyle === "photo-window" ? (
              <div className="linen-preview-window">
                <div className="linen-preview-window-inner">
                  <img src={resolvedPhotoUrl} alt={photoAlt} decoding="async" />
                </div>
              </div>
            ) : (
              <div className="linen-preview-foil">
                <p className="linen-preview-foil-name">{foilName}</p>
                <p className="linen-preview-foil-date">{foilDate}</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {colourSpec.name} linen · {styleName}
          {coverStyle === "foil-imprint" ? ` · ${foilLabel}` : ""}
        </span>
        {sizeLabel && <span>{sizeLabel}</span>}
      </figcaption>
    </figure>
  );
}
