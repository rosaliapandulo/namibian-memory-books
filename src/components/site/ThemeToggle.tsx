import { useRouterState } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isThemedPath, PREFS_INIT_SCRIPT } from "@/lib/prefs/apply";
import { LEGACY_THEME_KEY, setPrefs, usePrefs } from "@/lib/prefs/prefs";
import { useSystemDark } from "@/lib/prefs/PrefsApplier";

/** The old key the site used for the theme. The prefs store still reads it once and keeps it in step. */
export const THEME_KEY = LEGACY_THEME_KEY;
/** Inline script (runs before first paint): applies every saved display setting. Kept under this name for the root route. */
export const THEME_INIT_SCRIPT = PREFS_INIT_SCRIPT;

/** Quick light and dark switch for the footer. Same store as the Display menu, so the two never disagree. */
export function ThemeToggle() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const prefs = usePrefs();
  const systemDark = useSystemDark();
  if (!isThemedPath(pathname)) return null;
  const dark = prefs.theme === "dark" || (prefs.theme === "system" && systemDark);

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark}
      onClick={() => setPrefs({ theme: dark ? "light" : "dark" })}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}
