import { cn } from "@/lib/utils";
import "./cover-finish-preview.css";

export interface CoverFinishPreviewProps {
  cover: "hardcover" | "softcover";
  finish: "gloss" | "matte";
  photoUrl: string;
  photoAlt?: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function CoverFinishPreview({
  cover,
  finish,
  photoUrl,
  photoAlt = "Cover finish preview",
  label,
  compact = false,
  className,
}: CoverFinishPreviewProps) {
  const coverName = cover === "hardcover" ? "Photo Hardcover" : "Softcover";
  const finishName = finish === "gloss" ? "Gloss" : "Matte";

  return (
    <figure className={cn("min-w-0", className)}>
      <div
        className="cover-finish-stage"
        role="img"
        aria-label={`${coverName} in ${finishName} finish`}
        data-cover-finish-preview
        data-cover={cover}
        data-finish={finish}
        data-compact={compact ? "true" : undefined}
      >
        <div className="cover-finish-shadow" aria-hidden="true" />
        <div className="cover-finish-book" data-cover={cover} data-finish={finish}>
          <div className="cover-finish-backboard" aria-hidden="true" />
          <div className="cover-finish-pages" aria-hidden="true" />
          <div className="cover-finish-pages-bottom" aria-hidden="true" />
          <div className="cover-finish-board">
            <img src={photoUrl} alt={photoAlt} decoding="async" className="cover-finish-photo" />
            <div className="cover-finish-hinge" aria-hidden="true" />
            <div className="cover-finish-sheen" aria-hidden="true" />
          </div>
        </div>
      </div>
      {label && (
        <figcaption className="mt-2 text-xs font-medium text-muted-foreground">{label}</figcaption>
      )}
    </figure>
  );
}
