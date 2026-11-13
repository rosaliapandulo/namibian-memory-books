import { useRef, type CSSProperties, type PointerEvent } from "react";
import { ImagePlus } from "lucide-react";
import { getLayout } from "@/lib/book/layouts";
import type { BookPageData, BookTemplate, CaptionColour, CaptionFont, CoverData, Crop, RenderImage } from "@/lib/book/types";
import { cn } from "@/lib/utils";

const CAPTION_FONTS: Record<CaptionFont, string> = {
  serif: "font-display",
  sans: "font-sans",
  script: "font-script",
  playful: "font-playful",
};
const CAPTION_COLOURS: Record<CaptionColour, string> = {
  ink: "var(--studio-dark)",
  terracotta: "var(--studio-terracotta)",
  sage: "var(--studio-sage)",
  rose: "var(--studio-rose)",
  gold: "var(--gold)",
};
/** Caption size as a multiplier of the layout's base caption size. */
const CAPTION_SIZES = { small: 0.8, medium: 1, large: 1.35 } as const;

// Book renderer. Colours come from the template (printed content), so they are
// applied as inline styles; all sizes scale with the page via container units.

interface SlotViewProps {
  image?: RenderImage | undefined;
  crop: Crop;
  selected?: boolean | undefined;
  interactive?: boolean | undefined;
  onSelect?: (() => void) | undefined;
  onCropChange?: ((crop: Crop) => void) | undefined;
  placeholderColor: string;
  style: CSSProperties;
}

function SlotView({
  image,
  crop,
  selected,
  interactive,
  onSelect,
  onCropChange,
  placeholderColor,
  style,
}: SlotViewProps) {
  const drag = useRef<{ x: number; y: number; crop: Crop; w: number; h: number; moved: boolean } | null>(
    null,
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    if (selected && image && onCropChange) {
      const rect = e.currentTarget.getBoundingClientRect();
      drag.current = { x: e.clientX, y: e.clientY, crop, w: rect.width, h: rect.height, moved: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !onCropChange) return;
    const dx = ((e.clientX - d.x) / d.w) * 100;
    const dy = ((e.clientY - d.y) / d.h) * 100;
    if (Math.abs(dx) + Math.abs(dy) > 1) d.moved = true;
    const factor = 1 / d.crop.zoom;
    onCropChange({
      ...d.crop,
      x: Math.max(0, Math.min(100, d.crop.x - dx * factor)),
      y: Math.max(0, Math.min(100, d.crop.y - dy * factor)),
    });
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) onSelect?.();
  };

  return (
    <div
      role={interactive ? "button" : undefined}
      aria-label={interactive ? (image ? "Photo slot" : "Empty photo slot") : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={interactive && !(selected && image && onCropChange) ? onSelect : undefined}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelect?.();
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={selected && image && onCropChange ? onPointerUp : undefined}
      className={cn(
        "absolute overflow-hidden",
        interactive && "cursor-pointer",
        selected && image && "cursor-grab touch-none active:cursor-grabbing",
      )}
      style={{ ...style, background: image ? undefined : placeholderColor }}
    >
      {image ? (
        <img
          src={image.url}
          alt=""
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-cover"
          style={{
            objectPosition: `${crop.x}% ${crop.y}%`,
            transform: `scale(${crop.zoom})`,
            transformOrigin: `${crop.x}% ${crop.y}%`,
          }}
        />
      ) : (
        interactive && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-muted-foreground">
            <ImagePlus className="h-[12cqw] max-h-10 w-[12cqw] max-w-10 opacity-60" />
            <span className="text-[3.2cqw] opacity-70">Add photo</span>
          </div>
        )
      )}
      {selected && (
        <div className="pointer-events-none absolute inset-0 ring-[3px] ring-inset ring-primary" />
      )}
    </div>
  );
}

function rectStyle(r: { x: number; y: number; w: number; h: number }): CSSProperties {
  return { left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%` };
}

interface PageProps {
  page: BookPageData;
  template: BookTemplate;
  images: Record<string, RenderImage>;
  aspect: number;
  interactive?: boolean;
  selectedSlot?: number | null | undefined;
  onSlotSelect?: ((index: number) => void) | undefined;
  onCropChange?: ((index: number, crop: Crop) => void) | undefined;
  onTextClick?: (() => void) | undefined;
  className?: string;
}

export function BookPage({
  page,
  template,
  images,
  aspect,
  interactive,
  selectedSlot,
  onSlotSelect,
  onCropChange,
  onTextClick,
  className,
}: PageProps) {
  const layout = getLayout(page.layoutId);
  const t = template.theme;
  const isTextPage = layout.slots.length === 0;
  return (
    <div
      className={cn("book-page w-full", className)}
      style={{ aspectRatio: String(aspect), background: t.paper, color: t.ink }}
    >
      {layout.slots.map((rect, i) => {
        const slot = page.slots[i] ?? { imageId: null, crop: { zoom: 1, x: 50, y: 50 } };
        return (
          <SlotView
            key={i}
            image={slot.imageId ? images[slot.imageId] : undefined}
            crop={slot.crop}
            interactive={interactive}
            selected={selectedSlot === i}
            onSelect={() => onSlotSelect?.(i)}
            onCropChange={onCropChange ? (c) => onCropChange(i, c) : undefined}
            placeholderColor={`color-mix(in oklab, ${t.ink} 7%, ${t.paper})`}
            style={rectStyle(rect)}
          />
        );
      })}
      {layout.text && (
        <div
          onClick={interactive ? onTextClick : undefined}
          className={cn(
            "absolute flex items-center justify-center overflow-hidden px-[2cqw]",
            interactive && "cursor-text",
          )}
          style={{ ...rectStyle(layout.text), textAlign: page.textStyle?.align ?? layout.text.align }}
        >
          {page.text ? (
            <p
              className={cn(
                "w-full whitespace-pre-line leading-snug",
                page.textStyle ? CAPTION_FONTS[page.textStyle.font] : t.headingFont === "serif" ? "font-display" : "font-sans",
                isTextPage && !page.textStyle && t.italicTitles && "italic",
              )}
              style={{
                fontSize: `${(isTextPage ? 6.5 : 3.6) * CAPTION_SIZES[page.textStyle?.size ?? "medium"]}cqw`,
                color: page.textStyle ? CAPTION_COLOURS[page.textStyle.colour] : undefined,
              }}
            >
              {page.text}
            </p>
          ) : (
            interactive && (
              <span className="text-[3.2cqw] opacity-40">
                {isTextPage ? "Tap to add your words" : "Tap to add a caption"}
              </span>
            )
          )}
        </div>
      )}
    </div>
  );
}

interface CoverProps {
  cover: CoverData;
  template: BookTemplate;
  coverType: string;
  images: Record<string, RenderImage>;
  aspect: number;
  interactive?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  onCropChange?: (crop: Crop) => void;
  className?: string | undefined;
}

export function BookCover({
  cover,
  template,
  coverType,
  images,
  aspect,
  interactive,
  selected,
  onSelect,
  onCropChange,
  className,
}: CoverProps) {
  const t = template.theme;
  const image = cover.imageId ? images[cover.imageId] : undefined;
  const linen = coverType === "linen";
  const titleClass = cn(
    "leading-tight",
    t.headingFont === "serif" ? "font-display" : "font-sans uppercase tracking-[0.12em]",
    t.italicTitles && t.headingFont === "serif" && "italic",
  );
  const placeholder = `color-mix(in oklab, ${t.coverInk} 12%, ${t.coverBg})`;

  return (
    <div
      className={cn("book-page w-full shadow-book", className)}
      style={{
        aspectRatio: String(aspect),
        background: t.coverBg,
        color: t.coverInk,
        backgroundImage: linen
          ? "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.04) 0 2px, transparent 2px 4px), repeating-linear-gradient(-45deg, rgb(0 0 0 / 0.04) 0 2px, transparent 2px 4px)"
          : undefined,
      }}
    >
      {linen ? (
        <>
          <SlotView
            image={image}
            crop={cover.crop}
            interactive={interactive}
            selected={selected}
            onSelect={onSelect}
            onCropChange={onCropChange}
            placeholderColor={placeholder}
            style={{
              ...rectStyle({ x: 22, y: 14, w: 56, h: 50 }),
              boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.1)",
            }}
          />
          <div className="absolute inset-x-[10%] bottom-[10%] text-center">
            <h3 className={cn(titleClass, "text-[7cqw]")}>{cover.title}</h3>
            {cover.subtitle && (
              <p className="mt-[1.5cqw] text-[3cqw] uppercase tracking-[0.25em] opacity-80">
                {cover.subtitle}
              </p>
            )}
          </div>
        </>
      ) : (
        <>
          <SlotView
            image={image}
            crop={cover.crop}
            interactive={interactive}
            selected={selected}
            onSelect={onSelect}
            onCropChange={onCropChange}
            placeholderColor={placeholder}
            style={rectStyle({ x: 0, y: 0, w: 100, h: 74 })}
          />
          <div className="absolute inset-x-0 bottom-0 flex h-[26%] flex-col items-center justify-center px-[6%] text-center">
            <h3 className={cn(titleClass, "text-[6.5cqw]")}>{cover.title}</h3>
            {cover.subtitle && (
              <p className="mt-[1cqw] text-[2.8cqw] uppercase tracking-[0.22em] opacity-80">
                {cover.subtitle}
              </p>
            )}
          </div>
        </>
      )}
      {/* spine highlight */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[3%]"
        style={{ background: "linear-gradient(90deg, rgb(0 0 0 / 0.14), transparent)" }}
      />
    </div>
  );
}
