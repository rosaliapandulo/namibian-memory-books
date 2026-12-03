import { useState } from "react";
import { ArrowLeft, ArrowRight, Copy, MoveRight, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { StudioPageView } from "./StudioBook";
import { useBookFlow } from "./useBookFlow";
import { moveItem } from "@/lib/book/local-draft";
import { spreadHalf } from "@/lib/book/spread";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { cn } from "@/lib/utils";

type Props = {
  design: StudioDesign;
  images: Record<string, RenderImage>;
  onChange: (pages: StudioDesign["pages"]) => void;
  onOpenPage: (index: number) => void;
  onClose: () => void;
};

/**
 * Full-screen overview of every interior page, laid out as spreads.
 * Tap a page to pick it up, then tap "Move here" on any other page. Works the same with
 * a mouse or a finger, so no drag gestures are needed on tablets.
 */
export function ReorganizePages({ design, images, onChange, onOpenPage, onClose }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const pages = design.pages;
  const flow = useBookFlow(design);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= pages.length || from === to) return;
    onChange(moveItem(pages, from, to));
    setPicked(null);
  };
  const duplicate = (i: number) => {
    const src = pages[i];
    if (!src) return;
    const copy = { ...structuredClone(src), id: crypto.randomUUID() };
    const next = [...pages];
    next.splice(i + 1, 0, copy);
    onChange(next);
  };
  const remove = (i: number) => {
    if (pages.length <= 1) return;
    onChange(pages.filter((_, j) => j !== i));
    setPicked(null);
  };

  const spreads: number[][] = [];
  for (let i = 0; i < pages.length; i += 2) spreads.push(i + 1 < pages.length ? [i, i + 1] : [i]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background" role="dialog" aria-modal="true" aria-label="Reorganize pages">
      <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-card px-4 py-2">
        <h2 className="font-display text-2xl leading-tight">Reorganize pages</h2>
        <span className="text-xs text-muted-foreground">{pages.length} pages</span>
        <p role="status" className="order-last basis-full text-sm text-muted-foreground md:order-none md:basis-auto">
          {picked === null ? "Tap a page to pick it up, then tap where it should go." : `Page ${picked + 1} picked up. Tap "Move here" on another page, or tap it again to cancel.`}
        </p>
        <Button className="ml-auto min-h-11" onClick={onClose}><X />Done</Button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto bg-studio-canvas p-4 md:p-8">
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {spreads.map((spread) => (
            <div key={spread.join("-")} className="studio-open-book" style={{ gridTemplateColumns: spread.length === 1 ? "1fr 1fr" : undefined }}>
              {spread.map((i) => {
                const page = pages[i]!;
                const isPicked = picked === i;
                return (
                  <div key={page.id} className={cn("group relative min-w-0", isPicked && "z-10 ring-4 ring-primary")}>
                    <button
                      type="button"
                      className="block w-full"
                      aria-label={isPicked ? `Put page ${i + 1} back` : picked === null ? `Pick up page ${i + 1}` : `Move page ${picked + 1} here`}
                      onClick={() => (picked === null ? setPicked(i) : isPicked ? setPicked(null) : move(picked, i))}
                      onDoubleClick={() => onOpenPage(i)}
                    >
                      <div className="pointer-events-none">
                        <StudioPageView palette={design.palette} flow={flow} language={design.language} font={design.front.font} page={page} images={images} spreadHalf={spreadHalf({ pages }, i)} />
                      </div>
                    </button>
                    {picked !== null && !isPicked && (
                      <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-primary/15">
                        <span className="flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-medium text-primary-foreground"><MoveRight className="size-3" />Move here</span>
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-1 bg-background/95 px-1 py-0.5">
                      <span className="pl-1 text-[10px] tabular-nums text-muted-foreground">{i + 1}</span>
                      <div className="flex">
                        <Button size="icon-sm" variant="ghost" aria-label={`Move page ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowLeft /></Button>
                        <Button size="icon-sm" variant="ghost" aria-label={`Move page ${i + 1} later`} disabled={i === pages.length - 1} onClick={() => move(i, i + 1)}><ArrowRight /></Button>
                        <Button size="icon-sm" variant="ghost" aria-label={`Duplicate page ${i + 1}`} onClick={() => duplicate(i)}><Copy /></Button>
                        <Button size="icon-sm" variant="ghost" aria-label={`Delete page ${i + 1}`} disabled={pages.length <= 1} onClick={() => setDeleting(i)}><Trash2 /></Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <AlertDialog open={deleting !== null} onOpenChange={(open) => { if (!open) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete page {(deleting ?? 0) + 1}?</AlertDialogTitle>
            <AlertDialogDescription>
              The page is taken out of the book, along with the photo placements, words, and clip art on it. Your photos stay in your photo list. You can press Undo in the editor to bring the page back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep the page</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleting !== null) remove(deleting); setDeleting(null); }}>Delete page {(deleting ?? 0) + 1}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
