import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { pageNumberFor } from "@/lib/book/page-extras";
import type { FirstSpreadProposal } from "@/lib/book/first-spread-suggestions";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { StudioPageView } from "./StudioBook";

export function FirstSpreadSuggestions({ design, images, proposals, available, onApply, onClose, onReturnFocus }: {
  design: StudioDesign;
  images: Record<string, RenderImage>;
  proposals: FirstSpreadProposal[];
  available: boolean;
  onApply: (proposal: FirstSpreadProposal) => void;
  onClose: () => void;
  onReturnFocus: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-xl border-border bg-card p-4 sm:p-6"
        onOpenAutoFocus={(event) => { event.preventDefault(); heading.current?.focus(); }}
        onCloseAutoFocus={(event) => { event.preventDefault(); onReturnFocus(); }}
      >
        <DialogHeader>
          <DialogTitle ref={heading} tabIndex={-1} className="pr-8 font-display text-2xl">Choose a first-spread layout</DialogTitle>
          <DialogDescription>
            Both layouts use your selected photos. The book changes only when you apply one.
          </DialogDescription>
        </DialogHeader>
        {available ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {proposals.map((proposal) => (
              <article key={proposal.id} aria-label={proposal.title} className="grid content-start gap-2 rounded-lg border border-border bg-background p-3">
                <h3 className="font-display text-xl leading-tight">{proposal.title}</h3>
                <p className="text-xs text-muted-foreground">{proposal.description}</p>
                <div className="studio-open-book overflow-hidden" aria-hidden="true">
                  {proposal.pages.map((page, index) => (
                    <div key={page.id} className="pointer-events-none min-w-0">
                      <StudioPageView page={page} images={images} palette={design.palette} font={design.front.font}
                        language={design.language} pageNumber={pageNumberFor(design, index)} />
                    </div>
                  ))}
                </div>
                <Button className="mt-1 min-h-11" onClick={() => onApply(proposal)}>Apply {proposal.title}</Button>
              </article>
            ))}
          </div>
        ) : (
          <p role="status" className="rounded-md border border-border bg-secondary p-3 text-sm">
            This spread or its photos changed. No layout was applied.
          </p>
        )}
        <Button variant="outline" className="min-h-11 justify-self-end" onClick={onClose}>{available ? "Keep current layout" : "Back to editor"}</Button>
        <p className="text-xs text-muted-foreground">Either way, your imported photos stay in Your photographs.</p>
      </DialogContent>
    </Dialog>
  );
}
