import { Check } from "lucide-react";
import { trimDimensions, type Trim } from "@/lib/book/trims";
import { cn } from "@/lib/utils";

/** Longest page edge of any trim we print, in mm: every outline is drawn against it so shapes compare true to scale. */
const SCALE_MM = 300;

/** The page shape drawn as a plain outline, to the common scale (a 30 cm square fills the box). */
export function TrimOutline({ trim, size = 40, className }: { trim: Pick<Trim, "widthMm" | "heightMm">; size?: number; className?: string }) {
  const w = Math.max(6, (trim.widthMm / SCALE_MM) * size);
  const h = Math.max(6, (trim.heightMm / SCALE_MM) * size);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false" className={className}>
      <rect x={(size - w) / 2 + 1} y={(size - h) / 2 + 1} width={w - 2} height={h - 2} rx={1.5} fill="none" stroke="currentColor" strokeWidth={2} />
    </svg>
  );
}

/**
 * A choice of page shapes: an outline, the name and the size in cm. Used on the product page and in the editor,
 * so both show the same shapes. `value` is a trim id.
 */
export function TrimPicker({ trims, value, onChange, label = "Size", className }: { trims: readonly Trim[]; value: string | undefined; onChange: (id: Trim["id"]) => void; label?: string; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="radiogroup" aria-label={label}>
      {trims.map((t) => {
        const on = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            title={`${t.name} (${trimDimensions(t)})`}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative flex min-h-[92px] w-[92px] flex-col items-center justify-center gap-1 rounded-[4px] border px-1 py-2 text-center text-xs text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              on ? "border-2 border-foreground text-foreground" : "border-border hover:border-foreground/40",
            )}
          >
            {on && <Check aria-hidden="true" className="absolute right-1 top-1 size-3.5 text-foreground" />}
            <TrimOutline trim={t} />
            <span className="font-medium leading-tight">{t.name}</span>
            <span className="leading-tight">{trimDimensions(t).replace(/ cm$/, "")}</span>
          </button>
        );
      })}
    </div>
  );
}
