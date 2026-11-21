import { lazy, Suspense, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LazyMount } from "./LazyMount";
import { buildSampleDesign } from "./sample-design";
import { DESIGN_TEMPLATES, getDesignTemplate } from "@/lib/book/design-templates";

// The flip book (and the page-turn engine) is downloaded only when this section nears the screen.
const FlipBook = lazy(() => import("@/components/book/FlipBook").then((m) => ({ default: m.FlipBook })));

/** Home page section: a real book to turn, so visitors see what they are buying before they start. */
export function SampleBook() {
  const sample = useMemo(() => buildSampleDesign(getDesignTemplate("cover-sossusvlei") ?? DESIGN_TEMPLATES[0]!), []);
  return (
    <section aria-labelledby="sample-book-title" className="bg-secondary/40 py-14 md:py-20">
      <div className="container-page grid items-center gap-10 md:grid-cols-[minmax(0,24rem)_minmax(0,38rem)] md:justify-center md:gap-6 lg:gap-10">
        <div>
          <p className="eyebrow text-primary-deep">Flip through a sample</p>
          <h2 id="sample-book-title" className="mt-3 text-4xl leading-[1.05] sm:text-5xl">Turn the page on your best memories.</h2>
          <p className="mt-4 max-w-md text-muted-foreground">Design a photo book in minutes, printed in Namibia and delivered nationwide. Drag a page corner to turn it, zoom in on any page, and see how your own book could look.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/themes">Choose a theme</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/create" search={{ blank: true }}>Start a blank book</Link></Button>
          </div>
        </div>
        <LazyMount minHeight={360} rootMargin="300px">
          <Suspense fallback={<p role="status" className="py-24 text-center text-sm text-muted-foreground">Opening the book…</p>}>
            <FlipBook design={sample.design} images={sample.images} autoplay label="Sample photo book" />
          </Suspense>
        </LazyMount>
      </div>
    </section>
  );
}
