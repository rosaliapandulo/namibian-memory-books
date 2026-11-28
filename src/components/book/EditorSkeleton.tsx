/** Shown straight away while the editor code and the saved draft load. Same layout as the studio, so nothing jumps. */
export function EditorSkeleton() {
  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-[70] flex flex-col bg-background">
      <div className="h-0.5 w-full overflow-hidden bg-border" aria-hidden="true"><div className="h-full w-1/3 animate-pulse bg-primary" /></div>
      <div className="flex items-center gap-3 border-b border-border px-4 py-3 md:px-6" aria-hidden="true">
        <div className="size-9 rounded bg-secondary" />
        <div className="space-y-2"><div className="h-5 w-40 rounded bg-secondary" /><div className="h-3 w-28 rounded bg-secondary/70" /></div>
        <div className="ml-auto hidden gap-2 sm:flex"><div className="h-9 w-24 rounded bg-secondary" /><div className="h-9 w-28 rounded bg-secondary" /></div>
      </div>
      <div className="flex min-h-0 flex-1" aria-hidden="true">
        <div className="hidden w-[76px] shrink-0 flex-col gap-3 border-r border-border bg-card p-3 md:flex">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-12 rounded bg-secondary/70" />)}</div>
        <div className="hidden w-72 shrink-0 space-y-4 border-r border-border bg-card p-5 lg:block"><div className="h-7 w-32 rounded bg-secondary" /><div className="h-24 rounded bg-secondary/70" /><div className="h-10 rounded bg-secondary/70" /></div>
        <div className="studio-canvas flex flex-1 items-center justify-center p-6"><div className="aspect-square w-full max-w-[340px] rounded-sm bg-card shadow-soft" /></div>
      </div>
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
        <p className="font-display text-3xl">Opening your book</p>
        <p className="mt-2 text-sm text-muted-foreground">Getting your pages and photos ready.</p>
      </div>
    </div>
  );
}

/** Placeholder for a tool panel that loads the first time it is opened. */
export function PanelSkeleton({ label, overlay = false }: { label: string; overlay?: boolean }) {
  return (
    <div role="status" aria-live="polite" className={overlay ? "fixed inset-0 z-50 grid place-items-center bg-background/80" : "space-y-3 py-2"}>
      <span className="sr-only">{label}</span>
      {overlay ? <p className="text-sm text-muted-foreground">{label}...</p> : <div aria-hidden="true" className="space-y-3"><div className="h-9 animate-pulse rounded bg-secondary" /><div className="grid grid-cols-2 gap-2">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="aspect-square animate-pulse rounded bg-secondary/70" />)}</div></div>}
    </div>
  );
}
