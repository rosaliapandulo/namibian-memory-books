import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { StudioCoverView } from "@/components/book/StudioBook";
import { PageShape } from "@/components/book/page-shape";
import { trimAspect, trimById, trimDimensions } from "@/lib/book/trims";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { buildHomeSample } from "./home-sample-design";
import { PAGE_WIDTH, SECTION_RHYTHM } from "./layout";

// The flip book (and the page-turn engine) is downloaded only when this section nears the screen.
const FlipBook = lazy(() => import("@/components/book/FlipBook").then((m) => ({ default: m.FlipBook })));

type Sample = { design: StudioDesign; images: Record<string, RenderImage> };

function SampleStill({ sample: { design, images }, status }: { sample: Sample; status?: "loading" | "failed" }) {
  const aspect = trimAspect(design.sizeId);
  return (
    <figure>
      <div className="grid h-[calc(100vw-2rem)] max-h-[560px] w-full place-items-center rounded bg-card sm:aspect-[var(--sample-spread-aspect)] sm:h-auto" style={{ "--sample-spread-aspect": 2 * aspect } as CSSProperties}>
        <div className="w-2/3 max-w-[20rem] shadow-md sm:w-[42%]">
          <PageShape sizeId={design.sizeId}>
            <StudioCoverView palette={design.palette} language={design.language} cover={design.front} images={images} binding={design.binding} />
          </PageShape>
        </div>
      </div>
      <figcaption className="mt-5 min-h-[62px] rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
        {status && <p role="status">{status === "failed" ? "The interactive preview is unavailable. You can still see the sample cover." : "Opening the interactive sample."}</p>}
        <p>Cover: lineknipst.</p>
      </figcaption>
    </figure>
  );
}

class SamplePreviewBoundary extends Component<{ children: ReactNode; sample: Sample }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  override render() {
    return this.state.failed ? <SampleStill sample={this.props.sample} status="failed" /> : this.props.children;
  }
}
/** Home page section: a real book to turn, so visitors see what they are buying before they start. */
export function SampleBook() {
  const preview = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  useEffect(() => {
    const node = preview.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: "300px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const sample = useMemo(buildHomeSample, []);
  const trim = trimById(sample.design.sizeId);
  return (
    <section id="sample-book" data-section aria-labelledby="sample-book-title" className={`scroll-mt-36 ${SECTION_RHYTHM}`}>
      <div className={`${PAGE_WIDTH} home-sample-layout grid justify-items-center`}>
        <header className="home-sample-intro text-center">
          <p className="home-editorial-label justify-center">Inside the book</p>
          <h2 id="sample-book-title" className="text-[1.75rem] leading-[1.2]">See what your book will look like</h2>
          <p className="mx-auto mt-3 max-w-lg leading-relaxed text-muted-foreground">Use the arrows to turn the pages, or choose Zoom to look closer.</p>
        </header>
        <div ref={preview} className="home-sample-viewer min-w-0 w-full">
          {nearViewport ? (
            <SamplePreviewBoundary sample={sample}>
              <Suspense fallback={<SampleStill sample={sample} status="loading" />}>
                <FlipBook design={sample.design} images={sample.images} fallback={<SampleStill sample={sample} status="failed" />} autoplay autoStart={false} label="Sample photo book" />
              </Suspense>
            </SamplePreviewBoundary>
          ) : <SampleStill sample={sample} />}
        </div>
        <aside className="home-sample-product" aria-labelledby="home-sample-product-title">
          <h3 id="home-sample-product-title" className="font-display text-lg">About this book</h3>
          <dl className="mt-3">
            <div><dt>Format</dt><dd>{trim.name} ({trimDimensions(trim)})</dd></div>
            <div><dt>Binding</dt><dd className="capitalize">{sample.design.binding}</dd></div>
            <div><dt>Made in</dt><dd>Namibia</dd></div>
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Photographs: lineknipst (cover); Joshua Kettle, Bernd Dittrich and Chris Stenger (inside).
          </p>
        </aside>
        <aside className="home-sample-actions" aria-labelledby="home-sample-actions-title">
          <h3 id="home-sample-actions-title" className="font-display text-lg">Make it yours</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Start with a theme and replace the sample photos with your own, or start with blank pages.</p>
          <div className="home-sample-actions-links mt-3">
            <Button asChild variant="outline" className="min-h-11"><Link to="/themes">Choose a theme</Link></Button>
            <Link to="/create" search={{ blank: true }} className="home-section-link inline-flex min-h-11 items-center text-[15px] underline underline-offset-4">Start a blank book</Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
