import { useState } from "react";
import { Check, ChevronDown, OctagonAlert, TriangleAlert } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { PreflightItem, PreflightResult } from "@/lib/book/preflight";
import { cn } from "@/lib/utils";

const SHOWN_PLACES = 6;

/**
 * "Checks before you order": a count, then each problem with the pages to visit. It never stops the order.
 * A block level problem asks for one tick ("I understand") before the order button works; the tick is owned by the dialog.
 */
export function PreflightBlock({ result, pending, acknowledged, onAcknowledge, onGoToPage }: {
  result: PreflightResult; pending: number; acknowledged: boolean; onAcknowledge: (value: boolean) => void; onGoToPage: (pageId: string) => void;
}) {
  const [open, setOpen] = useState(result.problemCount > 0);
  const clear = result.problemCount === 0;
  const summary = pending > 0 ? "Checking your photos…" : clear ? "All clear" : `${result.problemCount} thing${result.problemCount === 1 ? "" : "s"} to look at`;
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-[4px] border border-border bg-card" data-testid="preflight">
      <CollapsibleTrigger className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
          {clear && pending === 0 ? <Check aria-hidden="true" className="size-4 shrink-0 text-success" /> : <TriangleAlert aria-hidden="true" className={cn("size-4 shrink-0", result.blockCount ? "text-destructive" : "text-primary")} />}
          Checks before you order
        </span>
        <span className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
          <span data-testid="preflight-count">{summary}</span>
          <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform", open && "rotate-180")} />
        </span>
      </CollapsibleTrigger>
      <p data-testid="preflight-tally" className="px-4 pb-2 text-sm text-muted-foreground">{clear ? `All ${result.checksTotal} checks are ready.` : `${result.checksReady} of ${result.checksTotal} checks are ready. ${result.problemCount} need${result.problemCount === 1 ? "s" : ""} a look.`}</p>
      <CollapsibleContent className="space-y-3 border-t border-border px-4 py-3">
        {clear ? (
          <p className="text-sm text-muted-foreground">We found nothing that would spoil the print{result.unmeasuredPhotos > 0 ? `, but we could not read the size of ${result.unmeasuredPhotos} photo${result.unmeasuredPhotos === 1 ? "" : "s"}` : ""}.</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">You can still order. These may not print the way you expect.</p>
            <ul className="space-y-3">{result.items.map((item) => <Row key={item.id} item={item} onGoToPage={onGoToPage} />)}</ul>
            {result.needsAcknowledge && (
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0" checked={acknowledged} onChange={(e) => onAcknowledge(e.target.checked)} />
                <span>I understand that the problems marked "Needs attention" may print badly, and I want to order anyway.</span>
              </label>
            )}
          </>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

function Row({ item, onGoToPage }: { item: PreflightItem; onGoToPage: (pageId: string) => void }) {
  const block = item.severity === "block";
  const Icon = block ? OctagonAlert : TriangleAlert;
  const places = item.locations.slice(0, SHOWN_PLACES);
  return (
    <li className="flex gap-3 text-sm" data-severity={item.severity}>
      <Icon aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", block ? "text-destructive" : "text-primary")} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-medium"><span className={cn("mr-2 text-xs font-semibold uppercase tracking-wide", block ? "text-destructive" : "text-muted-foreground")}>{block ? "Needs attention" : "Check"}</span>{item.title}</p>
        {item.detail && <p className="text-muted-foreground">{item.detail}</p>}
        <p className="text-muted-foreground">{item.fix}</p>
        {places.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {places.map((l) => (
              <button key={l.pageId} type="button" aria-label={`Go to ${l.label.toLowerCase()}`} onClick={() => onGoToPage(l.pageId)}
                className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Go to {l.pageNumber ? `page ${l.pageNumber}` : l.label.toLowerCase()}
              </button>
            ))}
            {item.locations.length > SHOWN_PLACES && <span className="inline-flex min-h-11 items-center text-xs text-muted-foreground">and {item.locations.length - SHOWN_PLACES} more</span>}
          </div>
        )}
      </div>
    </li>
  );
}
