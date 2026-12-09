import { useEffect, useId, useRef, type ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./studio-page-carousel.css";

export function StudioPageCarousel({ labels, activeIndex, onSelect, children, addPage }: {
  labels: string[];
  activeIndex: number;
  onSelect: (index: number) => void;
  children: ReactNode[];
  addPage?: ReactNode;
}) {
  const id = useId();
  const trayRef = useRef<HTMLDivElement>(null);
  const syncing = useRef(false);
  const selection = useRef({ activeIndex, onSelect });
  const currentIndex = Math.max(0, Math.min(activeIndex, labels.length - 1));
  const initialIndex = useRef(currentIndex);
  const [viewportRef, embla] = useEmblaCarousel({
    align: "center",
    containScroll: false,
    slidesToScroll: 1,
    watchFocus: false,
    startIndex: initialIndex.current,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });

  useEffect(() => { selection.current = { activeIndex, onSelect }; }, [activeIndex, onSelect]);
  useEffect(() => {
    if (!embla) return;
    const select = () => {
      if (syncing.current) return;
      const index = embla.selectedScrollSnap();
      if (index !== selection.current.activeIndex) selection.current.onSelect(index);
    };
    const recenter = () => {
      syncing.current = true;
      try { embla.scrollTo(selection.current.activeIndex, true); }
      finally { syncing.current = false; }
    };
    embla.on("select", select).on("reInit", recenter);
    return () => {
      embla.off("select", select).off("reInit", recenter);
    };
  }, [embla]);

  useEffect(() => {
    if (!embla || embla.selectedScrollSnap() === currentIndex) return;
    syncing.current = true;
    try { embla.scrollTo(currentIndex); }
    finally { syncing.current = false; }
  }, [currentIndex, embla]);

  return (
    <section className="studio-page-carousel" aria-label="Browse book pages" aria-roledescription="carousel">
      <button className="studio-page-carousel-arrow" type="button" aria-label="Previous page thumbnail"
        aria-controls={id} disabled={currentIndex === 0} onClick={() => onSelect(currentIndex - 1)}>
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <div className="studio-page-carousel-window" ref={viewportRef} id={id}>
        <div className="studio-page-carousel-track" ref={trayRef} onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          const slides = [...(trayRef.current?.children ?? [])];
          const source = slides.findIndex((slide) => slide.contains(event.target as Node));
          if (source < 0) return;
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
          const destination = event.key === "Home" ? 0 : event.key === "End" ? labels.length - 1
            : event.key === "ArrowLeft" ? source + (rtl ? 1 : -1)
            : event.key === "ArrowRight" ? source + (rtl ? -1 : 1) : -1;
          if (!["Home", "End", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          const index = Math.max(0, Math.min(labels.length - 1, destination));
          onSelect(index);
          slides[index]?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
        }}>
          {children.map((child, index) => (
            <div className="studio-page-carousel-slide" key={index} role="group" aria-roledescription="slide"
              aria-label={labels[index] ?? String(index + 1)}
              data-active={index === currentIndex || undefined}
              data-near={Math.abs(index - currentIndex) === 1 || undefined}>
              <div className="studio-page-carousel-card">{child}</div>
            </div>
          ))}
        </div>
      </div>
      <button className="studio-page-carousel-arrow" type="button" aria-label="Next page thumbnail"
        aria-controls={id} disabled={currentIndex >= labels.length - 1} onClick={() => onSelect(currentIndex + 1)}>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
      {addPage && <div className="studio-page-carousel-add">{addPage}</div>}
      <span className="sr-only" aria-live="polite">{labels[currentIndex] ?? ""}</span>
    </section>
  );
}
