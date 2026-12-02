import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logo-paths";

/** The Goodness Bindery wordmark as vector outlines. It takes the text colour around it; set the height with className. */
export function LogoMark({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} className={cn("block h-12 w-auto", className)} aria-hidden="true" focusable="false">
      <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}

/** The wordmark as the link home. */
export function Logo({ className, markClassName, light }: { className?: string | undefined; markClassName?: string | undefined; light?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Goodness Bindery home"
      className={cn(
        "inline-flex shrink-0 items-center rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        light ? "text-ink-foreground" : "text-foreground",
        className,
      )}
    >
      <LogoMark className={markClassName} />
    </Link>
  );
}
