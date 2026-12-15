import { lazy, Suspense, useMemo, useState } from "react";
import { BookOpen } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { StudioPageView } from "@/components/book/StudioBook";
import { PageShape } from "@/components/book/page-shape";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getLayout } from "@/lib/book/layouts";
import { studioCrop, type StudioCover, type StudioDesign } from "@/lib/book/studio";
import type { BookPageData, LayoutId, RenderImage } from "@/lib/book/types";
import { useEffect } from "react";

const FlipBook = lazy(() =>
  import("@/components/book/FlipBook").then((m) => ({ default: m.FlipBook })),
);
export const LINEN_COVER_ILLUSTRATION = "/samples/linen-hardcover-concept.webp";
const title = "Remembering Namibia";
export const LINEN_SAMPLE_IMAGES: Record<string, RenderImage> = {
  dunes: { id: "dunes", url: "/samples/red-dune-crest-sunrise.webp", width: 1264, height: 848 },
  coast: { id: "coast", url: "/samples/walvis-bay-coast.webp", width: 1264, height: 848 },
  travel: { id: "travel", url: "/samples/travel.webp", width: 1264, height: 848 },
};
const palette = {
  cover: "#e5d7bd",
  coverText: "#33261c",
  paper: "#fff9ed",
  ink: "#33261c",
  accent: "#a15d43",
  italic: false,
};
const slides = ["Cover", "Spine", "Open pages"] as const;
function page(id: string, layoutId: LayoutId, photo?: string, text = ""): BookPageData {
  return {
    id,
    layoutId,
    text,
    slots: getLayout(layoutId).slots.map((_, i) => ({
      imageId: i === 0 ? (photo ?? null) : null,
      crop: studioCrop(),
    })),
  };
}
export function buildLinenProductSample(): StudioDesign {
  const front: StudioCover = {
    style: "linen",
    placement: "bottom",
    colour: "template",
    textColour: "template",
    font: "serif",
    title,
    subtitle: "",
    date: "",
    dedication: "",
    imageId: "dunes",
  };
  return {
    version: 1,
    binding: "hardcover",
    kind: "photo",
    sizeId: "square-20",
    front,
    back: {
      ...front,
      style: "minimal",
      placement: "center",
      imageId: null,
      title: "Goodness Bindery",
    },
    spine: { text: title, colour: "cover" },
    palette,
    pages: [
      page("linen-1", "full-caption", "dunes", "First light on the dunes"),
      page("linen-2", "full", "coast"),
      page("linen-3", "full", "travel"),
      page("linen-4", "text", undefined, "A few places we keep coming back to."),
    ],
  };
}
function OpeningSpread({ sample }: { sample: StudioDesign }) {
  return (
    <PageShape sizeId={sample.sizeId}>
      <div className="studio-open-book grid w-full grid-cols-2">
        {sample.pages.slice(0, 2).map((p) => (
          <StudioPageView key={p.id} page={p} images={LINEN_SAMPLE_IMAGES} palette={palette} />
        ))}
      </div>
    </PageShape>
  );
}
export function LinenProductGallery() {
  const sample = useMemo(buildLinenProductSample, []);
  const [view, setView] = useState(0);
  const [viewport, embla] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  useEffect(() => {
    if (!embla) return;
    const update = () => setView(embla.selectedScrollSnap());
    embla.on("select", update);
    return () => {
      embla.off("select", update);
    };
  }, [embla]);
  return (
    <figure aria-label="Linen Hardcover gallery">
      <div className="linen-product-viewport" ref={viewport}>
        <div className="flex">
          <div className="linen-product-slide">
            <img
              src={LINEN_COVER_ILLUSTRATION}
              alt="Linen-style hardcover with a framed dune photograph, visible spine and paper edges"
              width={1000}
              height={750}
              fetchPriority="high"
              decoding="async"
              className="size-full object-contain"
            />
          </div>
          <div className="linen-product-slide" aria-label="Spine illustration">
            <div
              className="linen-product-spine"
              role="img"
              aria-label="Illustration of the spine, cover boards and paper edges"
            >
              <span>{title}</span>
            </div>
          </div>
          <div className="linen-product-slide">
            <div className="w-[91%] max-w-xl shadow-lg">
              <OpeningSpread sample={sample} />
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Choose a view" className="flex flex-wrap gap-1">
          {slides.map((name, i) => (
            <Button
              key={name}
              type="button"
              size="sm"
              className="min-h-11 rounded-full"
              variant={view === i ? "secondary" : "ghost"}
              aria-pressed={view === i}
              onClick={() => {
                if (embla) embla.scrollTo(i);
              }}
            >
              {name}
            </Button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">Illustrated sample</span>
      </figcaption>
    </figure>
  );
}
const SAMPLE_PLACE_KEY = "nmb-linen-sample-place";
/** The reader's last page, so closing the dialog or reloading returns there. */
function readSamplePlace() {
  try {
    return Math.max(0, Number(window.localStorage.getItem(SAMPLE_PLACE_KEY)) || 0);
  } catch {
    return 0;
  }
}
function writeSamplePlace(position: number) {
  try {
    window.localStorage.setItem(SAMPLE_PLACE_KEY, String(position));
  } catch {
    /* storage blocked: the sample still turns */
  }
}
export function LinenProductReader({
  onStart,
  canStart,
  openFromLink = false,
}: {
  onStart: () => void;
  canStart: boolean;
  openFromLink?: boolean;
}) {
  const sample = useMemo(buildLinenProductSample, []);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (openFromLink || window.location.hash === "#linen-sample") setOpen(true);
  }, [openFromLink]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          id="linen-sample"
          className="mt-4 min-h-11 scroll-mt-24"
        >
          <BookOpen aria-hidden="true" />
          Flip through this sample
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[94dvh] w-[calc(100%-1rem)] max-w-5xl overflow-y-auto p-4 sm:p-6">
        <DialogTitle>Linen Hardcover sample</DialogTitle>
        <DialogDescription>
          Turn the pages of the illustrated sample. Your Linen Hardcover choices stay selected.
        </DialogDescription>
        <div className="bindery-linen-table min-w-0 rounded-lg bg-secondary/30 p-2 sm:p-4">
          <Suspense
            fallback={
              <p role="status" className="p-8 text-center text-sm">
                Opening the linen sample…
              </p>
            }
          >
            <FlipBook
              design={sample}
              images={LINEN_SAMPLE_IMAGES}
              coverIllustration={LINEN_COVER_ILLUSTRATION}
              className="bindery-tabletop"
              label="Linen Hardcover sample book"
              initialPosition={readSamplePlace()}
              onPositionChange={writeSamplePlace}
              fallback={
                <div className="mx-auto max-w-xl">
                  <OpeningSpread sample={sample} />
                  <p className="mt-2 text-sm">
                    Interactive page turning is unavailable. Here is the opening spread.
                  </p>
                </div>
              }
            />
          </Suspense>
        </div>
        <div className="flex justify-end">
          <Button type="button" disabled={!canStart} onClick={onStart}>
            Start this book
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
