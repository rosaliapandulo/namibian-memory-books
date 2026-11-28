import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Draws its children only once the box is near the screen. Heavy previews (many book pages on one screen)
 * otherwise block the browser while the page loads. The placeholder keeps the same size, so nothing jumps.
 */
export function LazyMount({ children, className, minHeight = 240, rootMargin = "600px" }: { children: ReactNode; className?: string; minHeight?: number; rootMargin?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || shown) return;
    if (typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setShown(true); observer.disconnect(); }
    }, { rootMargin });
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown, rootMargin]);
  return <div ref={box} className={cn(className, !shown && "rounded-[4px] bg-muted")} style={shown ? undefined : { minHeight }}>{shown ? children : null}</div>;
}
