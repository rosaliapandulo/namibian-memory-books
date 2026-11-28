import { useRouterState } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore } from "react";
import { applyToRoot, isThemedPath, prefsToAttrs } from "./apply";
import { getPrefs, subscribePrefs } from "./prefs";

const DARK_QUERY = "(prefers-color-scheme: dark)";

const subscribeSystemDark = (fn: () => void) => {
  const mq = window.matchMedia?.(DARK_QUERY);
  mq?.addEventListener?.("change", fn);
  return () => mq?.removeEventListener?.("change", fn);
};
const systemDarkNow = () => !!window.matchMedia?.(DARK_QUERY).matches;

/** True when the device asks for a dark look. False on the server. */
export function useSystemDark(): boolean {
  return useSyncExternalStore(subscribeSystemDark, systemDarkNow, () => false);
}

/**
 * Keeps the attributes on <html> in step with the saved preferences (the inline script in the head did the first paint).
 * It reads the store directly instead of through the hook, so the first client render never wipes what the script set.
 */
export function PrefsApplier() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const apply = () =>
      applyToRoot(document.documentElement, prefsToAttrs(getPrefs(), { systemDark: systemDarkNow(), themed: isThemedPath(pathname) }));
    apply();
    const off = subscribePrefs(apply);
    const mq = window.matchMedia?.(DARK_QUERY);
    mq?.addEventListener?.("change", apply);
    return () => {
      off();
      mq?.removeEventListener?.("change", apply);
    };
  }, [pathname]);
  return null;
}
