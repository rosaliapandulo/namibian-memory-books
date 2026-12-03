import { lazy, Suspense, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LazyMount } from "./LazyMount";
import { buildSampleDesign } from "./sample-design";
import { PAGE_WIDTH, SECTION_RHYTHM } from "./layout";
import { DESIGN_TEMPLATES, getDesignTemplate } from "@/lib/book/design-templates";
import { photoUrl, SAMPLE_PHOTOS } from "@/lib/book/sample-photos";

// The flip book (and the page-turn engine) is downloaded only when this section nears the screen.
const FlipBook = lazy(() => import("@/components/book/FlipBook").then((m) => ({ default: m.FlipBook })));

/** Home page section: a real book to turn, so visitors see what they are buying before they start. */
export function SampleBook() {
  const sample = useMemo(() => {
    const template = getDesignTemplate("dune-red-travel") ?? DESIGN_TEMPLATES[0]!;
    const { design } = buildSampleDesign({
      ...template,
      coverTitle: "Across the dunes",
      captions: ["Footsteps in the sand.", "Dead trees at Deadvlei.", "Elephants at Etosha.", "Zebras at the waterhole.", "Light over the dunes."],
    });
    // Credited photographs from public/samples/CREDITS.md, keyed to the cover and page slots.
    const photos = ["dunes", "dune-hikers", "deadvlei", "etosha-elephants", "zebra-waterhole", "dunes"] as const;
    const images = Object.fromEntries(photos.map((photo, index) => {
      const id = `s${index + 1}`;
      const [width, height] = SAMPLE_PHOTOS[photo];
      return [id, { id, url: photoUrl(photo), width, height }];
    }));
    return { design, images };
  }, []);
  return (
    <section id="sample-book" data-section aria-labelledby="sample-book-title" className={`scroll-mt-24 ${SECTION_RHYTHM}`}>
      <div className={`${PAGE_WIDTH} grid items-center gap-10 md:grid-cols-[minmax(0,24rem)_minmax(0,38rem)] md:justify-between md:gap-12`}>
        <div>
          <h2 id="sample-book-title" className="text-[1.75rem] leading-[1.2]">See what your book will look like</h2>
          <p className="mt-4 max-w-md text-muted-foreground">Turn the pages of this sample book using the arrows or by dragging a page corner. Zoom in to see the detail.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Button asChild variant="outline"><Link to="/themes">Choose a theme</Link></Button>
            <Link to="/create" search={{ blank: true }} className="inline-flex h-11 items-center text-[15px] underline-offset-4 hover:underline">Start a blank book</Link>
          </div>
        </div>
        <LazyMount minHeight={360} rootMargin="300px">
          <Suspense fallback={<p role="status" className="py-24 text-center text-sm text-muted-foreground">Opening the book…</p>}>
            <FlipBook design={sample.design} images={sample.images} autoplay autoStart={false} label="Sample photo book" />
          </Suspense>
        </LazyMount>
      </div>
    </section>
  );
}
