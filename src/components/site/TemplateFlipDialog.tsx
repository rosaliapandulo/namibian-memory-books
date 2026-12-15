import { lazy, Suspense, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudioCoverView } from "@/components/book/StudioBook";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { buildSampleDesign } from "./sample-design";
import { trimAspect } from "@/lib/book/trims";
import type { DesignTemplate } from "@/lib/book/design-templates";
import "./template-reader.css";

const FlipBook = lazy(() => import("@/components/book/FlipBook").then((m) => ({ default: m.FlipBook })));

/** Keep reading chrome separate from the action that opens the editor. */
export function TemplateFlipDialog({
  template,
  backLabel = "Close preview",
  onClose,
  onSelect,
}: {
  template: DesignTemplate | null;
  backLabel?: string;
  onClose: () => void;
  onSelect: (t: DesignTemplate) => void;
}) {
  const sample = useMemo(() => (template ? buildSampleDesign(template) : null), [template]);
  const [controlsContainer, setControlsContainer] = useState<HTMLDivElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const renderStill = (message: string) => sample && (
    <figure className="template-reader-still">
      <StudioCoverView cover={sample.design.front} binding={sample.design.binding} images={sample.images} palette={sample.design.palette} small />
      <figcaption role="status">{message}</figcaption>
    </figure>
  );

  return (
    <Dialog open={template !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        className="template-reader"
        onOpenAutoFocus={() => { opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; }}
        onCloseAutoFocus={(event) => {
          if (!opener.current?.isConnected) return;
          event.preventDefault();
          opener.current.focus();
          opener.current = null;
        }}
      >
        <DialogHeader className="template-reader-heading">
          <span className="template-reader-kicker">Design preview</span>
          <DialogTitle>{template?.name}</DialogTitle>
          <DialogDescription>Sample photos and illustrations. Use your own photos when you make the book.</DialogDescription>
        </DialogHeader>
        <div className="template-reader-stage" style={{ "--reader-spread-aspect": 2 * trimAspect(sample?.design.sizeId) } as CSSProperties}>
          {template && sample && (
            <Suspense fallback={renderStill("Opening the sample.")}>
              <FlipBook
                design={sample.design}
                images={sample.images}
                controlsContainer={controlsContainer}
                label={`${template.name} sample book`}
                fallback={renderStill("The interactive sample could not load. You can still use this design.")}
              />
            </Suspense>
          )}
        </div>
        <div className="template-reader-footer">
          <Button type="button" variant="ghost" onClick={onClose}>{backLabel}</Button>
          <div className="template-reader-controls" ref={setControlsContainer} />
          {template && <Button type="button" variant="ink" onClick={() => onSelect(template)}>Use this design <ArrowRight aria-hidden="true" /></Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
