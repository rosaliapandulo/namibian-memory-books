/** Keyboard shortcuts for the book editor. Pure helpers so the rules can be tested without a page. */

export type ShortcutAction =
  | { type: "undo" }
  | { type: "redo" }
  | { type: "delete" }
  | { type: "nudge"; dx: number; dy: number };

type KeyLike = { key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean };

/** What a key press means in the editor, or null when it is not ours. */
export function shortcutFor(e: KeyLike): ShortcutAction | null {
  if (e.altKey) return null;
  const mod = e.ctrlKey || e.metaKey;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (mod) {
    if (k === "z") return e.shiftKey ? { type: "redo" } : { type: "undo" };
    if (k === "y" && !e.shiftKey) return { type: "redo" };
    return null;
  }
  if (k === "Delete" || k === "Backspace") return { type: "delete" };
  const step = e.shiftKey ? 5 : 1;
  if (k === "ArrowLeft") return { type: "nudge", dx: -step, dy: 0 };
  if (k === "ArrowRight") return { type: "nudge", dx: step, dy: 0 };
  if (k === "ArrowUp") return { type: "nudge", dx: 0, dy: -step };
  if (k === "ArrowDown") return { type: "nudge", dx: 0, dy: step };
  return null;
}

/** True when the key press is going into a place where people type or pick, so shortcuts must stay out of the way. */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== "function") return false;
  return !!el.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"], [role="listbox"], [role="slider"], [role="spinbutton"], [role="radio"], [role="tab"], [role="menuitem"], [role="option"], [role="switch"], .studio-rail');
}

/** True while any dialog (preview, picker, confirm, menu panel) is open. */
export function isDialogOpen(doc: Document): boolean {
  return !!doc.querySelector('[role="dialog"], [role="alertdialog"]');
}
