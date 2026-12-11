import { PhotoFrameActions, type FrameAction } from "./PhotoFrameActions";
import { flatPoint, flatRect } from "@/lib/book/table-plane";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ImagePlus, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Crop, PhotoFrame, RenderImage } from "@/lib/book/types";
import { clampPhotoFrame } from "@/lib/book/studio";
import { usePageAspect } from "./page-shape";
import { cn } from "@/lib/utils";

export type PhotoEditMode = "frame" | "crop";
export type PhotoTransform = { frame: PhotoFrame; crop: Crop };
type Point = { x: number; y: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const angle = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
const boundedCrop = (crop: Crop): Crop => ({ zoom: Math.max(1, Math.min(3, crop.zoom)), x: Math.max(0, Math.min(100, crop.x)), y: Math.max(0, Math.min(100, crop.y)) });

/** The frame grown or shrunk about its centre (at least 6 percent on the short side); the caller clamps it. */
const scaleFrame = (frame: PhotoFrame, scale: number): PhotoFrame => {
  const k = Math.max(6 / Math.min(frame.w, frame.h), scale);
  return { ...frame, x: frame.x + frame.w * (1 - k) / 2, y: frame.y + frame.h * (1 - k) / 2, w: frame.w * k, h: frame.h * k };
};

/** One gesture = one saved change/undo step. Originals are never rewritten. */
export function PhotoElement({ image, frame, crop, selected, interactive, mode = "frame", onSelect, onChange, label, placeholderColor, className, style, onAction, clampFrame: clampFrameProp }: {
  /** Keeps a moved, resized or turned frame inside its area. Default: the page. A spread passes its own, which allows the whole pair. */
  clampFrame?: (frame: PhotoFrame) => PhotoFrame;
  image?: RenderImage | undefined; frame: PhotoFrame; crop: Crop; selected?: boolean | undefined;
  interactive?: boolean | undefined; mode?: PhotoEditMode | undefined;
  onSelect?: (() => void) | undefined; onChange?: ((value: PhotoTransform) => void) | undefined;
  onAction?: ((action: FrameAction) => void) | undefined;
  label: string; placeholderColor?: string | undefined; className?: string | undefined; style?: CSSProperties | undefined;
}) {
  const pageAspect = usePageAspect();
  const clampFrame = clampFrameProp ?? ((f: PhotoFrame) => clampPhotoFrame(f, pageAspect));
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<PhotoTransform | null>(null);
  const liveRef = useRef<PhotoTransform | null>(null);
  const points = useRef(new Map<number, Point>());
  const gesture = useRef<{ start: PhotoTransform; first: Point; second?: Point; operation: PhotoEditMode | "resize" | "rotate"; width: number; height: number; center: Point; changed: boolean; settled?: boolean } | null>(null);
  const value = live ?? { frame, crop };
  const show = (next: PhotoTransform) => { liveRef.current = next; setLive(next); };
  const begin = (e: PointerEvent<HTMLElement>, operation: PhotoEditMode | "resize" | "rotate" = mode) => {
    if (!interactive) return;
    e.stopPropagation();
    if (!image) return;
    onSelect?.();
    if (!onChange || (!selected && e.pointerType === "touch")) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    points.current.set(e.pointerId, flatPoint(ref.current ?? e.currentTarget, e.clientX, e.clientY));
    const parent = ref.current?.parentElement ? flatRect(ref.current.parentElement) : undefined;
    const own = ref.current ? flatRect(ref.current) : undefined;
    if (!parent || !own) return;
    const [first, second] = [...points.current.values()];
    if (!first) return;
    gesture.current = { start: liveRef.current ?? { frame, crop }, first, ...(second ? { second } : {}), operation: second ? "crop" : operation, width: parent.width, height: parent.height, center: { x: own.x + own.width / 2, y: own.y + own.height / 2 }, changed: gesture.current?.changed ?? false };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || !points.current.has(e.pointerId)) return;
    e.stopPropagation(); e.preventDefault();
    points.current.set(e.pointerId, flatPoint(ref.current ?? e.currentTarget, e.clientX, e.clientY));
    const [first, second] = [...points.current.values()];
    if (!first) return;
    // One finger left after a pinch: wait until both have lifted so the photo never jumps.
    if (g.settled && !second) return;
    const dx = (first.x - g.first.x) / g.width * 100, dy = (first.y - g.first.y) / g.height * 100;
    if (Math.abs(dx) + Math.abs(dy) < 0.1 && !second) return;
    g.changed = true;
    let next = g.start;
    if (second && g.second) {
      const initial = midpoint(g.first, g.second), current = midpoint(first, second);
      next = { frame: g.start.frame, crop: boundedCrop({ zoom: g.start.crop.zoom * distance(first, second) / Math.max(1, distance(g.first, g.second)), x: g.start.crop.x - (current.x - initial.x) / g.width * 10000 / g.start.frame.w / g.start.crop.zoom, y: g.start.crop.y - (current.y - initial.y) / g.height * 10000 / g.start.frame.h / g.start.crop.zoom }) };
    } else if (g.operation === "frame") next = { ...next, frame: clampFrame({ ...g.start.frame, x: g.start.frame.x + dx, y: g.start.frame.y + dy }) };
    else if (g.operation === "crop") {
      const a = -g.start.frame.rotation * Math.PI / 180;
      const rx = dx * Math.cos(a) - dy * Math.sin(a), ry = dx * Math.sin(a) + dy * Math.cos(a);
      next = { ...next, crop: boundedCrop({ ...g.start.crop, x: g.start.crop.x - rx * 100 / g.start.frame.w / g.start.crop.zoom, y: g.start.crop.y - ry * 100 / g.start.frame.h / g.start.crop.zoom }) };
    } else if (g.operation === "resize") next = { ...next, frame: clampFrame(scaleFrame(g.start.frame, distance(first, g.center) / Math.max(1, distance(g.first, g.center)))) };
    else next = { ...next, frame: clampFrame({ ...g.start.frame, rotation: g.start.frame.rotation + angle(g.center, first) - angle(g.center, g.first) }) };
    show(next);
  };
  /** The system took the touch (a call, an edge swipe): drop the whole gesture and save nothing. */
  const cancel = (e: PointerEvent<HTMLElement>) => {
    e.stopPropagation();
    points.current.clear();
    gesture.current = null; liveRef.current = null; setLive(null);
  };
  const end = (e: PointerEvent<HTMLElement>) => {
    e.stopPropagation();
    points.current.delete(e.pointerId);
    // Complete both pointers together, avoiding an accidental jump after a pinch.
    if (points.current.size) { if (gesture.current) gesture.current.settled = true; return; }
    if (gesture.current?.changed && liveRef.current) onChange?.(liveRef.current);
    gesture.current = null; liveRef.current = null; setLive(null);
  };
  const f = value.frame, c = value.crop;
  // While a photo is being moved, resized or turned, a pale copy stays where it started so people see where it came from.
  const moved = live !== null && mode === "frame" && (live.frame.x !== frame.x || live.frame.y !== frame.y || live.frame.w !== frame.w || live.frame.h !== frame.h || live.frame.rotation !== frame.rotation);
  const content = (own: PhotoTransform, ghost: boolean) => <div className={cn("studio-photo-content size-full overflow-hidden", own.frame.border && `studio-item-border-${own.frame.border}`)} style={{ background: image ? undefined : placeholderColor }}>
    {image ? <img src={image.url} alt="" draggable={false} className="pointer-events-none size-full select-none object-cover" style={{ objectPosition: `${own.crop.x}% ${own.crop.y}%`, transform: `scale(${own.crop.zoom})`, transformOrigin: `${own.crop.x}% ${own.crop.y}%` }} />
      : interactive && !ghost && <div className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground"><ImagePlus className="h-[12cqw] max-h-10 w-[12cqw] max-w-10 opacity-60" /><span className="text-[3.2cqw] opacity-70">Add photo</span></div>}
  </div>;
  const ghost = moved && image && <div aria-hidden="true" data-drag-ghost className={cn("absolute studio-photo-element studio-drag-ghost", className)} style={{ ...style, left: `${frame.x}%`, top: `${frame.y}%`, width: `${frame.w}%`, height: `${frame.h}%`, transform: `rotate(${frame.rotation}deg)`, zIndex: frame.layer ?? undefined }}>{content({ frame, crop }, true)}</div>;
  const element = <div ref={ref} role={interactive ? "button" : undefined} tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? label : undefined} aria-pressed={interactive ? !!selected : undefined}
      className={cn("absolute studio-photo-element", className, interactive && "pointer-events-auto cursor-pointer", selected && "studio-photo-selected touch-none")}
      style={{ ...style, left: `${f.x}%`, top: `${f.y}%`, width: `${f.w}%`, height: `${f.h}%`, transform: `rotate(${f.rotation}deg)`, zIndex: f.layer ?? undefined }}
      onClick={e => { e.stopPropagation(); onSelect?.(); }} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect?.(); } }}
      onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel}>
      {content(value, false)}
      {selected && image && onChange && mode === "frame" && <>
        {/* Listed first so that on a very small photo the corner handles stay on top of it. */}
        <Button variant="ghost" size="icon-sm" aria-label="Rotate photo" title="Rotate photo" className="studio-photo-handle studio-photo-rotate" onPointerDown={e => begin(e, "rotate")} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onClick={e => e.stopPropagation()}><RotateCw /></Button>
        {(["nw", "ne", "sw", "se"] as const).map(corner => <Button key={corner} variant="ghost" size="icon-sm" aria-label={`Resize photo ${corner}`} title="Resize photo" className={`studio-photo-handle studio-photo-${corner}`} onPointerDown={e => begin(e, "resize")} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onClick={e => e.stopPropagation()} />)}
      </>}
    </div>;
  return <>{ghost}{interactive && onAction && mode === "frame" ? <PhotoFrameActions selected={!!selected && !moved} filled={!!image} x={f.x} y={f.y} w={f.w} onAction={onAction}>{element}</PhotoFrameActions> : element}</>;
}
