import { launchChecklist, launchRemaining } from "@/lib/launch-readiness";

/** Admin-only reminder of what is still open before the shop goes live. */
export function LaunchChecklist() {
  const items = launchChecklist();
  const left = launchRemaining(items);
  return (
    <details open={left > 0} className="mt-6 rounded-lg border border-border bg-card p-4">
      <summary className="cursor-pointer font-medium">
        Before launch: {left === 0 ? "everything on the list is done" : `${left} of ${items.length} still open`}
      </summary>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((i) => (
          <li key={i.id} className="flex gap-2">
            <span aria-hidden="true" className={i.done ? "text-emerald-700" : "text-amber-700"}>{i.done ? "✓" : "○"}</span>
            <span>
              <span className={i.done ? "text-muted-foreground line-through" : ""}>{i.label}</span>
              {!i.done && <span className="block text-xs text-muted-foreground">Where: {i.where}</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">Email account and site address are server settings: see docs/environments-and-go-live.md.</p>
    </details>
  );
}
