import { useState, type KeyboardEvent } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { moneyLabel } from "@/lib/pricing/price-display";
import type { CodeState } from "@/lib/shop/use-cart-codes";

/** One code box for the cart: type it, check it with the shop, see the amount, take it off again. */
export function CodeField({ id, label, applyLabel, state, onApply, onRemove }: {
  id: string;
  label: string;
  applyLabel: string;
  state: CodeState;
  onApply: (code: string) => void;
  onRemove: () => void;
}) {
  const [input, setInput] = useState("");
  const applied = state.code !== "";
  const submit = () => onApply(input);
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { e.preventDefault(); submit(); }
  };
  return (
    <div className="space-y-1.5">
      <Label htmlFor={applied ? undefined : id}>{label}</Label>
      {applied ? (
        <div className="flex min-h-11 items-center justify-between gap-3 rounded-[4px] border border-border bg-background pl-3 pr-1">
          <span className="min-w-0 break-all text-sm">
            <span className="font-medium">{state.code}</span>
            <span className="text-muted-foreground"> · takes off {moneyLabel(state.cents)}</span>
          </span>
          <Button type="button" variant="ghost" size="sm" className="h-11 shrink-0 px-3 text-sm" onClick={() => { setInput(""); onRemove(); }} aria-label={`Remove ${label.toLowerCase()} ${state.code}`}>Remove</Button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Input id={id} className="h-11" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
          <Button type="button" variant="outline" className="h-11 shrink-0" disabled={state.checking || input.trim() === ""} onClick={submit}>
            {state.checking && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}{applyLabel}
          </Button>
        </div>
      )}
      <p role="status" aria-live="polite" className={state.message ? "text-sm text-destructive" : "sr-only"}>{state.message}</p>
    </div>
  );
}
