import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PRODUCT_SLIDE_LABELS } from "@/lib/shop";
import type { SiteImage } from "@/lib/site-images";
import { cn } from "@/lib/utils";

export interface ProductImageCarouselProps {
  images: readonly SiteImage[];
  name: string;
  labels?: readonly string[];
  className?: string;
  priority?: boolean;
}

const ARROW_BUTTON_CLASS =
  "absolute top-1/2 z-10 grid min-h-11 min-w-11 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/95 text-foreground shadow-sm transition-opacity hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-30";

export function ProductImageCarousel({
  images,
  name,
  labels = PRODUCT_SLIDE_LABELS,
  className,
  priority = false,
}: ProductImageCarouselProps) {
  const [index, setIndex] = useState(0);
  const [viewportRef, embla] = useEmblaCarousel({
    loop: false,
    align: "start",
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });

  useEffect(() => {
    setIndex((current) => Math.min(current, Math.max(0, images.length - 1)));
  }, [images.length]);

  useEffect(() => {
    if (!embla) return;
    const sync = () => {
      setIndex(embla.selectedScrollSnap());
    };
    sync();
    embla.on("select", sync);
    embla.on("reInit", sync);
    return () => {
      embla.off("select", sync);
      embla.off("reInit", sync);
    };
  }, [embla]);

  const count = images.length;
  const activeIndex = Math.min(index, Math.max(0, count - 1));
  const canPrev = activeIndex > 0;
  const canNext = activeIndex < count - 1;
  const slideLabel = (i: number) => labels[i] ?? `View ${i + 1}`;
  const isUnmeasured = () => !embla || embla.scrollSnapList().length <= 1;

  const goPrev = () => {
    if (!canPrev) return;
    embla?.scrollPrev();
    if (isUnmeasured()) setIndex((current) => Math.max(0, current - 1));
  };

  const goNext = () => {
    if (!canNext) return;
    embla?.scrollNext();
    if (isUnmeasured()) setIndex((current) => Math.min(count - 1, current + 1));
  };

  const goTo = (target: number) => {
    embla?.scrollTo(target);
    if (isUnmeasured()) setIndex(target);
  };

  return (
    <div className={cn("min-w-0", className)}>
      <figure className="relative overflow-hidden rounded-xl border border-border bg-secondary/40">
        <div ref={viewportRef} className="overflow-hidden">
          <div className="flex aspect-[4/3] touch-pan-y">
            {images.map((img, i) => {
              const label = slideLabel(i);
              return (
                <div
                  key={`${img.src}-${i}`}
                  aria-hidden={activeIndex !== i}
                  className="min-w-0 flex-[0_0_100%]"
                >
                  <img
                    src={img.src}
                    srcSet={img.srcSet}
                    sizes={img.srcSet ? "(min-width: 1024px) 44vw, 100vw" : undefined}
                    width={img.width}
                    height={img.height}
                    alt={`${name}: ${label}`}
                    loading={priority && i === 0 ? "eager" : "lazy"}
                    fetchPriority={priority && i === 0 ? "high" : undefined}
                    decoding="async"
                    style={img.position ? { objectPosition: img.position } : undefined}
                    className="size-full object-cover"
                  />
                </div>
              );
            })}
          </div>
        </div>
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label={`Previous ${name} image`}
              disabled={!canPrev}
              onClick={goPrev}
              className={cn(ARROW_BUTTON_CLASS, "left-2")}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Next ${name} image`}
              disabled={!canNext}
              onClick={goNext}
              className={cn(ARROW_BUTTON_CLASS, "right-2")}
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </>
        )}
      </figure>
      {count > 0 && (
        <div className="mt-2 flex min-h-11 flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {slideLabel(activeIndex)} · {activeIndex + 1} of {count}
          </p>
          {count > 1 && (
            <div className="flex items-center" role="group" aria-label={`${name} gallery views`}>
              {images.map((img, i) => {
                const label = slideLabel(i);
                const active = activeIndex === i;
                return (
                  <button
                    key={`${img.src}-dot-${i}`}
                    type="button"
                    aria-label={`Show ${name} image ${i + 1}: ${label}`}
                    aria-pressed={active}
                    onClick={() => goTo(i)}
                    className="grid size-11 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "rounded-full bg-foreground transition-transform",
                        active ? "size-2.5 scale-100" : "size-1.5 opacity-40",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
