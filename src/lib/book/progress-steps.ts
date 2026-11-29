import type { BuildProgress } from "@/lib/print/pdf/build";
/** Plain "Step X of Y" lines for the slow parts of ordering and making the print files. */

const ORDER_STEPS = ["Sending your order", "Checking the amounts", "Finishing up"] as const;

/** The line shown while an order is being placed. `step` is 1 to 3. */
export function orderProgressLine(step: number): string {
  const n = Math.max(1, Math.min(ORDER_STEPS.length, Math.round(step) || 1));
  return `Step ${n} of ${ORDER_STEPS.length}: ${ORDER_STEPS[n - 1]}.`;
}

type PrintProgress = BuildProgress;

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** The line shown while the print files are made: getting ready, then the interior, then the cover. */
export function printProgressLine(p: PrintProgress | null): string {
  const tail = " Keep this page open.";
  if (!p) return `Step 1 of 3: Getting ready.${tail}`;
  if (p.part === "interior") return `Step 2 of 3: Interior, ${lower(p.label)}.${tail}`;
  return `Step 3 of 3: Cover, ${/done/i.test(p.label) ? "finishing" : lower(p.label)}.${tail}`;
}
