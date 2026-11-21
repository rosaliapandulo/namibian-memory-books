import { useRouterState } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export const THEME_KEY = "nmb-theme";
// Dark mode covers the whole site except the print file page, which must stay white. The book pages themselves keep their paper colours.
const isThemedPath = (path: string) => !/^\/print(\/|$)/.test(path);

/** Inline script (runs before first paint) that applies the saved theme on themed pages. */
export const THEME_INIT_SCRIPT = `try{var p=location.pathname;if(!/^\\/print(\\/|$)/.test(p)&&localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

function readStored(): "light" | "dark" {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function ThemeToggle() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const themed = isThemedPath(pathname);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme(readStored());
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", themed && theme === "dark");
  }, [themed, theme]);

  if (!themed) return null;
  const dark = theme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark}
      onClick={() => {
        const next = dark ? "light" : "dark";
        setTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          /* preference just won't persist */
        }
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}
