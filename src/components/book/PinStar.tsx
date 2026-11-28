import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Star toggle that sits on the corner of a tile. Put it next to the tile button, never inside it. */
export function PinStar({ name, pressed, onToggle, className }: { name: string; pressed: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={`Pin ${name}`}
      title={pressed ? `Unpin ${name}` : `Pin ${name}`}
      onClick={onToggle}
      className={cn(
        "absolute right-0 top-0 z-10 inline-flex size-7 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(pointer:coarse)]:size-11",
        pressed && "text-primary",
        className,
      )}
    >
      <Star className={cn("size-3.5 rounded-sm bg-card/80 [@media(pointer:coarse)]:size-5", pressed && "fill-current")} aria-hidden="true" />
    </button>
  );
}
