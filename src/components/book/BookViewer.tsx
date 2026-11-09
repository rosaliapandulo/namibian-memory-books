import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookCover, BookPage } from "./BookPage";
import type { BookDesign, BookTemplate, RenderImage } from "@/lib/book/types";
import { useIsMobile } from "@/hooks/use-mobile";

interface Props {
  design: BookDesign;
  template: BookTemplate;
  coverType: string;
  aspect: number;
  images: Record<string, RenderImage>;
}

type View = { kind: "cover" } | { kind: "spread"; pages: number[] };

/** Read-only flip-through preview: cover, then spreads (single pages on phones). */
export function BookViewer({ design, template, coverType, aspect, images }: Props) {
  const isMobile = useIsMobile();
  const views = useMemo<View[]>(() => {
    const v: View[] = [{ kind: "cover" }];
    const n = design.pages.length;
    if (isMobile) {
      for (let i = 0; i < n; i++) v.push({ kind: "spread", pages: [i] });
    } else {
      for (let i = 0; i < n; i += 2) v.push({ kind: "spread", pages: i + 1 < n ? [i, i + 1] : [i] });
    }
    return v;
  }, [design.pages.length, isMobile]);
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);

  useEffect(() => setIndex(0), [isMobile]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIndex((i) => Math.min(views.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [views.length]);

  const view: View = views[Math.min(index, views.length - 1)] ?? { kind: "cover" };
  const label =
    view.kind === "cover"
      ? "Cover"
      : view.pages.length === 2
        ? `Pages ${(view.pages[0] ?? 0) + 1}–${(view.pages[1] ?? 0) + 1}`
        : `Page ${(view.pages[0] ?? 0) + 1}`;

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        className="flex w-full items-center justify-center"
        onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          const touch = e.changedTouches[0];
          if (touchX.current === null || !touch) return;
          const dx = touch.clientX - touchX.current;
          if (dx < -40) setIndex((i) => Math.min(views.length - 1, i + 1));
          if (dx > 40) setIndex((i) => Math.max(0, i - 1));
          touchX.current = null;
        }}
      >
        {view.kind === "cover" ? (
          <div className="w-full" style={{ maxWidth: `min(100%, ${aspect * 70}vh, 520px)` }}>
            <BookCover
              cover={design.cover}
              template={template}
              coverType={coverType}
              images={images}
              aspect={aspect}
              className="rounded-r-md"
            />
          </div>
        ) : (
          <div
            className="flex w-full shadow-book"
            style={{ maxWidth: `min(100%, ${aspect * view.pages.length * 70}vh, ${view.pages.length * 520}px)` }}
          >
            {view.pages.map((p, i) => {
              const page = design.pages[p];
              if (!page) return null;
              return (
              <div key={p} className="relative flex-1">
                <BookPage
                  page={page}
                  template={template}
                  images={images}
                  aspect={aspect}
                />
                {view.pages.length === 2 && (
                  <div
                    className="pointer-events-none absolute inset-y-0 w-[6%]"
                    style={{
                      [i === 0 ? "right" : "left"]: 0,
                      background: `linear-gradient(${i === 0 ? "270deg" : "90deg"}, rgb(0 0 0 / 0.12), transparent)`,
                    }}
                  />
                )}
              </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
        >
          <ChevronLeft />
        </Button>
        <span className="min-w-28 text-center text-sm text-muted-foreground">
          {label} <span className="opacity-60">· {index + 1}/{views.length}</span>
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label="Next"
          disabled={index >= views.length - 1}
          onClick={() => setIndex((i) => Math.min(views.length - 1, i + 1))}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
