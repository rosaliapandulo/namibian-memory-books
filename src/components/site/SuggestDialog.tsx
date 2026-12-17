import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FULL_MESSAGE, KEPT_MESSAGE, submitSuggestion } from "@/lib/suggestions/client";
import { LIMITS, SUGGEST_KINDS, validateSuggestion, type SuggestKind } from "@/lib/suggestions/suggest-model";

export interface SuggestContext {
  /** Where the visitor was, in plain words: "Clip art panel", "Product page". Never asked of the visitor. */
  panel: string;
  /** What they had typed in a search box, if anything. */
  query?: string | undefined;
  /** Chip chosen when the dialog opens. */
  kind?: SuggestKind | undefined;
  template?: string | undefined;
  size?: string | undefined;
}

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";
const FIELD = `w-full rounded-[4px] border border-foreground/55 bg-paper px-3 text-base text-foreground placeholder:text-muted-foreground ${FOCUS}`;

type Phase = { name: "form" } | { name: "sending" } | { name: "done"; kept: string | null };

/** One reusable dialog. The visitor sees a question, six chips and an optional email; the rest is captured for them. */
export function SuggestDialog({ open, onOpenChange, context, fetchImpl }: { open: boolean; onOpenChange: (open: boolean) => void; context: SuggestContext; fetchImpl?: typeof fetch }) {
  const uid = useId();
  const [text, setText] = useState(context.query?.trim() ?? "");
  const [kind, setKind] = useState<SuggestKind>(context.kind ?? "other");
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<{ text?: string; email?: string; form?: string }>({});
  const [phase, setPhase] = useState<Phase>({ name: "form" });
  const inFlight = useRef(false);
  const thankYouRef = useRef<HTMLHeadingElement>(null);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (phase.name === "sending" || inFlight.current) return;
    const payload = {
      kind, text, email, website: trap,
      query: context.query ?? "", panel: context.panel, template: context.template ?? "", size: context.size ?? "",
      page: typeof window === "undefined" ? "" : window.location.pathname,
    };
    const checked = validateSuggestion(payload);
    if (!checked.ok) {
      if (checked.honeypot) { setPhase({ name: "done", kept: null }); return; }
      setErrors(checked.field === "email" ? { email: checked.message } : { text: checked.message });
      return;
    }
    setErrors({});
    setPhase({ name: "sending" });
    inFlight.current = true;
    const r = await submitSuggestion(checked.value, fetchImpl).finally(() => { inFlight.current = false; });
    if (r.kind === "sent") setPhase({ name: "done", kept: null });
    else if (r.kind === "kept") setPhase({ name: "done", kept: KEPT_MESSAGE });
    else { setErrors({ form: r.kind === "full" ? FULL_MESSAGE : r.message }); setPhase({ name: "form" }); }
  };

  const finished = phase.name === "done";
  useEffect(() => {
    if (open && finished) thankYouRef.current?.focus();
  }, [open, finished]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] max-w-md gap-5 overflow-y-auto rounded-[4px] border-border bg-paper p-6 text-foreground max-sm:p-4" onOpenAutoFocus={(e) => { if (!finished) { e.preventDefault(); document.getElementById(`${uid}-text`)?.focus(); } }}>
        {finished ? (
          <div role="status" className="space-y-4">
            <DialogTitle ref={thankYouRef} tabIndex={-1} className="font-display text-2xl font-medium leading-tight tracking-normal">Thank you</DialogTitle>
            <DialogDescription className="text-base text-foreground">{phase.kept ?? "We read every suggestion."}</DialogDescription>
            <button type="button" onClick={() => onOpenChange(false)} className={`inline-flex h-11 items-center justify-center rounded-[4px] bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-deep ${FOCUS}`}>Close</button>
          </div>
        ) : (
          <form onSubmit={(e) => void send(e)} noValidate className="space-y-5">
            <DialogTitle className="font-display text-2xl font-medium leading-tight tracking-normal">Tell us what is missing</DialogTitle>
            <DialogDescription className="sr-only">Say what you could not find. Your email is optional.</DialogDescription>

            <div>
              <label htmlFor={`${uid}-text`} className="mb-1.5 block text-sm font-medium">What were you looking for?</label>
              <textarea
                id={`${uid}-text`} rows={4} maxLength={LIMITS.text} required value={text}
                onChange={(e) => setText(e.target.value)}
                aria-invalid={errors.text ? true : undefined} aria-describedby={errors.text ? `${uid}-text-error` : undefined}
                className={`${FIELD} min-h-[7rem] py-2.5`}
              />
              {errors.text && <p id={`${uid}-text-error`} role="alert" className="mt-1.5 text-sm text-destructive">{errors.text}</p>}
            </div>

            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">What is it?</legend>
              <div className="flex flex-wrap gap-2">
                {SUGGEST_KINDS.map((k) => (
                  <label key={k.id} className={`inline-flex min-h-11 cursor-pointer items-center rounded-[4px] border px-3 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--ring)] ${kind === k.id ? "border-foreground bg-secondary font-medium" : "border-foreground/55 hover:bg-muted"}`}>
                    <input type="radio" name={`${uid}-kind`} value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} className="sr-only" />
                    {k.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor={`${uid}-email`} className="mb-1.5 block text-sm font-medium">Email <span className="font-normal text-muted-foreground">(optional)</span></label>
              <input
                id={`${uid}-email`} type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={errors.email ? true : undefined} aria-describedby={`${uid}-email-help${errors.email ? ` ${uid}-email-error` : ""}`}
                className={`${FIELD} h-11`}
              />
              <p id={`${uid}-email-help`} className="mt-1.5 text-sm text-muted-foreground">So we can tell you when it is added. We use it for nothing else.</p>
              {errors.email && <p id={`${uid}-email-error`} role="alert" className="mt-1.5 text-sm text-destructive">{errors.email}</p>}
            </div>

            <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
              <label>Leave this empty<input type="text" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
            </div>

            {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}

            <button type="submit" disabled={phase.name === "sending"} className={`inline-flex h-11 w-full items-center justify-center rounded-[4px] bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-deep disabled:opacity-60 ${FOCUS}`}>
              {phase.name === "sending" ? "Sending" : "Send suggestion"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
