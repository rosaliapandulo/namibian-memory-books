import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export const COACH_KEY = "nmb-editor-tips-done";

export const COACH_TIPS = [
  { id: "rail", title: "Your tools", text: "Open Editing tools at the top left to add photos and text or change the layout and cover. In Simple mode, open More for clip art and the other tools.", classicText: "Choose Photos, Text or Clipart from the editor tools. Choose Layouts to change the page." },
  { id: "photos", title: "Add photos", text: "Open Photos to upload. Tap an empty spot in the book to fill it, or press Autofill to place them all." },
  { id: "pages", title: "Pages", text: "Open the page thumbnails below the book. Choose a page, use the arrows to turn pages, or choose Reorganize to move, copy or delete a page.", classicText: "Use the arrows under the book to turn spreads. Choose Reorganize to move, copy or delete a page." },
  { id: "preview", title: "Preview and order", text: "Preview shows the finished book. When you're happy, press Add to cart. Your work saves in this browser as you go." },
] as const;

function readDone(): boolean {
  try {
    return localStorage.getItem(COACH_KEY) === "1";
  } catch {
    return true; // storage blocked: don't nag on every visit
  }
}

/** Four first-run tips for the editor, shown once per browser. Keyboard reachable; no animation. */
export function CoachMarks({ hidden = false, classic = false }: { hidden?: boolean; classic?: boolean } = {}) {
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => { if (!readDone()) setStep(0); }, []);
  if (step === null || hidden) return null;
  const tip = COACH_TIPS[step]!;
  const finish = () => {
    try { localStorage.setItem(COACH_KEY, "1"); } catch { /* ignore */ }
    setStep(null);
  };
  const last = step === COACH_TIPS.length - 1;
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="coach-title" className="studio-coach-card fixed bottom-4 left-4 z-40 w-[min(340px,calc(100vw-2rem))] rounded-md border border-border bg-card p-4 shadow-lift md:left-auto md:right-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="studio-coach-steps" aria-hidden="true">{COACH_TIPS.map(({ id }, index) => <span key={id} data-step-current={step === index || undefined} />)}</div><p className="text-xs uppercase tracking-wider text-primary">Tip {step + 1} of {COACH_TIPS.length}</p>
          <h2 id="coach-title" className="mt-1 font-sans text-base font-medium">{tip.title}</h2>
        </div>
        <Button size="icon-sm" variant="ghost" aria-label="Close tips" onClick={finish}><X /></Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{classic && "classicText" in tip ? tip.classicText : tip.text}</p>
      <div className="mt-3 flex justify-end gap-2">
        {!last && <Button size="sm" variant="ghost" onClick={finish}>Skip tips</Button>}
        <Button size="sm" onClick={() => (last ? finish() : setStep(step + 1))}>{last ? "Got it" : "Next"}</Button>
      </div>
    </div>
  );
}
