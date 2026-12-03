import { Check, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TAB_PALETTES, type TabPalette } from "./editor-tab-palettes";

export function TabPalettePicker({ palette, onChange }: { palette: TabPalette; onChange: (palette: TabPalette) => void }) {
  const swatch = (preset: TabPalette) => (
    <span className="size-4 shrink-0 rounded-full border border-current/50" style={{ backgroundColor: preset.accent }} aria-hidden="true" />
  );
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-label={`Tab colours: ${palette.name}`}
          className="gap-1.5 [@media(pointer:coarse)]:min-h-11"
        >
          <Palette aria-hidden="true" />
          <span>Tab colours</span>
          {swatch(palette)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} collisionPadding={12} className="w-64 max-w-[calc(100vw-1.5rem)] p-3" aria-label="Tab colours">
        <h3 className="text-sm font-semibold">Tab colours</h3>
        <p className="mb-2 mt-1 text-xs text-muted-foreground">For this editor only, not your book.</p>
        <div role="group" aria-label="Editor tab colour presets" className="grid gap-1">
          {TAB_PALETTES.map((preset) => (
            <Button key={preset.id} type="button" variant={palette.id === preset.id ? "secondary" : "ghost"} className="h-11 justify-start gap-2" aria-pressed={palette.id === preset.id} onClick={() => onChange(preset)}>
              {swatch(preset)}<span>{preset.name}</span>
              {palette.id === preset.id && <Check aria-hidden="true" className="ml-auto size-4" />}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
