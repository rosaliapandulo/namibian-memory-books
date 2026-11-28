import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Wordmark: one line in the display face (Cormorant), no italic. */
export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center whitespace-nowrap", className)} aria-label="Namibian Memory Books home">
      <span
        className={cn(
          "font-display text-[19px] font-medium sm:text-[22px] leading-none tracking-[-0.01em]",
          light ? "text-ink-foreground" : "text-foreground",
        )}
      >
        Namibian Memory Books
      </span>
    </Link>
  );
}
