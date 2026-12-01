/**
 * The undo and redo lists of the editor. They live outside the editor component so that changes made elsewhere on the
 * page (the Themes panel, Change look) enter the same list and one Ctrl+Z takes them back.
 */
export type History<T> = { past: T[]; future: T[] };

/** How many steps are kept. */
export const HISTORY_LIMIT = 40;

export const createHistory = <T,>(): History<T> => ({ past: [], future: [] });

/** Remember `before` as the state to return to; a new change ends any redo. */
export function recordChange<T>(h: History<T>, before: T): void {
  h.past = [...h.past.slice(-(HISTORY_LIMIT - 1)), before];
  h.future = [];
}

/** One step back. Returns the earlier state, or undefined when there is nothing to undo. */
export function undoStep<T>(h: History<T>, current: T): T | undefined {
  if (!h.past.length) return undefined;
  const previous = h.past[h.past.length - 1] as T;
  h.past = h.past.slice(0, -1);
  h.future = [...h.future, current];
  return previous;
}

/** One step forward. Returns the later state, or undefined when there is nothing to redo. */
export function redoStep<T>(h: History<T>, current: T): T | undefined {
  if (!h.future.length) return undefined;
  const next = h.future[h.future.length - 1] as T;
  h.future = h.future.slice(0, -1);
  h.past = [...h.past, current];
  return next;
}

/**
 * The Undo button on a message goes back to `before`. When that is still the newest step it is taken out of the list
 * (so the same change is not undone twice); when more edits followed, the list is left as it is.
 */
export function undoTo<T>(h: History<T>, before: T, current: T): void {
  if (h.past.length && h.past[h.past.length - 1] === before) undoStep(h, current);
}

export function clearHistory<T>(h: History<T>): void { h.past = []; h.future = []; }
