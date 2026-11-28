/**
 * The interim way an order records that the customer wants the finishing service: a line in the order notes,
 * written by placeOrder (and by preview orders), next to the discount and tracking lines:
 *   [Finishing: yes, 2 books, 50000 cents]     the fee the server worked out, for the books that asked
 *   [Finishing: yes]                           asked, but the shop had no price yet (a quote request)
 * Pure helpers to build it, read it (orders list, tracking page, admin, emails) and hide it from the customer's own
 * words, like src/lib/shop/discount-note.ts. When the database gets a real column this file is the only thing to replace.
 */
export interface OrderFinishing {
  /** Books that asked for it; null when the line does not say. */
  books: number | null;
  /** The fee charged; null while it is only a quote request. */
  cents: number | null;
}

const LINE = /\[Finishing: yes(?:, (\d+) books?)?(?:, (\d+) cents)?\]/;

const whole = (s: string | undefined): number | null => (s !== undefined && Number.isInteger(Number(s)) ? Number(s) : null);

/** The request the server stored in the notes, or null when the customer did not ask. */
export function parseFinishingNote(notes: string | null | undefined): OrderFinishing | null {
  const m = typeof notes === "string" ? LINE.exec(notes) : null;
  return m ? { books: whole(m[1]), cents: whole(m[2]) } : null;
}

/** The line to store, or an empty string when no book asked for the service. `cents: null` records a quote request. */
export function buildFinishingNote(f: { books: number; cents: number | null }): string {
  if (!Number.isInteger(f.books) || f.books < 1) return "";
  if (f.cents === null || !Number.isInteger(f.cents) || f.cents < 0) return "[Finishing: yes]";
  return `[Finishing: yes, ${f.books} book${f.books === 1 ? "" : "s"}, ${f.cents} cents]`;
}

/** The labelled amount for the order summary, or null when nothing was charged for it. */
export function finishingRow(f: OrderFinishing | null): { label: string; cents: number } | null {
  return f && f.cents !== null ? { label: "Finishing service", cents: f.cents } : null;
}

/** The customer's own words, without the line the shop added. */
export function stripFinishingNote(notes: string | null | undefined): string {
  return typeof notes === "string" ? notes.replace(LINE, "").replace(/\n{2,}/g, "\n").trim() : "";
}

/** True when a saved book design carries the finishing request (set by the order dialog when the customer ticks it). */
export function designWantsFinishing(design: unknown): boolean {
  return !!design && typeof design === "object" && (design as { finishingService?: unknown }).finishingService === true;
}

/** How many of these book designs asked for the finishing service: one fee each, whatever the number of copies. */
export function countFinishingBooks(designs: unknown[]): number {
  return designs.filter(designWantsFinishing).length;
}
