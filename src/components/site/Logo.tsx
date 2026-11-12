import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex items-baseline gap-1.5 whitespace-nowrap", className)} aria-label="Namibian Memory Books home">
      <span
        className={cn(
          "font-display text-2xl font-medium leading-none tracking-tight",
          light ? "text-ink-foreground" : "text-foreground",
        )}
      >
        Namibian
      </span>
      <span className="font-display text-xl italic leading-none text-primary">Memory Books</span>
    </Link>
  );
}
