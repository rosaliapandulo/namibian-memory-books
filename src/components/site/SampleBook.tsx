import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { StudioCoverView } from "@/components/book/StudioBook";
import { PageShape } from "@/components/book/page-shape";
import { trimAspect } from "@/lib/book/trims";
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
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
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
        <p className="home-sample-credit text-center text-sm text-muted-foreground">
          Photographs: lineknipst (cover); Joshua Kettle, Bernd Dittrich and Chris Stenger (inside).
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Button asChild variant="outline" className="min-h-11"><Link to="/themes">Choose a theme</Link></Button>
          <Link to="/create" search={{ blank: true }} className="home-section-link inline-flex h-11 items-center text-[15px] underline underline-offset-4">Start a blank book</Link>
        </div>
      </div>
    </section>
  );
}
