import type { ReactNode } from "react";
import { usePricesShared } from "@/lib/pricing/price-store";

/** Small shared pieces for the admin screens: paper cards, status pills, the N$ field and text buttons. */

export const FOCUS_RING = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";
const BORDER_3_1 = "border-foreground/55";

export function AdminCard({ id, title, help, children }: { id?: string; title: string; help?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id ? `${id}-title` : undefined} className="rounded-[4px] border border-border bg-card p-6 max-[820px]:p-4">
      <h3 id={id ? `${id}-title` : undefined} className="font-display text-2xl font-medium leading-tight">{title}</h3>
      {help && <p className="mt-1 text-sm text-muted-foreground">{help}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export type Tone = "good" | "off" | "wait" | "bad" | "info";
const PILL: Record<Tone, string> = {
  info: "border-primary/40 bg-primary/10 text-primary-deep",
  good: "border-success/50 bg-success/10 text-success",
  off: "border-border bg-muted text-muted-foreground",
  wait: "border-warning bg-warning/25 text-warning-foreground dark:text-warning",
  bad: "border-destructive/50 bg-destructive/10 text-destructive",
};
const DOT: Record<Tone, string> = { good: "bg-success", off: "bg-muted-foreground", wait: "bg-warning-foreground", bad: "bg-destructive", info: "bg-primary" };

/** Maps an order-status tone onto a pill tone. */
export const orderTone = (t: string): Tone => (t === "success" ? "good" : t === "warning" ? "wait" : t === "danger" ? "bad" : t === "primary" ? "info" : "off");

/** Text plus colour plus a dot, never colour alone. */
export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 rounded-[4px] border px-2 text-xs font-medium ${PILL[tone]}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${DOT[tone]}`} />
      {children}
    </span>
  );
}

/** A 44px numeric field with a fixed unit shown inside it. The accessible name comes from `label`. */
export function UnitInput({ id, invalid, label, value, onChange, unit = "N$", width = "w-36", inputMode = "decimal", align = "text-right" }: {
  id?: string; invalid?: boolean;
  label: string; value: string; onChange: (v: string) => void; unit?: string; width?: string; inputMode?: "decimal" | "numeric"; align?: string;
}) {
  return (
    <span className={`relative inline-flex h-11 ${width} items-center rounded-[4px] border ${invalid ? "border-destructive" : BORDER_3_1} bg-paper focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[var(--ring)]`}>
      <span aria-hidden className="pointer-events-none pl-3 text-sm text-muted-foreground">{unit}</span>
      <input
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid && id ? `${id}-error` : undefined}
        aria-label={label}
        inputMode={inputMode}
        placeholder=""
        className={`h-full min-w-0 flex-1 bg-transparent px-3 ${align} text-base tabular-nums outline-none placeholder:text-muted-foreground/60`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </span>
  );
}

export const fieldCls = `h-11 rounded-[4px] border ${BORDER_3_1} bg-paper px-3 text-base ${FOCUS_RING}`;
export const textBtn = `inline-flex min-h-11 items-center rounded-[4px] px-3 text-sm font-medium underline-offset-4 hover:underline ${FOCUS_RING}`;
export const primaryBtn = `inline-flex h-11 items-center justify-center rounded-[4px] bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-deep ${FOCUS_RING}`;
/** The one main action of a view. Blue, like the storefront. Other actions use primaryBtn (neutral), outlineBtn or textBtn. */
export const ctaBtn = `inline-flex h-11 items-center justify-center rounded-[4px] bg-cta px-6 text-sm font-medium text-cta-foreground hover:brightness-90 ${FOCUS_RING}`;
export const outlineBtn = `inline-flex h-11 items-center justify-center rounded-[4px] border ${BORDER_3_1} bg-transparent px-5 text-sm font-medium hover:bg-muted ${FOCUS_RING}`;

export const tableCls = "w-full border-collapse text-left text-sm max-[820px]:block";
export const theadCls = "max-[820px]:sr-only";
export const trCls = "border-b border-border last:border-0 max-[820px]:block max-[820px]:py-3";
export const thRowCls = "py-2 pr-4 text-left font-medium max-[820px]:block max-[820px]:pb-1";
export const thColCls = "pb-2 pr-4 text-xs font-medium uppercase tracking-wide text-muted-foreground";
export const tdCls = "py-2 pr-4 align-middle max-[820px]:flex max-[820px]:items-center max-[820px]:justify-between max-[820px]:gap-3 max-[820px]:py-1 max-[820px]:pr-0 before:max-[820px]:content-[attr(data-label)] before:max-[820px]:text-sm before:max-[820px]:text-muted-foreground";

/** The quiet "where your changes live" indicator shown in panel headers. */
export function SavedHere() {
  const shared = usePricesShared();
  return (
    <span className="inline-flex items-center gap-2 rounded-[4px] border border-border px-2.5 py-1 text-xs text-muted-foreground">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
      {shared ? "Saved for everyone" : "Saved in this browser only for now"}
    </span>
  );
}

export function PanelHeader({ id, title, intro, aside }: { id?: string; title: string; intro?: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
      <div className="max-w-2xl">
        <h2 id={id} className="font-display text-3xl font-medium leading-tight">{title}</h2>
        {intro && <p className="mt-1 text-sm text-muted-foreground">{intro}</p>}
      </div>
      {aside}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-[4px] border border-dashed border-border px-6 py-10 text-center">
      <p className="font-display text-xl">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
export const focusRing = FOCUS_RING;
