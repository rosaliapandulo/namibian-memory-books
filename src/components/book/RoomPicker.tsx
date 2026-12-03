import { useEffect, useState } from "react";
import { Check, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export const ROOMS = [
  { id: "plain", label: "Plain", detail: "A quiet, neutral workspace", image: null },
  { id: "cafe", label: "Window Café", detail: "Warm light and a familiar table", image: "/preview-scenes/window-cafe-wide.webp" },
  { id: "sitting-room", label: "Sitting room", detail: "Soft light and familiar comforts", image: "/preview-scenes/sitting-room-wide.webp" },
  { id: "coastal-nook", label: "Coastal reading nook", detail: "Soft morning light and an open view", image: "/preview-scenes/coastal-nook.webp" },
  { id: "garden-veranda", label: "Garden veranda", detail: "Warm afternoon light and quiet greenery", image: "/preview-scenes/garden-veranda.webp" },
] as const;

export type Room = (typeof ROOMS)[number]["id"];
const preference = "nmb-editor-room";

export function useStudioRoom() {
  const [room, setRoom] = useState<Room>("cafe");
  useEffect(() => {
    try {
      const saved = ROOMS.find(({ id }) => id === localStorage.getItem(preference));
      if (saved) setRoom(saved.id);
    } catch {
      // The room is still available for this session if storage is blocked.
    }
  }, []);
  const select = (next: Room) => {
    setRoom(next);
    try { localStorage.setItem(preference, next); } catch { /* session only */ }
  };
  return [room, select] as const;
}

export function RoomPicker({ room, onChange }: { room: Room; onChange: (room: Room) => void }) {
  const [open, setOpen] = useState(false);
  const current = ROOMS.find(({ id }) => id === room) ?? ROOMS[1];
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="outline" className="min-h-9 [@media(pointer:coarse)]:min-h-11" aria-label={`Editor background: ${current.label}`}>
          <Image aria-hidden="true" />
          <span>Background</span>
          <span className="hidden border-l border-border pl-2 font-normal text-muted-foreground xl:inline">{current.label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label="Editor background"
        className="z-[60] max-h-[var(--radix-popover-content-available-height)] w-[min(23rem,calc(100vw-1.5rem))] overflow-y-auto p-3 motion-reduce:animate-none"
      >
        <p className="text-sm font-semibold">Choose your workspace</p>
        <p className="mb-3 text-xs text-muted-foreground">Only you see this. It won't appear in your book.</p>
        <div className="grid grid-cols-2 gap-2">
          {ROOMS.map(({ id, label, detail, image }) => (
            <button
              key={id}
              type="button"
              aria-pressed={room === id}
              onClick={() => { onChange(id); setOpen(false); }}
              className="relative overflow-hidden rounded-md border border-border text-left hover:border-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-secondary"
              title={detail}
            >
              {image ? <img src={image} alt="" className="aspect-video w-full object-cover" /> : <span aria-hidden="true" className="block aspect-video w-full bg-muted" />}
              <span className="flex min-h-10 items-center justify-between gap-1 px-2 py-1 text-xs font-medium">
                {label}{room === id && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
              </span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
