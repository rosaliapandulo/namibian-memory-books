import { Check } from "lucide-react";
import { launchChecklist } from "@/lib/launch-readiness";
import { PanelHeader, Pill } from "./admin-ui";

/** The owner's next action for each launch item, in plain words. */
const NEXT: Record<string, string> = {
  signin: "Ask the developer to switch preview mode off when you are ready for real visitors.",
  prices: "Enter your real prices in Prices, then ask the developer to remove the test label.",
  bank: "Send the developer your bank details for EFT so they can be shown at checkout.",
  contact: "Send the developer your contact details: email, phone and address.",
  deadlines: "Decide the last order dates for busy seasons and send them to the developer.",
  legal: "Read the Terms, Privacy and Returns pages, then tell the developer they are approved.",
  print: "Ask your print partner to confirm sizes, bleed and spine, then pass it on.",
};

export default function LaunchPanel() {
  const items = launchChecklist();
  const done = items.filter((i) => i.done).length;
  return (
    <section className="space-y-6" aria-labelledby="launch-heading">
      <PanelHeader id="launch-heading" title="Launch checklist" intro="Everything that must be true before the shop takes real orders." aside={<Pill tone={done === items.length ? "good" : "wait"}>{done} of {items.length} done</Pill>} />
      <ol className="relative">
        {items.map((i, idx) => (
          <li key={i.id} className="relative flex gap-4 pb-6 last:pb-0">
            {idx < items.length - 1 && <span aria-hidden className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px bg-border" />}
            <span aria-hidden className={`relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm tabular-nums ${i.done ? "border-success bg-success text-success-foreground" : "border-foreground/55 bg-card"}`}>
              {i.done ? <Check className="h-4 w-4" /> : idx + 1}
            </span>
            <div className="min-w-0 flex-1 rounded-[4px] border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={`font-medium ${i.done ? "text-muted-foreground" : ""}`}>{i.label}</p>
                <Pill tone={i.done ? "good" : "wait"}>{i.done ? "Done" : "To do"}</Pill>
              </div>
              {!i.done && (
                <dl className="mt-2 space-y-1 text-sm">
                  <div><dt className="inline text-muted-foreground">Your next step: </dt><dd className="inline">{NEXT[i.id] ?? "Ask the developer."}</dd></div>
                  <div><dt className="inline text-muted-foreground">Where it is changed: </dt><dd className="inline font-mono text-xs">{i.where}</dd></div>
                </dl>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted-foreground">The email account and the public site address are server settings. They are described in docs/environments-and-go-live.md.</p>
    </section>
  );
}
