import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { HOME_SECTIONS, homeSectionsStore, useHomeSections, type HomeSectionId } from "@/lib/site/home-sections";
import { AdminCard, PanelHeader } from "./admin-ui";

/** Switches for the optional home page sections. Nothing is deleted: a hidden section only stops showing. */
export function HomeSectionsPanel() {
  const flags = useHomeSections();
  const [busy, setBusy] = useState<HomeSectionId | null>(null);
  useEffect(() => { void homeSectionsStore.load(true); }, []);

  const change = async (id: HomeSectionId, on: boolean) => {
    setBusy(id);
    try {
      await homeSectionsStore.save({ ...homeSectionsStore.getSnapshot(), [id]: on });
      const label = HOME_SECTIONS.find((s) => s.id === id)!.label;
      toast.success(`${label} is now ${on ? "shown" : "hidden"} on the home page.`);
    } catch {
      toast.error("That did not save. Check you are signed in as an administrator and try again.");
    } finally { setBusy(null); }
  };

  return (
    <div className="space-y-6">
      <PanelHeader title="Home page" intro="Choose which optional sections visitors see on the home page. Hidden sections are kept, so you can switch them back on at any time." />
      <AdminCard title="Optional sections">
        <ul role="list" className="divide-y divide-border">
          {HOME_SECTIONS.map(({ id, label, help }) => (
            <li key={id} className="flex items-center justify-between gap-6 py-4 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <label htmlFor={`home-section-${id}`} className="font-medium">{label}</label>
                <p className="mt-0.5 text-sm text-muted-foreground">{help}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-sm text-muted-foreground" aria-hidden>{flags[id] ? "Shown" : "Hidden"}</span>
                <Switch id={`home-section-${id}`} checked={flags[id]} disabled={busy !== null} onCheckedChange={(on) => void change(id, on)} />
              </div>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
