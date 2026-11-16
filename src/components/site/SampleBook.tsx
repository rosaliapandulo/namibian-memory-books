import { lazy, Suspense, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LazyMount } from "./LazyMount";
import { sampleCover, sampleImages } from "./StudioTemplatePreview";
import { DESIGN_TEMPLATES, getDesignTemplate } from "@/lib/book/design-templates";
import { newStudioPage, type StudioDesign } from "@/lib/book/studio";

// The flip book (and the page-turn engine) is downloaded only when this section nears the screen.
const FlipBook = lazy(() => import("@/components/book/FlipBook").then((m) => ({ default: m.FlipBook })));

const CAPTIONS = ["First light on Dune 45", "", "The tree that holds the evening", "", "Stars so thick the sky looked stitched", "", "Where the desert meets the sea", ""];

/** A finished sample book drawn with the real renderer and neutral placeholder pictures (no customer photos). */
function useSampleBook() {
  return useMemo(() => {
    const template = getDesignTemplate("cover-sossusvlei") ?? DESIGN_TEMPLATES[0]!;
    const layouts = template.layouts.length ? template.layouts : (["full", "two-rows"] as const);
    const pages = CAPTIONS.map((text, i) => ({ ...newStudioPage(layouts[i % layouts.length]!, ["s1", "s2", "s3", "s4"].slice(i % 4, (i % 4) + 3)), text }));
    const design: StudioDesign = { version: 1, binding: "hardcover", front: sampleCover(template), back: sampleCover(template, true), pages, palette: template.palette };
    return { design, images: sampleImages(template) };
  }, []);
}

/** Home page section: a real book to turn, so visitors see what they are buying before they start. */
export function SampleBook() {
  const sample = useSampleBook();
  return (
    <section aria-labelledby="sample-book-title" className="bg-secondary/40 py-14 md:py-20">
      <div className="container-page grid items-center gap-10 md:grid-cols-[5fr_7fr]">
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
