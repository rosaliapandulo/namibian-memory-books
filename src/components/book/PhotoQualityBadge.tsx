import { useId } from "react";
import { Check, ImageOff, TriangleAlert } from "lucide-react";
import { pageQualities, type PhotoQuality, type PhotoSizes, type QualityLevel } from "@/lib/photos/quality";
import type { StudioDesign } from "@/lib/book/studio";
import type { BookPageData } from "@/lib/book/types";
import { cn } from "@/lib/utils";

const LOOK: Record<QualityLevel, { icon: typeof Check; chip: string }> = {
  good: { icon: Check, chip: "border-success/40 bg-background/95 text-success" },
  soft: { icon: TriangleAlert, chip: "border-warning bg-warning text-warning-foreground" },
  poor: { icon: ImageOff, chip: "border-destructive bg-destructive text-destructive-foreground" },
};

/**
 * Says how sharp a photo will print: an icon, a short word and a colour (never colour alone).
 * `interactive` makes it focusable with a 44 px touch target; the plain explanation shows on hover and on focus.
 * Without `interactive` it is a label only (use it inside a button, where the explanation is the tooltip title).
 */
export function PhotoQualityBadge({ quality, interactive = false, compact = false, className }: { quality: PhotoQuality; interactive?: boolean; compact?: boolean; className?: string }) {
  const id = useId();
  const { icon: Icon, chip } = LOOK[quality.level];
  const body = <><Icon aria-hidden="true" className="size-3 shrink-0" /><span>{quality.label}</span></>;
  const base = cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 shadow-sm", compact && "max-w-[calc(100%-0.5rem)] whitespace-normal rounded-md px-1 text-left leading-3", chip);
  if (!interactive) return <span data-quality={quality.level} title={quality.explain} className={cn(base, className)}>{body}</span>;
  return (
    <span className={cn("group/quality relative inline-flex", className)}>
      <button type="button" data-quality={quality.level} aria-describedby={id} className={cn(base, "relative cursor-help before:absolute before:-inset-3 before:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary")}>{body}</button>
      <span id={id} role="tooltip" className="pointer-events-none absolute left-0 top-full z-30 mt-1 hidden w-56 rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs font-normal leading-snug text-popover-foreground shadow-md group-hover/quality:block group-focus-within/quality:block">
        {quality.explain} <span className="text-muted-foreground">About {quality.dpi} dots per inch.</span>
      </span>
    </span>
  );
}

/** Badges for the photos on one page, laid over the page view. Shows only the ones that need attention. Does not block clicks on the page. */
export function PlacedPhotoBadges({ design, page, sizes }: { design: StudioDesign; page: BookPageData; sizes: PhotoSizes }) {
  const problems = pageQualities(design, page, sizes).filter((q) => q.quality.level !== "good");
  if (!problems.length) return null;
  return (
    <div data-photo-quality-layer className="pointer-events-none absolute inset-0 z-20">
      {problems.map((q) => (
        <div key={q.slotIndex ?? q.itemId} className="absolute" style={{ left: `${Math.max(1, Math.min(70, q.frame.x + 1))}%`, top: `${Math.max(1, Math.min(90, q.frame.y + 1))}%` }}>
          <PhotoQualityBadge quality={q.quality} interactive className="pointer-events-auto" />
        </div>
      ))}
    </div>
  );
}
