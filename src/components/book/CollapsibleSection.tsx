import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useCollapsed } from "@/lib/prefs/personal-hooks";
import { cn } from "@/lib/utils";

/** A panel section with a button heading. Remembers open or closed per id, open by default. Never animates. */
export function CollapsibleSection({ id, title, summary, children, className }: { id: string; title: string; summary?: string; children: ReactNode; className?: string }) {
  const [closed, setClosed] = useCollapsed(id);
  const bodyId = useId();
  return (
    <section className={className}>
      <h3 className="m-0">
        <button
          type="button"
          aria-expanded={!closed}
          aria-controls={bodyId}
          onClick={() => setClosed(!closed)}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-md text-left text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>{title}{closed && summary ? <span className="ml-2 font-normal normal-case tracking-normal">{summary}</span> : null}</span>
          <ChevronDown aria-hidden="true" className={cn("size-4 shrink-0", closed && "-rotate-90")} />
        </button>
      </h3>
      <div id={bodyId} hidden={closed}>{children}</div>
    </section>
  );
}
