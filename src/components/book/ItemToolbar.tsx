import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react";
import { placeToolbar, type Box, type ToolbarPlace } from "@/lib/book/item-toolbar";
import { cn } from "@/lib/utils";

const boxOf = (r: DOMRect): Box => ({ left: r.left, top: r.top, width: r.width, height: r.height });

/**
 * Quick tools next to the selected clip art, text box or free photo: Delete, Duplicate, Bring forward, Send backward.
 * It is drawn at the item (fixed on screen), kept inside the book area and above the phone sheet, and moves below or
 * above the item so it never covers the item's own handles. The full controls stay in the tool panel.
 */
export function ItemToolbar({ anchorSelector, hasTurnHandle, phone, sheet, canForward, canBackward, onDelete, onDuplicate, onForward, onBackward }: {
  /** CSS selector of the selected item on screen. */
  anchorSelector: string;
  /** A photo has a turn handle above it on a wide screen, so the toolbar keeps more room on that side. */
  hasTurnHandle: boolean;
  phone: boolean;
  /** The bottom sheet of the phone editor; the toolbar stays above it while it is open. */
  sheet: HTMLElement | null;
  canForward: boolean; canBackward: boolean;
  onDelete: () => void; onDuplicate: () => void; onForward: () => void; onBackward: () => void;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<ToolbarPlace | null>(null);
  const [held, setHeld] = useState(false);
  const frame = useRef(0);

  const measure = useCallback(() => {
    const anchor = document.querySelector<HTMLElement>(anchorSelector);
    const canvas = document.getElementById("studio-canvas");
    const bar = barRef.current;
    if (!anchor || !canvas || !bar) { setPlace((p) => (p === null ? p : null)); return; }
    const c = canvas.getBoundingClientRect();
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const sheetTop = phone && sheet && sheet.dataset["sheet"] !== "closed" ? sheet.getBoundingClientRect().top : vh;
    // On a phone the book block is short, so the toolbar may use the room below it, down to the sheet.
    const top = Math.max(c.top, 0), bottom = Math.min(phone ? Number.POSITIVE_INFINITY : c.bottom, vh, sheetTop);
    const area: Box = { left: Math.max(c.left, 0), top, width: Math.min(c.width, window.innerWidth - Math.max(c.left, 0)), height: Math.max(0, bottom - top) };
    const gap = phone ? 30 : 28;
    const next = placeToolbar({ item: boxOf(anchor.getBoundingClientRect()), bar: { width: bar.offsetWidth, height: bar.offsetHeight }, area, gapBelow: gap, gapAbove: hasTurnHandle && !phone ? 56 : gap });
    const rounded = next && { ...next, left: Math.round(next.left), top: Math.round(next.top) };
    setPlace((p) => (p?.left === rounded?.left && p?.top === rounded?.top && p?.side === rounded?.side ? p : rounded));
  }, [anchorSelector, hasTurnHandle, phone, sheet]);

  // After every draw: the item may have moved, been nudged or been swapped for its copy.
  useLayoutEffect(() => { measure(); });
  useEffect(() => {
    const again = () => { cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(measure); };
    const down = (e: PointerEvent) => { const a = document.querySelector(anchorSelector); if (a && e.target instanceof Node && a.contains(e.target)) setHeld(true); };
    const up = () => { setHeld(false); again(); };
    document.addEventListener("scroll", again, true);
    window.addEventListener("resize", again);
    window.visualViewport?.addEventListener("resize", again);
    window.visualViewport?.addEventListener("scroll", again);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointerup", up, true);
    document.addEventListener("pointercancel", up, true);
    const watched = [document.querySelector(anchorSelector), document.getElementById("studio-canvas"), sheet].filter((n): n is HTMLElement => !!n);
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(again) : null;
    watched.forEach((n) => ro?.observe(n));
    return () => {
      cancelAnimationFrame(frame.current);
      document.removeEventListener("scroll", again, true);
      window.removeEventListener("resize", again);
      window.visualViewport?.removeEventListener("resize", again);
      window.visualViewport?.removeEventListener("scroll", again);
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointerup", up, true);
      document.removeEventListener("pointercancel", up, true);
      ro?.disconnect();
    };
  }, [anchorSelector, measure, sheet]);

  const shown = !!place && !held;
  const btn = "studio-item-tool";
  return <div ref={barRef} role="toolbar" aria-label="Quick tools for the selected item" data-testid="item-toolbar" data-side={place?.side} className="studio-item-toolbar"
    style={{ left: place?.left ?? 0, top: place?.top ?? 0, visibility: shown ? "visible" : "hidden" }}>
    <button type="button" className={btn} aria-label="Delete" title="Delete" tabIndex={shown ? 0 : -1} onClick={onDelete}><Trash2 aria-hidden="true" /></button>
    <button type="button" className={btn} aria-label="Duplicate" title="Duplicate" tabIndex={shown ? 0 : -1} onClick={onDuplicate}><Copy aria-hidden="true" /></button>
    <button type="button" className={cn(btn)} aria-label="Bring forward" title="Bring forward" aria-disabled={!canForward} tabIndex={shown ? 0 : -1} onClick={() => { if (canForward) onForward(); }}><ArrowUp aria-hidden="true" /></button>
    <button type="button" className={cn(btn)} aria-label="Send backward" title="Send backward" aria-disabled={!canBackward} tabIndex={shown ? 0 : -1} onClick={() => { if (canBackward) onBackward(); }}><ArrowDown aria-hidden="true" /></button>
  </div>;
}
