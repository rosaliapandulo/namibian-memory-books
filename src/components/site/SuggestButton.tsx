import { useEffect, useState } from "react";
import { SuggestDialog, type SuggestContext } from "./SuggestDialog";
import { flushOutbox } from "@/lib/suggestions/client";

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";
const STYLES = {
  link: `inline-flex min-h-11 items-center text-sm text-foreground underline underline-offset-4 hover:text-primary-deep ${FOCUS}`,
  bare: FOCUS,
  button: `inline-flex min-h-11 items-center justify-center rounded-[4px] border border-foreground/55 bg-transparent px-5 text-sm font-medium text-foreground hover:bg-muted ${FOCUS}`,
} as const;

/** Sends anything the outbox kept earlier, once, when the app loads online and again when the connection returns. */
export function useFlushSuggestOutbox(): void {
  useEffect(() => {
    void flushOutbox();
    const again = () => void flushOutbox();
    window.addEventListener("online", again);
    return () => window.removeEventListener("online", again);
  }, []);
}

/** A link or button that opens the suggestion dialog. `panel` says where the visitor was; the rest is optional. */
export function SuggestButton({ label, variant = "link", className, ...context }: SuggestContext & { label: string; variant?: "link" | "button" | "bare"; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${STYLES[variant]}${className ? ` ${className}` : ""}`}>{label}</button>
      {open && <SuggestDialog open={open} onOpenChange={setOpen} context={context} />}
    </>
  );
}
