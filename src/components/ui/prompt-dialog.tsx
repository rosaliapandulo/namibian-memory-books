import { useCallback, useRef, useState, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export interface PromptOptions {
  title: string;
  description?: string;
  /** Starting text, usually the current name. */
  defaultValue?: string;
  /** Label of the button that saves. Defaults to "Save". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** Shown when the field is empty. */
  emptyMessage?: string;
}

/**
 * In-app replacement for window.prompt. `prompt(...)` resolves the trimmed text, or null when cancelled.
 * Render `dialog` once. Focus moves to the field, Enter saves, Escape cancels, focus returns to the opener.
 */
export function usePrompt(): { prompt: (options: PromptOptions) => Promise<string | null>; dialog: ReactNode } {
  const [options, setOptions] = useState<PromptOptions | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const resolver = useRef<((value: string | null) => void) | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const settle = useCallback((result: string | null) => {
    resolver.current?.(result);
    resolver.current = null;
    setOptions(null);
  }, []);

  const prompt = useCallback((next: PromptOptions) => {
    resolver.current?.(null);
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setValue(next.defaultValue ?? "");
    setError("");
    return new Promise<string | null>((resolve) => {
      resolver.current = resolve;
      setOptions(next);
    });
  }, []);

  const submit = () => {
    const text = value.trim();
    if (!text) { setError(options?.emptyMessage ?? "Type a name first."); return; }
    settle(text);
  };

  const dialog = (
    <AlertDialog open={options !== null} onOpenChange={(open) => { if (!open) settle(null); }}>
      <AlertDialogContent
        className="max-w-md rounded-2xl"
        onOpenAutoFocus={(event) => { event.preventDefault(); const el = document.getElementById("prompt-dialog-input") as HTMLInputElement | null; el?.focus(); el?.select(); }}
        onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus(); }}
      >
        <form onSubmit={(event) => { event.preventDefault(); submit(); }} className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>{options?.title}</AlertDialogTitle>
            <AlertDialogDescription className={options?.description ? undefined : "sr-only"}>{options?.description ?? options?.title}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-1.5">
            <input
              id="prompt-dialog-input"
              type="text"
              value={value}
              onChange={(event) => { setValue(event.target.value); if (error) setError(""); }}
              aria-label={options?.title}
              aria-invalid={error ? true : undefined}
              className="h-11 w-full rounded-xl border border-input bg-card px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
          <AlertDialogFooter className="gap-2 sm:space-x-0">
            <AlertDialogCancel type="button" className="min-h-11">{options?.cancelLabel ?? "Cancel"}</AlertDialogCancel>
            <Button type="submit" variant="cta" className="min-h-11">{options?.confirmLabel ?? "Save"}</Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { prompt, dialog };
}
