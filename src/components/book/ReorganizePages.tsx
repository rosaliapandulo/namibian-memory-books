import { localUuid } from "@/lib/local-uuid";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Copy, GripHorizontal, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { StudioPageView } from "./StudioBook";
import { useBookFlow } from "./useBookFlow";
import { moveItem } from "@/lib/book/local-draft";
import { spreadHalf } from "@/lib/book/spread";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { cn } from "@/lib/utils";
import { passedThreshold } from "@/lib/prefs/rail";

type DropTarget = { id: string; side: "before" | "after" };
type PageDrag = {
  id: string;
  pointer: number;
  grip: HTMLElement;
  originX: number;
  originY: number;
  x: number;
  y: number;
  active: boolean;
  frame?: number;
};

type Props = {
  design: StudioDesign;
  images: Record<string, RenderImage>;
  onChange: (pages: StudioDesign["pages"]) => void;
  onOpenPage: (index: number) => void;
  onClose: () => void;
  activePageId?: string | undefined;
};

/**
 * Full-screen overview of every interior page, laid out as spreads.
 * Drag a grip to an insertion edge, or tap/activate one thumbnail and then another
 * to move it without dragging. Only a completed move changes the book.
 */
export function ReorganizePages({ design, images, onChange, onOpenPage, onClose, activePageId }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const deletingRef = useRef(deleting);
  deletingRef.current = deleting;
  const pageGrid = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useRef<PageDrag | null>(null);
  const focusMoved = useRef<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const [moveNotice, setMoveNotice] = useState("");
  const pages = design.pages;

  const findPage = (pageNumber: number) => {
    if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > pages.length) return;
    const target = pageGrid.current?.querySelector<HTMLButtonElement>(`[data-page-number="${pageNumber}"]`);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "center" });
  };
  const flow = useBookFlow(design);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= pages.length || from === to) return;
    onChange(moveItem(pages, from, to));
    setPicked(null);
    setMoveNotice(`Page ${from + 1} moved to position ${to + 1}.`);
  };

  const locateDrop = (d: PageDrag): DropTarget | null => {
    const tile = document.elementFromPoint?.(d.x, d.y)?.closest<HTMLElement>("[data-reorder-page]");
    const id = tile?.dataset["reorderPage"];
    if (!tile || !id || id === d.id || !pageGrid.current?.contains(tile)) return null;
    const bounds = tile.getBoundingClientRect();
    const isLeft = d.x < bounds.left + bounds.width / 2;
    const isRtl = getComputedStyle(tile).direction === "rtl";
    return { id, side: isLeft !== isRtl ? "before" : "after" };
  };

  const showDrop = (d: PageDrag) => {
    const next = locateDrop(d);
    setDropTarget((last) => last?.id === next?.id && last?.side === next?.side ? last : next);
  };

  const trackEdge = (d: PageDrag) => {
    if (drag.current !== d) return;
    const viewport = scroller.current;
    if (!viewport) return;
    const bounds = viewport.getBoundingClientRect();
    const edge = Math.min(64, bounds.height / 4);
    const delta = d.y < bounds.top + edge ? d.y - bounds.top - edge
      : d.y > bounds.bottom - edge ? d.y - bounds.bottom + edge : 0;
    if (delta && d.x >= bounds.left && d.x <= bounds.right) {
      viewport.scrollTop += Math.max(-15, Math.min(15, delta / 4));
      showDrop(d);
    }
    d.frame = requestAnimationFrame(() => trackEdge(d));
  };

  const releaseDrag = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (d.frame !== undefined) cancelAnimationFrame(d.frame);
    try { d.grip.releasePointerCapture(d.pointer); } catch { /* already released */ }
  };

  const clearDrag = () => {
    releaseDrag();
    setDraggingId(null);
    setDropTarget(null);
  };

  const escape = useRef(() => {});
  escape.current = () => {
    if (picked === null) return onClose();
    setPicked(null);
    setMoveNotice("");
  };

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || deletingRef.current !== null) return;
      event.preventDefault();
      event.stopPropagation();
      if (!drag.current) return escape.current();
      clearDrag();
      setMoveNotice("Drag cancelled.");
    };
    window.addEventListener("keydown", cancel, true);
    return () => {
      window.removeEventListener("keydown", cancel, true);
      releaseDrag();
    };
    // Only stable state setters and refs are used by the listener.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (!focusMoved.current) return;
    const id = focusMoved.current;
    focusMoved.current = null;
    const tile = Array.from(pageGrid.current?.querySelectorAll<HTMLElement>("[data-reorder-page]") ?? [])
      .find((node) => node.dataset["reorderPage"] === id);
    tile?.querySelector<HTMLElement>("[data-page-number]")?.focus({ preventScroll: true });
  }, [pages]);

  const startDrag = (event: PointerEvent<HTMLElement>, id: string) => {
    if (event.button !== 0 || drag.current) return;
    event.preventDefault();
    const { currentTarget: grip, pointerId, clientX: x, clientY: y } = event;
    drag.current = { id, grip, pointer: pointerId, originX: x, originY: y, x, y, active: false };
    try { grip.setPointerCapture(pointerId); } catch { /* no active pointer */ }
  };

  const followDrag = (event: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.pointer !== event.pointerId) return;
    d.x = event.clientX;
    d.y = event.clientY;
    if (!d.active) {
      if (!passedThreshold(d.x - d.originX, d.y - d.originY)) return;
      d.active = true;
      setDraggingId(d.id);
      setPicked(null);
      setMoveNotice("");
      d.frame = requestAnimationFrame(() => trackEdge(d));
    }
    showDrop(d);
  };

  const finishDrag = (event: PointerEvent<HTMLElement>, commit: boolean) => {
    const d = drag.current;
    if (!d || d.pointer !== event.pointerId) return;
    d.x = event.clientX;
    d.y = event.clientY;
    const target = commit && d.active ? locateDrop(d) : null;
    clearDrag();
    if (!target) return;
    const from = pages.findIndex((page) => page.id === d.id);
    const at = pages.findIndex((page) => page.id === target.id);
    if (from < 0 || at < 0) return;
    // Convert an insertion edge in the original order into the index after removing the source.
    const to = at + (target.side === "after" ? 1 : 0) - (from < at ? 1 : 0);
    if (from === to) return;
    focusMoved.current = d.id;
    move(from, to);
  };
  const duplicate = (i: number) => {
    const src = pages[i];
    if (!src) return;
    const copy = { ...structuredClone(src), id: localUuid() };
    const next = [...pages];
    next.splice(i + 1, 0, copy);
    onChange(next);
  };
  const remove = (i: number) => {
    if (pages.length <= 1) return;
    onChange(pages.filter((_, j) => j !== i));
    setPicked(null);
  };

  const spreads: number[][] = [];
  for (let i = 0; i < pages.length; i += 2) spreads.push(i + 1 < pages.length ? [i, i + 1] : [i]);

  return (
    <div className="studio-reorganize fixed inset-0 z-50 flex flex-col bg-background" role="dialog" aria-modal="true" aria-label="Reorganize pages">
      <header className="studio-reorganize-bar flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-card px-4 py-2">
        <h2 className="font-display text-2xl leading-tight">Reorganize pages</h2>
        <span className="text-xs text-muted-foreground">{pages.length} pages</span>
        <p role="status" className="order-last basis-full text-sm text-muted-foreground md:order-none md:basis-auto">
          {draggingId
            ? dropTarget ? `Drop ${dropTarget.side} page ${pages.findIndex((page) => page.id === dropTarget.id) + 1}.` : "Drag to the edge of a page to place it."
            : picked === null
              ? moveNotice || "Drag a grip to reorder, or select a page and then its destination."
              : `Page ${picked + 1} picked up. Select its destination, or select it again to cancel.`}
        </p>
        {pages.length >= 8 && (
          <form
            className="order-1 flex w-full items-center gap-1.5 md:order-none md:w-auto"
            onSubmit={(event) => {
              event.preventDefault();
              const pageNumber = Number(new FormData(event.currentTarget).get("pageNumber"));
              findPage(pageNumber);
            }}
          >
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span>Find page</span>
              <select name="pageNumber" className="min-h-11 rounded-sm border border-input bg-card px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {pages.map((page, i) => <option key={page.id} value={i + 1}>{i + 1}</option>)}
              </select>
            </label>
            <Button type="submit" variant="outline" size="sm" className="min-h-11">Go</Button>
          </form>
        )}
        <Button className="ml-auto min-h-11" onClick={onClose}><X />Done</Button>
      </header>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto bg-studio-canvas p-4 md:p-8">
        <div ref={pageGrid} className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {spreads.map((spread) => (
            <div key={spread.join("-")} className="studio-open-book studio-reorganize-spread" style={{ gridTemplateColumns: spread.length === 1 ? "1fr 1fr" : undefined }}>
              {spread.map((i) => {
                const page = pages[i]!;
                const isPicked = picked === i;
                return (
                  <div key={page.id} data-reorder-page={page.id} data-editor-current={page.id === activePageId || undefined} className={cn("group relative min-w-0", isPicked && "z-10 ring-4 ring-primary")}>
                    <button
                      type="button"
                      data-page-number={i + 1}
                      className={cn("block w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", draggingId === page.id && "opacity-45", picked !== null && !isPicked && "hover:ring-2 hover:ring-inset hover:ring-primary")}
                      aria-label={isPicked ? `Put page ${i + 1} back` : picked === null ? `Pick up page ${i + 1}` : `Move page ${picked + 1} here, to page ${i + 1}`}
                      onClick={() => { setMoveNotice(""); if (picked === null) setPicked(i); else if (isPicked) setPicked(null); else move(picked, i); }}
                      onDoubleClick={() => onOpenPage(i)}
                    >
                      <div className="pointer-events-none">
                        <StudioPageView palette={design.palette} flow={flow} language={design.language} font={design.front.font} page={page} images={images} spreadHalf={spreadHalf({ pages }, i)} />
                      </div>
                    </button>
                    {pages.length > 1 && (
                      <span
                        aria-hidden="true"
                        title="Drag to reorder"
                        data-page-grip
                        onPointerDown={(event) => startDrag(event, page.id)}
                        onPointerMove={followDrag}
                        onPointerUp={(event) => finishDrag(event, true)}
                        onPointerCancel={(event) => finishDrag(event, false)}
                        onLostPointerCapture={(event) => finishDrag(event, false)}
                        className="absolute start-1 top-1 z-20 grid size-9 touch-none cursor-grab select-none place-items-center rounded-md border border-border bg-card text-foreground shadow-sm hover:bg-secondary active:cursor-grabbing [@media(pointer:coarse)]:size-11"
                      >
                        <GripHorizontal className="size-4" />
                      </span>
                    )}
                    {dropTarget?.id === page.id && (
                      <span aria-hidden="true" data-reorder-drop={dropTarget.side} className={cn("pointer-events-none absolute inset-y-0 z-30 w-1 rounded-full bg-primary ring-2 ring-card", dropTarget.side === "before" ? "start-0" : "end-0")} />
                    )}
                    <div className="studio-reorganize-actions absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-1 bg-background/95 px-1 py-0.5">
                      <Button type="button" size="icon-sm" variant="ghost" className="studio-reorganize-page-number tabular-nums" aria-label={`Open page ${i + 1} in editor`} aria-current={page.id === activePageId ? "page" : undefined} onClick={() => onOpenPage(i)}>{i + 1}</Button>
                      <div className="flex">
                        <Button size="icon-sm" variant="ghost" aria-label={`Move page ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowLeft /></Button>
                        <Button size="icon-sm" variant="ghost" aria-label={`Move page ${i + 1} later`} disabled={i === pages.length - 1} onClick={() => move(i, i + 1)}><ArrowRight /></Button>
                        <Button size="icon-sm" variant="ghost" aria-label={`Duplicate page ${i + 1}`} onClick={() => duplicate(i)}><Copy /></Button>
                        <Button size="icon-sm" variant="ghost" aria-label={`Delete page ${i + 1}`} disabled={pages.length <= 1} onClick={() => setDeleting(i)}><Trash2 /></Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <AlertDialog open={deleting !== null} onOpenChange={(open) => { if (!open) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete page {(deleting ?? 0) + 1}?</AlertDialogTitle>
            <AlertDialogDescription>
              The page is taken out of the book, along with the photo placements, words, and clip art on it. Your photos stay in your photo list. You can press Undo in the editor to bring the page back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep the page</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleting !== null) remove(deleting); setDeleting(null); }}>Delete page {(deleting ?? 0) + 1}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
