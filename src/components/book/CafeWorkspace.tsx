import { createElement, useEffect, useRef, useState } from "react";
import { Armchair } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import "./cafe-workspace.css";

export type CafeSeat = "window" | "corner";
export type CafeMode = "photo" | "3d";
const cafePhotos: Record<CafeSeat, string> = {
  window: "/preview-scenes/cafe-photo-window.jpg",
  corner: "/preview-scenes/cafe-photo-booth.jpg",
};
const seats = {
  window: { label: "Window seat", target: "-0.28m 0.98m -0.48m", orbit: "-18deg 78deg 3.05m", hotspot: "-1.27m 1.14m -0.55m" },
  corner: { label: "Corner booth", target: "0.34m 0.98m -0.48m", orbit: "23deg 78deg 3.05m", hotspot: "1.46m 1.14m -0.56m" },
} as const;
const seatIds = ["window", "corner"] as const;
type Viewer = HTMLElement & { jumpCameraToGoal(): void };

function CafeViewer({ seat, select, onReady }: {
  seat: CafeSeat;
  select?: (seat: CafeSeat) => void;
  onReady?: (available: boolean) => void;
}) {
  const model = useRef<Viewer | null>(null);
  const callback = useRef(onReady);
  callback.current = onReady;
  const [available, setAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    import("@google/model-viewer").then(() => { if (mounted) setAvailable(true); }, () => {
      if (mounted) { setAvailable(false); callback.current?.(false); }
    });
    return () => { mounted = false; };
  }, []);
  useEffect(() => {
    const viewer = model.current;
    if (!viewer) return;
    const loaded = () => callback.current?.(true);
    const failed = () => { setAvailable(false); callback.current?.(false); };
    viewer.addEventListener("load", loaded);
    viewer.addEventListener("error", failed);
    return () => {
      viewer.removeEventListener("load", loaded);
      viewer.removeEventListener("error", failed);
    };
  }, [available]);
  useEffect(() => {
    if (!available || !matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = requestAnimationFrame(() => model.current?.jumpCameraToGoal());
    return () => cancelAnimationFrame(frame);
  }, [available, seat]);

  if (!available) return select && available === false ? <p className="cafe-model-note">3D is unavailable in this browser. You can still choose a seat below.</p> : null;
  const pose = seats[seat];
  return createElement("model-viewer", {
    ref: model,
    class: select ? "cafe-model cafe-model-map" : "cafe-model cafe-model-room",
    src: "/preview-scenes/bindery-cafe.glb",
    "camera-target": select ? "0m 0.85m -0.9m" : pose.target,
    "camera-orbit": select ? "0deg 65deg 5m" : pose.orbit,
    "field-of-view": select ? "40deg" : "55deg",
    "min-camera-orbit": "auto auto 0.3m",
    "max-field-of-view": "60deg",
    "interaction-prompt": "none",
    "environment-image": "neutral",
    "tone-mapping": "neutral",
    alt: select ? "Café seating map, with the window on the left" : "",
    "aria-hidden": select ? undefined : "true",
    tabindex: "-1",
  }, select && seatIds.map((id, index) => (
    <button key={id} type="button" className="cafe-seat-point" slot={"hotspot-" + id}
      data-position={seats[id].hotspot} aria-label={"Sit at the " + seats[id].label.toLowerCase()}
      aria-pressed={seat === id} onClick={() => select(id)}>{index + 1}</button>
  )));
}

export function CafeBackdrop({ seat, onReady }: { seat: CafeSeat; onReady: (ready: boolean) => void }) {
  return <div className="cafe-backdrop" aria-hidden="true"><CafeViewer seat={seat} onReady={onReady} /></div>;
}

export function CafePhotoBackdrop({ seat }: { seat: CafeSeat }) {
  return <div className="cafe-backdrop cafe-photo-backdrop" aria-hidden="true">
    <img key={seat} src={cafePhotos[seat]} className="cafe-photo-frame" alt="" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />
  </div>;
}

export function CafeSeatPicker({ seat, mode, onChange, onModeChange, onExit }: {
  seat: CafeSeat;
  mode: CafeMode;
  onChange: (seat: CafeSeat) => void;
  onModeChange: (mode: CafeMode) => void;
  onExit: () => void;
}) {
  const [open, setOpen] = useState(false);
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild><Button type="button" variant="outline" size="sm" className="cafe-picker-trigger" title="Choose a café seat" aria-label={"Café seat: " + seats[seat].label}>
      <Armchair aria-hidden="true" /><span>{seats[seat].label}</span>
    </Button></PopoverTrigger>
    <PopoverContent align="end" collisionPadding={12} aria-label="Café seats" className="z-[60] max-h-[var(--radix-popover-content-available-height)] w-[min(22rem,calc(100vw-1.5rem))] overflow-auto p-3 motion-reduce:animate-none">
      <p className="font-semibold">Choose your seat</p>
      <p className="mb-2 text-xs text-muted-foreground">Compare the same seat in a still photo or live 3D. Your draft stays put.</p>
      <div role="group" aria-label="Café display" className="mb-2 grid grid-cols-2 gap-2">
        <Button size="sm" type="button" className="min-h-11" variant={mode === "photo" ? "secondary" : "outline"} aria-pressed={mode === "photo"} onClick={() => onModeChange("photo")}>Photo</Button>
        <Button size="sm" type="button" className="min-h-11" variant={mode === "3d" ? "secondary" : "outline"} aria-pressed={mode === "3d"} onClick={() => onModeChange("3d")}>Live 3D</Button>
      </div>
      <div className="cafe-model-map-shell">
        {open && (mode === "3d" ? <CafeViewer seat={seat} select={(id) => { onChange(id); setOpen(false); }} /> : <img key={seat} src={cafePhotos[seat]} className="cafe-seat-preview" alt="" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />)}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Choose your seat">
        {seatIds.map((id, index) => <Button key={id} type="button" className="h-11" size="sm" variant={seat === id ? "default" : "outline"} aria-label={seats[id].label} aria-pressed={seat === id} onClick={() => { onChange(id); setOpen(false); }}>
          <span aria-hidden="true">{index + 1}.</span>{seats[id].label}
        </Button>)}
      </div>
      <Button type="button" size="sm" variant="ghost" className="mt-2 h-11 w-full" onClick={() => { setOpen(false); onExit(); }}>Switch to plain workspace</Button>
    </PopoverContent>
  </Popover>;
}