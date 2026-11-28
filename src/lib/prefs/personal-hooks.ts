import { useCallback } from "react";
import { getPrefs, setPrefs, usePrefs } from "./prefs";
import { dismissHint, isCollapsed, isHintVisible, listFor, recordsWithPinToggled, recordsWithRecent, withCollapsed } from "./personal";

/** Pins and recents for one kind of item ("clipart", "layout", "template", "theme"). Reads live from the prefs store. */
export function usePinsAndRecents(kind: string) {
  const prefs = usePrefs();
  const pins = listFor(prefs.pins, kind);
  const recents = listFor(prefs.recents, kind);
  /** Call when an item is really used (placed, applied, chosen), never on hover. */
  const addRecent = useCallback((id: string) => setPrefs({ recents: recordsWithRecent(getPrefs().recents, kind, id) }), [kind]);
  const togglePinned = useCallback((id: string) => setPrefs({ pins: recordsWithPinToggled(getPrefs().pins, kind, id) }), [kind]);
  return { pins, recents, addRecent, togglePinned };
}

/** Open or closed state of a panel section, remembered per id. Open by default. */
export function useCollapsed(id: string): [boolean, (closed: boolean) => void] {
  const prefs = usePrefs();
  const set = useCallback((closed: boolean) => setPrefs({ collapsed: withCollapsed(getPrefs().collapsed, id, closed) }), [id]);
  return [isCollapsed(prefs.collapsed, id), set];
}

/** Whether a hint may show, and how to dismiss it or switch every hint off. */
export function useHint(id: string) {
  const prefs = usePrefs();
  return {
    visible: isHintVisible(prefs.hintsOff, prefs.dismissedHints, id),
    dismiss: () => setPrefs({ dismissedHints: dismissHint(getPrefs().dismissedHints, id) }),
    turnAllOff: () => setPrefs({ hintsOff: true }),
  };
}
