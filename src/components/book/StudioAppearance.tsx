import { Armchair, Image, Palette } from "lucide-react";
import { PopoverClose } from "@radix-ui/react-popover";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ROOMS, type Room } from "./RoomPicker";
import type { CafeMode } from "./CafeWorkspace";
import type { StudioReaderMode } from "@/lib/book/studio-location";
import { TAB_PALETTES, type TabPalette } from "./editor-tab-palettes";

export function StudioAppearance({ room, palette, onRoomChange, onPaletteChange, onTryCafe, presentation, onPresentationChange }: {
  room: Room;
  presentation?: StudioReaderMode | undefined;
  onPresentationChange?: (mode: StudioReaderMode) => void;
  onTryCafe?: ((mode: CafeMode) => void) | undefined;
  palette: TabPalette;
  onRoomChange: (room: Room) => void;
  onPaletteChange: (palette: TabPalette) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="outline" aria-label="Appearance" title="Appearance" className="studio-appearance-trigger">
          <Palette aria-hidden="true" /><span>Appearance</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Appearance" align="end" collisionPadding={12}
        className="z-[60] max-h-[var(--radix-popover-content-available-height)] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto p-3 motion-reduce:animate-none">
        <p className="mb-2 text-xs text-muted-foreground">Only you see these settings. They won’t appear in your book.</p>
        {presentation && onPresentationChange && <div role="group" aria-label="Book presentation" className="mb-3 grid grid-cols-2 gap-2">
          <p className="col-span-2 text-xs font-medium text-muted-foreground">Book presentation</p>
          <Button type="button" size="sm" className="min-h-11" variant={presentation === "reading" ? "secondary" : "outline"}
            aria-pressed={presentation === "reading"} onClick={() => onPresentationChange("reading")}>Floating</Button>
          <Button type="button" size="sm" className="min-h-11" variant={presentation === "tabletop" ? "secondary" : "outline"}
            aria-pressed={presentation === "tabletop"} onClick={() => onPresentationChange("tabletop")}>Tabletop</Button>
        </div>}
        <div role="group" aria-label="Workspace background" className="grid grid-cols-2 gap-2">
          {ROOMS.map(({ id, label, detail, image }) => (
            <button key={id} type="button" aria-pressed={room === id} title={detail} onClick={() => onRoomChange(id)}
              className="overflow-hidden rounded-lg border border-border text-left hover:border-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-secondary">
              {image ? <img src={image} alt="" className="aspect-video w-full object-cover" /> : <span aria-hidden="true" className="block aspect-video bg-muted" />}
              <span className="flex min-h-11 items-center px-2 text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>
        {onTryCafe && <div className="mt-2" role="group" aria-label="Compare café versions">
          <p className="mb-1 text-xs font-medium text-muted-foreground">Compare two café seats</p>
          <div className="grid grid-cols-2 gap-2">
            <PopoverClose asChild><Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => onTryCafe("photo")}><Image aria-hidden="true" />Photo café</Button></PopoverClose>
            <PopoverClose asChild><Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => onTryCafe("3d")}><Armchair aria-hidden="true" />Live 3D café</Button></PopoverClose>
          </div>
        </div>}
        <div role="group" aria-label="Tab colours" className="mt-3 grid grid-cols-2 gap-1 border-t border-border pt-2">
          {TAB_PALETTES.map((preset) => (
            <Button key={preset.id} type="button" variant={palette.id === preset.id ? "secondary" : "ghost"} className="h-11 justify-start gap-2"
              aria-pressed={palette.id === preset.id} onClick={() => onPaletteChange(preset)}>
              <span className="size-3.5 shrink-0 rounded-full border border-current/50" style={{ backgroundColor: preset.accent }} aria-hidden="true" />
              <span>{preset.name}</span>
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
