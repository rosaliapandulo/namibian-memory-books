import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useHint } from "@/lib/prefs/personal-hooks";

/** A small first-use note. Shows after mount (no layout jump on load), can be closed, and never blocks the editor. */
export function Hint({ id, children }: { id: string; children: ReactNode }) {
  const { visible, dismiss, turnAllOff } = useHint(id);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !visible) return null;
  return (
    <div role="note" data-hint={id} className="rounded-md border border-border bg-secondary/60 p-3 text-sm text-foreground">
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 flex-1">{children}</p>
        <button
          type="button"
          aria-label="Close hint"
          onClick={dismiss}
          className="-m-2 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <button type="button" onClick={turnAllOff} className="mt-1 min-h-11 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
        Don't show hints again
      </button>
    </div>
  );
}
