import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { GripVertical } from "lucide-react";
import { edgeMessage, moveBy, moveMessage, moveToIndex, nearestSlot, passedThreshold, positionIn } from "@/lib/prefs/rail";

/**
 * Reordering for the editor tool rail (slice S3), with plain pointer events and the keyboard.
 *
 * Drag: a press that moves 6 px becomes a drag. From then on each pointermove writes one transform on the
 * dragged tab and nothing else (the other tabs' places were measured once, when the press began). On release the
 * tab goes to the slot nearest its centre. Escape or a cancelled pointer puts it back.
 * Mouse: the whole tab is the handle. Touch and pen: only the grip, which alone has touch-action none, so
 * scrolling the rail with a finger still works.
 * Keyboard: Alt plus an arrow key moves the focused tab and the result is announced in a status region.
 */

const KEYS: Record<string, -1 | 1> = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };

interface DragState {
  id: string;
  el: HTMLElement;
  pointerId: number;
  startX: number;
  startY: number;
  horizontal: boolean;
  active: boolean;
  /** Centre of each tab of the group along the rail's axis, in group order, measured once at press time. */
  centres: number[];
  startCentre: number;
  groupIds: string[];
  fromIndex: number;
  scrollStart: number;
  pointerX: number;
  scrollFrame?: number;
  escape?: (ev: globalThis.KeyboardEvent) => void;
}

export function useRailReorder({ order, groupOf, labels, onOrder, itemName = "tab" }: {
  /** The full order as shown now. */
  order: readonly string[];
  /** The ids of the group a tab belongs to (main tabs, or the tabs under More). */
  groupOf: (id: string) => readonly string[];
  labels: Record<string, string>;
  itemName?: "tab" | "page";
  /** Called with the new full order when a move finishes. */
  onOrder: (next: string[]) => void;
}) {
  const [message, setMessage] = useState("");
  const drag = useRef<DragState | null>(null);
  const justDragged = useRef(false);
  const focusAfter = useRef<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const descId = useId();
  const latest = useRef({ order, groupOf, labels, onOrder });
  latest.current = { order, groupOf, labels, onOrder };

  // A moved button is detached and re-attached by the browser, which drops focus. Give it back after the render.
  useLayoutEffect(() => {
    const id = focusAfter.current;
    if (!id) return;
    focusAfter.current = null;
    const el = navRef.current?.querySelector<HTMLElement>(`[data-rail-id="${id}"]`);
    if (el && document.activeElement !== el) el.focus();
  });

  const finish = useCallback((d: DragState, commit: boolean, clientX: number, clientY: number) => {
    if (d.scrollFrame !== undefined) cancelAnimationFrame(d.scrollFrame);
    if (d.escape) window.removeEventListener("keydown", d.escape, true);
    drag.current = null;
    try { d.el.releasePointerCapture(d.pointerId); } catch { /* already released */ }
    d.el.style.transform = "";
    d.el.removeAttribute("data-rail-dragging");
    if (!d.active) return;
    justDragged.current = true;
    window.setTimeout(() => { justDragged.current = false; }, 0);
    if (!commit) return;
    const delta = d.horizontal ? clientX - d.startX + (navRef.current?.scrollLeft ?? d.scrollStart) - d.scrollStart : clientY - d.startY;
    const to = nearestSlot(d.centres, d.startCentre + delta);
    if (to === d.fromIndex) return;
    const { order: o, labels: l, onOrder: cb } = latest.current;
    const next = moveToIndex(o, d.groupIds, d.id, to);
    focusAfter.current = d.id;
    cb(next);
    const pos = positionIn(next, d.groupIds, d.id);
    setMessage(moveMessage(l[d.id] ?? d.id, pos.index, pos.total));
  }, []);

  const bind = (id: string) => ({
    "data-rail-id": id,
    "aria-describedby": descId,
    "aria-keyshortcuts": "Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight",
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || drag.current) return;
      const el = e.currentTarget;
      const onGrip = (e.target as HTMLElement).closest("[data-rail-grip]") !== null;
      if (e.pointerType === "touch" && !onGrip) return;
      const groupIds = [...latest.current.groupOf(id)];
      const horizontal = !!navRef.current && getComputedStyle(navRef.current).flexDirection.startsWith("row");
      const centres = latest.current.order.filter((x) => groupIds.includes(x)).map((x) => {
        const node = navRef.current?.querySelector<HTMLElement>(`[data-rail-id="${x}"]`);
        const r = (node ?? el).getBoundingClientRect();
        return horizontal ? r.left + r.width / 2 : r.top + r.height / 2;
      });
      const idsInOrder = latest.current.order.filter((x) => groupIds.includes(x));
      const fromIndex = idsInOrder.indexOf(id);
      const d: DragState = {
        id, el, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, horizontal, active: false,
        scrollStart: navRef.current?.scrollLeft ?? 0, pointerX: e.clientX,
        centres, startCentre: centres[fromIndex] ?? 0, groupIds, fromIndex,
      };
      d.escape = (ev: globalThis.KeyboardEvent) => {
        if (ev.key === "Escape") { ev.stopPropagation(); finish(d, false, 0, 0); setMessage("Move cancelled"); }
      };
      window.addEventListener("keydown", d.escape, true);
      drag.current = d;
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d || d.pointerId !== e.pointerId) return;
      const dx = e.clientX - d.startX;
      d.pointerX = e.clientX;
      const dy = e.clientY - d.startY;
      if (!d.active) {
        if (!passedThreshold(dx, dy)) return;
        d.active = true;
        try { d.el.setPointerCapture(d.pointerId); } catch { /* pointer already gone */ }
        d.el.setAttribute("data-rail-dragging", "true");
      }
      const strip = navRef.current;
      const scrollDelta = (strip?.scrollLeft ?? d.scrollStart) - d.scrollStart;
      d.el.style.transform = d.horizontal ? `translate3d(${dx + scrollDelta}px,0,0)` : `translate3d(0,${dy}px,0)`;
      if (itemName === "page" && strip && d.scrollFrame === undefined) {
        const scrollNearEdge = () => {
          if (drag.current !== d) return;
          const bounds = strip.getBoundingClientRect();
          const edge = Math.min(44, bounds.width / 4);
          const push = d.pointerX < bounds.left + edge ? d.pointerX - bounds.left - edge
            : d.pointerX > bounds.right - edge ? d.pointerX - bounds.right + edge : 0;
          if (push) {
            strip.scrollLeft += Math.max(-12, Math.min(12, push / 4));
            d.el.style.transform = `translate3d(${d.pointerX - d.startX + strip.scrollLeft - d.scrollStart}px,0,0)`;
          }
          d.scrollFrame = requestAnimationFrame(scrollNearEdge);
        };
        d.scrollFrame = requestAnimationFrame(scrollNearEdge);
      }
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (d && d.pointerId === e.pointerId) finish(d, true, e.clientX, e.clientY);
    },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (d && d.pointerId === e.pointerId) finish(d, false, 0, 0);
    },
    onClickCapture: (e: React.MouseEvent<HTMLElement>) => {
      if (justDragged.current) { e.preventDefault(); e.stopPropagation(); }
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || !(e.key in KEYS)) return;
      e.preventDefault();
      const { order: o, groupOf: g, labels: l, onOrder: cb } = latest.current;
      const group = g(id);
      const before = positionIn(o, group, id);
      const next = moveBy(o, group, id, KEYS[e.key]!);
      const label = l[id] ?? id;
      if (next.every((x, i) => x === o[i])) { setMessage(edgeMessage(label, before.index)); return; }
      focusAfter.current = id;
      cb(next);
      const pos = positionIn(next, group, id);
      setMessage(moveMessage(label, pos.index, pos.total));
    },
  });

  const liveRegion = (
    <>
      <span id={descId} className="sr-only">Press Alt with an arrow key to move this {itemName}.</span>
      <span data-rail-live aria-live="polite" aria-atomic="true" className="sr-only">{message}</span>
    </>
  );

  return { navRef, bind, liveRegion };
}

/** The small handle on a tab. Visible on hover and focus, always on touch screens. The tab's own click still works through it. */
export function RailGrip() {
  return (
    <span data-rail-grip aria-hidden="true" className="rail-grip">
      <GripVertical />
    </span>
  );
}
