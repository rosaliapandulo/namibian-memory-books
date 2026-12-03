import { lazy, Suspense, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { buildSampleDesign } from "./sample-design";
import type { DesignTemplate } from "@/lib/book/design-templates";

const FlipBook = lazy(() => import("@/components/book/FlipBook").then((m) => ({ default: m.FlipBook })));

/** A sample book in one theme's design that the visitor can flip through before choosing it. */
export function TemplateFlipDialog({ template, onClose, onSelect }: { template: DesignTemplate | null; onClose: () => void; onSelect: (t: DesignTemplate) => void }) {
  const sample = useMemo(() => (template ? buildSampleDesign(template) : null), [template]);
  return (
    <Dialog open={template !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[94vh] max-w-[96vw] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{template?.name}</DialogTitle>
          <DialogDescription>Flip through a sample book in this design. The preview uses sample imagery, including generated illustrations. Your own photos go in the same places.</DialogDescription>
        </DialogHeader>
        {template && sample && (
          <Suspense fallback={<p role="status" className="py-20 text-center text-sm text-muted-foreground">Opening the book…</p>}>
            <FlipBook design={sample.design} images={sample.images} label={`${template.name} sample book`} />
          </Suspense>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Back to themes</Button>
          {template && <Button onClick={() => onSelect(template)}>Select this design</Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
