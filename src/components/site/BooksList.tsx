import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { BTN_FLAT, BTN_INK, CARD } from "@/components/site/layout";

export type BooksViewState = "loading" | "error" | "empty" | "list";

/**
 * What /books shows. The page used to render nothing when the account list came back empty, which looked like a
 * blank page; now every case has a view. A book on this device always counts, so a failed or slow account list
 * never hides it.
 */
export function booksViewState(input: { loading: boolean; failed: boolean; projectCount: number; hasDraft: boolean }): BooksViewState {
  const hasAny = input.hasDraft || input.projectCount > 0;
  if (hasAny) return "list";
  if (input.loading) return "loading";
  if (input.failed) return "error";
  return "empty";
}

/** A calm empty page: a heading, one plain line and one button. */
export function EmptyState({ title, body, action }: { title: string; body: ReactNode; action: { to: "/occasions" | "/shop" | "/create"; label: string } }) {
  return (
    <div className={`${CARD} px-6 py-12 text-center md:py-16`}>
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-muted-foreground">{body}</p>
      <Button asChild size="lg" className={`mt-8 ${BTN_FLAT}`}>
        <Link to={action.to}>{action.label}</Link>
      </Button>
    </div>
  );
}

/** The book being edited in this browser, shown first in the list. */
export function DraftRow({ title, savedAt }: { title: string; savedAt: string }) {
  const when = new Date(savedAt);
  return (
    <li className={`${CARD} flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between`}>
      <div className="min-w-0">
        <p className="eyebrow text-xs! text-muted-foreground">In progress on this device</p>
        <p className="mt-2 truncate font-display text-2xl">{title}</p>
        {!Number.isNaN(when.getTime()) && (
          <p className="mt-1 text-sm text-muted-foreground">
            Saved {when.toLocaleDateString("en-NA", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        )}
      </div>
      <Button asChild className={`shrink-0 ${BTN_FLAT} ${BTN_INK}`}>
        <Link to="/create" search={{}}>Continue editing</Link>
      </Button>
    </li>
  );
}
