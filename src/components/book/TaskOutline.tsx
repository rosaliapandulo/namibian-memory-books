import { useEffect, useState } from "react";
import { HelpCircle, X } from "lucide-react";
import { getPrefs, setPrefs, usePrefs } from "@/lib/prefs/prefs";
import { dismissHint, isHintVisible } from "@/lib/prefs/personal";
import { outlineHintId, TASK_OUTLINES, type TaskOutlineId } from "@/lib/book/task-outlines";
import { cn } from "@/lib/utils";

/**
 * A short step list for a heavy task (slice S4). Shown the first time. "Close" hides it for now,
 * "Don't show again" remembers that (per task, in the same list as hints, with an "outline:" prefix),
 * and a "How this works" link always brings it back. Turning hints off in the Display menu stops the
 * automatic showing, but the link stays. Nothing here blocks the task.
 */
export function TaskOutline({ id, current, className, auto = true }: { id: TaskOutlineId; /** Zero-based step to highlight. */ current?: number; className?: string; /** False: only the "How this works" link shows until it is pressed. */ auto?: boolean }) {
  const outline = TASK_OUTLINES[id];
  const prefs = usePrefs();
  const [mounted, setMounted] = useState(false);
  const [closed, setClosed] = useState(false);
  const [asked, setAsked] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const shows = auto && isHintVisible(prefs.hintsOff, prefs.dismissedHints, outlineHintId(id));
  const open = asked || (shows && !closed);

  if (!open) {
    return (
      <button
        type="button"
        data-outline-link={id}
        onClick={() => setAsked(true)}
        className={cn("inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      >
        <HelpCircle className="size-4" aria-hidden="true" />How this works
      </button>
    );
  }

  const step = Math.max(0, Math.min(outline.steps.length - 1, current ?? 0));
  const close = () => { setAsked(false); setClosed(true); };
  const never = () => {
    setPrefs({ dismissedHints: dismissHint(getPrefs().dismissedHints, outlineHintId(id)) });
    setAsked(false);
    setClosed(true);
  };

  return (
    <section data-outline={id} aria-label={`How this works: ${outline.title}`} className={cn("rounded-md border border-border bg-secondary/60 p-3 text-sm text-foreground", className)}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 flex-1 font-medium">{outline.title}</h3>
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="-m-2 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <ol className="mt-2 space-y-1.5">
        {outline.steps.map((text, i) => (
          <li key={text} aria-current={i === step ? "step" : undefined} className={cn("flex gap-2 rounded px-1 py-0.5", i === step ? "bg-card font-medium text-foreground" : "text-muted-foreground")}>
            <span aria-hidden="true" className={cn("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border text-xs", i === step ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{i + 1}</span>
            <span className="min-w-0 flex-1">{text}</span>
          </li>
        ))}
      </ol>
      <button type="button" onClick={never} className="mt-1 min-h-11 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Don't show again
      </button>
    </section>
  );
}
