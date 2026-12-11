import type { FrameAction } from "./PhotoFrameActions";
import { flatPoint, flatRect } from "@/lib/book/table-plane";
import type { CSSProperties } from "react";
import { PhotoElement, type PhotoEditMode, type PhotoTransform } from "./PhotoElement";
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
  ivory: "var(--studio-paper)",
};
/** Caption size as a multiplier of the layout's base caption size. */
const CAPTION_SIZES = { small: 0.8, medium: 1, large: 1.35 } as const;

// Book renderer. Colours come from the template (printed content), so they are
// applied as inline styles; all sizes scale with the page via container units.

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
  onSlotAction?: ((index: number, action: FrameAction) => void) | undefined;
  onSlotSelect?: ((index: number) => void) | undefined;
  onCropChange?: ((index: number, crop: Crop) => void) | undefined;
  photoMode?: PhotoEditMode | undefined;
  onPhotoChange?: ((index: number, value: PhotoTransform) => void) | undefined;
  onTextClick?: (() => void) | undefined;
  onEmptyClick?: ((point: { x: number; y: number }) => void) | undefined;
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
  onSlotAction,
  onCropChange,
  photoMode,
  onPhotoChange,
  onTextClick,
  onEmptyClick,
  className,
}: PageProps) {
  const layout = getLayout(page.layoutId);
  const t = template.theme;
  const isTextPage = layout.slots.length === 0;
  const textBox = page.textRect ? { ...page.textRect, align: page.textRect.align ?? ("center" as const) } : layout.text;
  return (
    <div
      className={cn("book-page w-full", className)}
      style={{ aspectRatio: String(aspect), background: t.paper, color: t.ink }}
      onClick={interactive && onEmptyClick ? e => { if (e.target !== e.currentTarget) return; const r = flatRect(e.currentTarget), at = flatPoint(e.currentTarget, e.clientX, e.clientY); onEmptyClick({ x: (at.x - r.left) / r.width * 100, y: (at.y - r.top) / r.height * 100 }); } : undefined}
    >
      {Array.from({ length: Math.max(layout.slots.length, page.slots.length) }, (_, i) => {
        const rect = layout.slots[i];
        const slot = page.slots[i] ?? { imageId: null, crop: { zoom: 1, x: 50, y: 50 } };
        if (slot.hidden) return null;
        const baseFrame = slot.frame ?? (rect ? { ...rect, rotation: 0, layer: i } : undefined);
        if (!baseFrame) return null;
        const frame = page.photoBorder && !baseFrame.border ? { ...baseFrame, border: page.photoBorder } : baseFrame;
        return (
          <PhotoElement
            key={i}
            image={slot.imageId ? images[slot.imageId] : undefined}
            crop={slot.crop}
            frame={frame}
            mode={photoMode}
            label={slot.imageId ? "Photo slot" : "Empty photo slot"}
            interactive={interactive}
            selected={selectedSlot === i}
            onSelect={() => onSlotSelect?.(i)}
            onAction={onSlotAction ? (action) => onSlotAction(i, action) : undefined}
            onChange={onPhotoChange ? (value) => onPhotoChange(i, value) : onCropChange ? (value) => onCropChange(i, value.crop) : undefined}
            placeholderColor={`color-mix(in oklab, ${t.ink} 7%, ${t.paper})`}
          />
        );
      })}
      {textBox && (
        <div
          onClick={interactive ? e => { e.stopPropagation(); onTextClick?.(); } : undefined}
          className={cn(
            "absolute flex items-center justify-center overflow-hidden px-[2cqw]",
            interactive && "cursor-text",
          )}
          style={{ ...rectStyle(textBox), textAlign: page.textStyle?.align ?? textBox.align }}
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

/** Legacy cover renderer also uses the shared photo surface. */
function SlotView({ style, image, crop, interactive, selected, onSelect, onCropChange, placeholderColor }: { style: CSSProperties; image?: RenderImage | undefined; crop: Crop; interactive?: boolean | undefined; selected?: boolean | undefined; onSelect?: (() => void) | undefined; onCropChange?: ((crop: Crop) => void) | undefined; placeholderColor: string }) {
  const percent = (v: CSSProperties["width"]) => parseFloat(String(v ?? 0));
  return <PhotoElement frame={{ x: percent(style.left), y: percent(style.top), w: percent(style.width), h: percent(style.height), rotation: 0 }} style={style} image={image} crop={crop} interactive={interactive} selected={selected} mode="crop" onSelect={onSelect} onChange={onCropChange ? value => onCropChange(value.crop) : undefined} label="Photo slot" placeholderColor={placeholderColor} />;
}
