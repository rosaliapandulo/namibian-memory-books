/** Rail tools for the full-screen editor, the Simple mode grouping, and what is remembered per browser. */

import { applyOrder, inOrder } from "@/lib/prefs/rail";

export const SIMPLE_MODE_KEY = "nmb-editor-simple-mode";

export type RailTool = "photos" | "text" | "layouts" | "cover" | "clipart" | "border" | "background" | "themes" | "product";

/** Shown straight on the rail in Simple mode. */
export const SIMPLE_MAIN_TOOLS = ["photos", "text", "layouts", "cover"] as const satisfies readonly RailTool[];
/** Tucked under "More" in Simple mode. */
export const MORE_TOOLS = ["clipart", "border", "background", "themes", "product"] as const satisfies readonly RailTool[];

export const TOOL_LABELS: Record<RailTool, string> = {
  photos: "Photos", text: "Text", layouts: "Layouts", cover: "Cover",
  clipart: "Clip art", border: "Borders", background: "Backgrounds", themes: "Themes", product: "Product",
};

export const DEFAULT_RAIL_ORDER: readonly RailTool[] = [...SIMPLE_MAIN_TOOLS, ...MORE_TOOLS];

/** The saved tab order (from the Display settings) is applied inside each group; the grouping itself never changes. */
export function railGroups(simple: boolean, saved?: unknown): { main: RailTool[]; more: RailTool[] } {
  const order = applyOrder(DEFAULT_RAIL_ORDER, saved) as RailTool[];
  return simple
    ? { main: inOrder(order, SIMPLE_MAIN_TOOLS) as RailTool[], more: inOrder(order, MORE_TOOLS) as RailTool[] }
    : { main: order, more: [] };
}

export type KeyValueStore = { getItem(key: string): string | null; setItem(key: string, value: string): void };

const browserStore = (): KeyValueStore | null => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };

/** Simple mode is on unless the visitor turned it off in this browser. Blocked storage means the default. */
export function readSimpleMode(store: KeyValueStore | null = browserStore()): boolean {
  try { return store?.getItem(SIMPLE_MODE_KEY) !== "0"; } catch { return true; }
}

export function writeSimpleMode(simple: boolean, store: KeyValueStore | null = browserStore()): void {
  try { store?.setItem(SIMPLE_MODE_KEY, simple ? "1" : "0"); } catch { /* storage blocked: the choice lasts for this visit only */ }
}

export type EditorTool = "product" | "design" | "text" | "background" | "border" | "clipart" | "photos" | "layouts";

/** The rail button that should look pressed. The default panel is Text on a page and Cover on a cover. */
export function activeRailTool(tool: EditorTool, section: "front" | "pages" | "back", coverEl: string | null): RailTool | null {
  switch (tool) {
    case "photos": return "photos";
    case "layouts": return "layouts";
    case "clipart": return "clipart";
    case "border": return "border";
    case "background": return "background";
    case "product": return "product";
    case "text": return "text";
    case "design":
      if (section === "pages") return "text";
      return coverEl === "title" || coverEl === "subtitle" || coverEl === "date" || coverEl === "dedication" ? "text" : "cover";
  }
}

const WARNING = /could not|out of space|autosave is off/i;

/** A short line for the top bar, plus the full text when it is too long or is a warning (so it is never cut off or hidden). */
export function saveStatusLine(status: string): { bar: string; notice: string } {
  const text = status.trim();
  if (!text) return { bar: "Autosaves on this device", notice: "" };
  const first = text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
  // A confirmed destination still counts when the other one failed.
  const saved = first.match(/^Saved (?:on this device|to your account)/i)?.[0];
  if (!saved && !first.startsWith('Opened "') && WARNING.test(text)) return { bar: "Not saved", notice: text };
  const upload = text.match(/^Uploading photos to your account: (\d+ of \d+)$/i);
  if (upload) return { bar: `Uploading photos: ${upload[1]}`, notice: "" };
  if (first.length <= 48) return { bar: first, notice: first.length < text.length ? text : "" };
  return { bar: saved ?? "Draft status", notice: text };
}
