import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildLinenProductSample, LINEN_COVER_ILLUSTRATION, LINEN_SAMPLE_IMAGES } from "./LinenProductPreview";
import { BTN_INK, PAGE_WIDTH, SECTION_RHYTHM } from "./layout";

const FlipBook = lazy(() => import("@/components/book/FlipBook").then((module) => ({ default: module.FlipBook })));

function SampleCover({ message }: { message?: string }) {
  return (
    <figure className="grid min-h-44 place-items-center py-2">
      <img src={LINEN_COVER_ILLUSTRATION} alt="Illustrated linen-style cover with a framed dune photograph" width={1000} height={750} loading="lazy" decoding="async" className="h-auto w-full max-w-xs rounded-md" />
      {message && <figcaption role="status" className="px-3 py-2 text-center text-sm text-muted-foreground">{message}</figcaption>}
    </figure>
  );
}

class ReaderBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() {
    return this.state.failed
      ? <SampleCover message="The interactive preview is unavailable. You can still see the sample cover." />
      : this.props.children;
  }
}

/** Keep the inline sample and the linen product's full reader on the same sample data. */
export function HomeLinenSample() {
  const design = useMemo(buildLinenProductSample, []);
  const reader = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  useEffect(() => {
    const node = reader.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: "250px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="sample-book" aria-labelledby="sample-book-title" className={`scroll-mt-28 ${SECTION_RHYTHM}`}>
      <div className={`${PAGE_WIDTH} grid justify-items-center gap-5`}>
        <header className="max-w-lg text-center">
          <p className="home-editorial-label justify-center">Inside the linen hardcover</p>
          <h2 id="sample-book-title" className="home-editorial-heading">See what your book will look like</h2>
          <p className="mt-3 text-muted-foreground">A few pages from {design.front.title}. Turn them with the arrows or drag to look inside.</p>
        </header>
        <div ref={reader} className="home-sample-viewer w-full min-w-0">
          {nearViewport ? (
            <ReaderBoundary>
              <Suspense fallback={<SampleCover message="Opening the interactive sample." />}>
                <FlipBook
                  design={design}
                  images={LINEN_SAMPLE_IMAGES}
                  coverIllustration={LINEN_COVER_ILLUSTRATION}
                  label="Linen Hardcover sample book"
                  fallback={<SampleCover message="The interactive preview is unavailable. You can still see the sample cover." />}
                />
              </Suspense>
            </ReaderBoundary>
          ) : <SampleCover />}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Button asChild size="lg" className={BTN_INK}>
            <Link to="/product/$slug" params={{ slug: "linen-photo-book" }}>Choose size and finish <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </Button>
          <Link to="/themes" search={{}} className="home-section-link inline-flex min-h-11 items-center text-sm underline underline-offset-4">Browse templates</Link>
        </div>
      </div>
    </section>
  );
}
