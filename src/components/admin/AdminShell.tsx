import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Boxes, ClipboardList, LayoutDashboard, Image, LibraryBig, Lightbulb, ListChecks, PanelTop, Stethoscope, Tag } from "lucide-react";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { unsavedGuard, useUnsaved } from "@/lib/admin/unsaved-guard";
import { Pill, focusRing, outlineBtn, primaryBtn, textBtn } from "./admin-ui";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@/components/ui/alert-dialog";

export const SECTIONS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "templates", label: "Templates", icon: LibraryBig },
  { id: "assets", label: "Assets", icon: Image },
  { id: "prices", label: "Prices", icon: Tag },
  { id: "coupons", label: "Coupons and gift cards", icon: Boxes },
  { id: "home", label: "Home page", icon: PanelTop },
  { id: "launch", label: "Launch checklist", icon: ListChecks },
  { id: "suggestions", label: "Suggestions", icon: Lightbulb },
  { id: "diagnose", label: "Diagnose", icon: Stethoscope },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

const isSection = (h: string): h is SectionId => SECTIONS.some((s) => s.id === h);
const fromHash = (): SectionId => {
  const h = typeof window === "undefined" ? "" : window.location.hash.replace(/^#/, "");
  return isSection(h) ? h : "overview";
};

/** Page frame for the console: header, side navigation (top tabs on narrow screens) and hash-linked sections. */
export function AdminShell({ children }: { children: (section: SectionId, go: (s: SectionId) => void) => ReactNode }) {
  const [section, setSection] = useState<SectionId>(fromHash);
  const [visited, setVisited] = useState<Set<SectionId>>(() => new Set([fromHash()]));
  const [pending, setPending] = useState<SectionId | null>(null);
  const [historyWarning, setHistoryWarning] = useState<SectionId | null>(null);
  const navigationTrigger = useRef<HTMLElement | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const continuing = useRef(false);
  const sectionDirty = useUnsaved(section);

  const show = useCallback((s: SectionId) => {
    setSection(s);
    setVisited((v) => (v.has(s) ? v : new Set(v).add(s)));
    setPending(null);
    setHistoryWarning((previous) => previous === s ? null : previous);
    if (window.location.hash !== `#${s}`) window.history.pushState(null, "", `#${s}`);
    requestAnimationFrame(() => window.scrollTo?.({ top: 0 }));
  }, []);

  const go = useCallback((s: SectionId) => {
    if (s !== section && unsavedGuard.has(section)) {
      navigationTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setPending(s);
      return;
    }
    show(s);
  }, [section, show]);

  useEffect(() => {
    const sync = () => {
      const s = fromHash();
      if (s !== section && pending !== null) {
        continuing.current = true;
        setPending(null);
      }
      setHistoryWarning((previous) => {
        if (s !== section && unsavedGuard.has(section)) return section;
        return previous && previous !== s && unsavedGuard.has(previous) ? previous : null;
      });
      setSection(s);
      setVisited((v) => (v.has(s) ? v : new Set(v).add(s)));
    };
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener("popstate", sync); };
  }, [section, pending]);

  const label = SECTIONS.find((s) => s.id === section)!.label;

  return (
    <div className="container-page py-10 max-[820px]:py-6">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-4xl font-medium leading-tight max-[820px]:text-3xl">Administration</h1>
          <p className="mt-1 text-sm text-muted-foreground">Orders, prices and what is left before launch.</p>
        </div>
        <Pill tone={AUTH_BYPASS ? "wait" : "good"}>{AUTH_BYPASS ? "Preview mode" : "Live"}</Pill>
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 min-[821px]:grid-cols-[13.5rem_minmax(0,1fr)]">
        <nav aria-label="Administration sections" className="max-[820px]:sticky max-[820px]:top-16 max-[820px]:z-30 max-[820px]:-mx-5 max-[820px]:border-b max-[820px]:border-border max-[820px]:bg-background max-[820px]:px-5 min-[821px]:sticky min-[821px]:top-24 min-[821px]:self-start">
          <ul className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-[820px]:py-1 min-[821px]:flex-col">
            {SECTIONS.map(({ id, label: l, icon: Icon }) => {
              const active = id === section;
              return (
                <li key={id} className="shrink-0">
                  <a
                    href={`#${id}`}
                    aria-current={active ? "page" : undefined}
                    onClick={(e) => { e.preventDefault(); go(id); }}
                    className={`flex min-h-11 items-center gap-3 rounded-[4px] border-l-2 px-3 text-sm whitespace-nowrap max-[820px]:rounded-none max-[820px]:border-b-2 max-[820px]:border-l-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ring)] ${active ? "border-primary bg-muted font-medium max-[820px]:bg-transparent" : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground max-[820px]:hover:bg-transparent"}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden />
                    {l}
                    {active && sectionDirty && <span className="rounded-[4px] border border-warning bg-warning/25 px-1.5 text-xs text-warning-foreground dark:text-warning">Unsaved</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <main ref={mainRef} id="admin-main" aria-label={label} tabIndex={-1} className="min-w-0">
          {historyWarning && historyWarning !== section && unsavedGuard.has(historyWarning) && (
            <div role="status" className="mb-6 rounded-[4px] border border-warning bg-warning/15 p-4">
              <p>Unsaved changes in {SECTIONS.find((s) => s.id === historyWarning)?.label} are still open. Reloading the page discards them.</p>
              <button type="button" className={textBtn} onClick={() => go(historyWarning)}>Return to those changes</button>
            </div>
          )}
          <AlertDialog open={pending !== null} onOpenChange={(open) => { if (!open) setPending(null); }}>
            <AlertDialogContent onCloseAutoFocus={(event) => { event.preventDefault(); if (continuing.current) { continuing.current = false; mainRef.current?.focus(); } else navigationTrigger.current?.focus(); }}>
              <AlertDialogTitle>You have unsaved changes.</AlertDialogTitle>
              <AlertDialogDescription>Your changes stay here while you visit another section. Reloading the page discards them.</AlertDialogDescription>
              <div className="mt-3 flex flex-wrap gap-2">
                <AlertDialogCancel className={primaryBtn}>Keep editing</AlertDialogCancel>
                <AlertDialogAction className={outlineBtn} onClick={() => { if (pending) { continuing.current = true; show(pending); } }}>Continue anyway</AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialog>
          {SECTIONS.filter((s) => visited.has(s.id)).map((s) => (
            <div key={s.id} id={`section-${s.id}`} hidden={s.id !== section}>{children(s.id, go)}</div>
          ))}
        </main>
      </div>
    </div>
  );
}
