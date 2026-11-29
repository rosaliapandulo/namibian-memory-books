import { ListOrdered, RotateCcw, SunMoon } from "lucide-react";
import { useId, useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { resetPrefs, setPrefs, usePrefs, type TextScale, type ThemePref } from "@/lib/prefs/prefs";

const THEME_OPTIONS: { value: ThemePref; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Same as device" },
];

const SIZE_OPTIONS: { value: TextScale; glyph: string; name: string }[] = [
  { value: 100, glyph: "A", name: "normal size" },
  { value: 115, glyph: "A+", name: "larger" },
  { value: 130, glyph: "A++", name: "largest" },
];

function SwitchRow({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4">
      <label htmlFor={id} className="flex min-h-11 flex-1 cursor-pointer items-center text-sm text-foreground">
        {label}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

const HEADING = "mb-1 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground";

/** Icon button and small panel for theme, text size, contrast, motion, font and links. One source of truth: the prefs store. */
export function DisplayMenu({ className }: { className?: string }) {
  const prefs = usePrefs();
  const uid = useId();
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <>
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Display and accessibility" className={cn("h-[44px] w-[44px] [@media(pointer:coarse)]:h-[44px] [@media(pointer:coarse)]:w-[44px]", className)}>
          <SunMoon />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={8}
        aria-label="Display and accessibility"
        className="max-h-[var(--radix-popover-content-available-height)] w-[min(20rem,calc(100vw-1rem))] overflow-y-auto bg-popover p-4"
      >
        <div className="space-y-4">
          <div>
            <p id={`${uid}-theme`} className={HEADING}>Theme</p>
            <RadioGroup value={prefs.theme} onValueChange={(v) => setPrefs({ theme: v as ThemePref })} aria-labelledby={`${uid}-theme`} className="gap-0">
              {THEME_OPTIONS.map((o) => (
                <label key={o.value} htmlFor={`${uid}-t-${o.value}`} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <RadioGroupItem id={`${uid}-t-${o.value}`} value={o.value} />
                  {o.label}
                </label>
              ))}
            </RadioGroup>
          </div>

          <div role="group" aria-labelledby={`${uid}-size`}>
            <p id={`${uid}-size`} className={HEADING}>Text size</p>
            <div className="grid grid-cols-3 gap-2">
              {SIZE_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={prefs.textScale === o.value}
                  aria-label={`${o.glyph}, ${o.name}`}
                  onClick={() => setPrefs({ textScale: o.value })}
                  className={cn(
                    "inline-flex h-11 items-center justify-center rounded-md border text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    prefs.textScale === o.value ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-foreground hover:bg-secondary",
                  )}
                >
                  {o.glyph}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-border border-y border-border">
            <SwitchRow id={`${uid}-contrast`} label="High contrast" checked={prefs.contrast === "high"} onChange={(v) => setPrefs({ contrast: v ? "high" : "normal" })} />
            <SwitchRow id={`${uid}-motion`} label="Reduce motion" checked={prefs.reduceMotion === "on"} onChange={(v) => setPrefs({ reduceMotion: v ? "on" : "system" })} />
            <SwitchRow id={`${uid}-font`} label="Readable font" checked={prefs.readableFont} onChange={(v) => setPrefs({ readableFont: v })} />
            <SwitchRow id={`${uid}-links`} label="Underline links" checked={prefs.underlineLinks} onChange={(v) => setPrefs({ underlineLinks: v })} />
            <SwitchRow id={`${uid}-hints`} label="Show hints" checked={!prefs.hintsOff} onChange={(v) => setPrefs({ hintsOff: !v })} />
          </div>

          <Button type="button" variant="outline" className="h-11 w-full" disabled={prefs.railOrder.length === 0} onClick={() => setPrefs({ railOrder: [] })}>
            <ListOrdered /> Reset tab order
          </Button>

          <Button type="button" variant="outline" className="h-11 w-full" onClick={() => setConfirmReset(true)}>
            <RotateCcw /> Reset my workspace
          </Button>
        </div>
      </PopoverContent>
    </Popover>
    <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reset my workspace?</AlertDialogTitle>
          <AlertDialogDescription>
            This puts your theme, text size, contrast, motion, font, link and hint settings, and the order of your editor tabs, back to how they started. Your books and photos are not touched.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep my settings</AlertDialogCancel>
          <AlertDialogAction onClick={resetPrefs}>Reset my workspace</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
