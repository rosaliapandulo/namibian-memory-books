import { useEffect, useRef, useState } from "react";

const KEY = "nmb-book-stand";
const DEFAULTS = { tilt: 42, lift: 0, shift: 0 };
type Stand = typeof DEFAULTS;

const LIMITS = { tilt: [0, 50], lift: [0, 160], shift: [-120, 120] } as const;
const clamp = (key: keyof Stand, value: unknown) => {
  const [min, max] = LIMITS[key];
  return typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : DEFAULTS[key];
};

function read(): Stand {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Stand>;
    return { tilt: clamp("tilt", saved.tilt), lift: clamp("lift", saved.lift), shift: clamp("shift", saved.shift) };
  } catch {
    return DEFAULTS;
  }
}

const SLIDERS: { key: keyof Stand; label: string; low: string; high: string }[] = [
  { key: "tilt", label: "Angle", low: "Standing", high: "Lying" },
  { key: "lift", label: "Distance", low: "Near", high: "Far" },
  { key: "shift", label: "Side", low: "Left", high: "Right" },
];

/** How the reader has set the book on the table: its angle and where it sits. Remembered on this device. */
export function BookStand() {
  const [stand, setStand] = useState(read);
  const control = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const root = control.current?.closest<HTMLElement>(".studio-ribbon-workspace");
    if (!root) return;
    root.style.setProperty("--book-tilt", `${stand.tilt}deg`);
    root.style.setProperty("--book-lift", `${stand.lift}px`);
    root.style.setProperty("--book-shift", `${stand.shift}px`);
    // Propped up far enough, the book needs a ledge to rest on.
    root.toggleAttribute("data-book-propped", stand.tilt <= 28);
    try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch { /* the setting just isn't remembered */ }
    return () => {
      root.style.removeProperty("--book-tilt");
      root.style.removeProperty("--book-lift");
      root.style.removeProperty("--book-shift");
      root.removeAttribute("data-book-propped");
    };
  }, [stand]);

  return <details ref={control} className="studio-book-stand">
    <summary>Book stand</summary>
    <div role="group" aria-label="Book stand">
      {SLIDERS.map(({ key, label, low, high }) => <label key={key}>
        <span>{label}</span>
        <input type="range" min={LIMITS[key][0]} max={LIMITS[key][1]} value={stand[key]} aria-valuetext={`${label} ${stand[key]}, ${low} to ${high}`}
          onChange={(event) => setStand({ ...stand, [key]: Number(event.target.value) })} />
        <small><span>{low}</span><span>{high}</span></small>
      </label>)}
      <button type="button" onClick={() => setStand(DEFAULTS)}>Reset</button>
    </div>
  </details>;
}
