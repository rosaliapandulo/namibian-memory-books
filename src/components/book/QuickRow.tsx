import type { ReactNode } from "react";

export interface QuickItem {
  id: string;
  label: string;
  /** Small picture or text shown in the button. */
  content: ReactNode;
  /** Does the same as the normal item in the panel. */
  onUse: () => void;
}

function Row({ title, items }: { title: string; items: QuickItem[] }) {
  if (!items.length) return null;
  return (
    <section aria-label={title}>
      <p className="mb-1 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">{title}</p>
      <div className="-mx-1 flex gap-1.5 overflow-x-auto overscroll-x-contain px-1 pb-1">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            aria-label={`${it.label}, from ${title.toLowerCase()}`}
            title={it.label}
            onClick={it.onUse}
            className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-card p-1 hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(pointer:coarse)]:size-16"
          >
            {it.content}
          </button>
        ))}
      </div>
    </section>
  );
}

/** "Pinned" and "Recent" rows for the top of a panel. Each row is hidden when it is empty. */
export function QuickRow({ pinned, recent }: { pinned: QuickItem[]; recent: QuickItem[] }) {
  if (!pinned.length && !recent.length) return null;
  return (
    <div className="space-y-2" data-testid="quick-rows">
      <Row title="Pinned" items={pinned} />
      <Row title="Recent" items={recent} />
    </div>
  );
}
