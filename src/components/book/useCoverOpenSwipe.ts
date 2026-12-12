import { useRef, type PointerEvent } from "react";
import { flatPoint, flatRect } from "@/lib/book/table-plane";

/** A pull from the fore edge of the closed book opens its first spread. */
export function useCoverOpenSwipe(onOpen?: (() => void) | undefined) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  if (!onOpen) return;

  return {
    onPointerDownCapture(event: PointerEvent<HTMLDivElement>) {
      start.current = null;
      if (!event.isPrimary || event.button !== 0) return;
      const cover = event.currentTarget;
      const point = flatPoint(cover, event.clientX, event.clientY);
      const box = flatRect(cover);
      const distanceToEdge = box.left + box.width - point.x;
      if (distanceToEdge < 0 || distanceToEdge > 44) return;

      const target = event.target as Element;
      const control = target.closest("button, input, textarea, [role=button], [contenteditable=true]");
      if (control && !control.matches(".studio-photo-element[aria-pressed=false]")) return;
      // An unselected edge photo still selects on click. Delay its pointer-down selection
      // so pulling a full-bleed cover cannot also move the photo or open its picker.
      if (control) event.stopPropagation();
      target.setPointerCapture?.(event.pointerId);
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    onPointerUpCapture(event: PointerEvent<HTMLDivElement>) {
      const from = start.current;
      if (!from || from.id !== event.pointerId) return;
      start.current = null;
      const left = from.x - event.clientX;
      if (left < 40 || left < 1.5 * Math.abs(event.clientY - from.y)) return;
      event.stopPropagation();
      onOpen();
    },
    onPointerCancelCapture() { start.current = null; },
    onLostPointerCaptureCapture() { start.current = null; },
  };
}
