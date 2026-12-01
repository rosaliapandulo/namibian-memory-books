import { useEffect, useState } from "react";

/** The tool panel is a bottom sheet below this width (the editor keeps its side panel from 1024 px up). */
export const PHONE_QUERY = "(max-width: 1023px)";

export type SheetState = "closed" | "half" | "full";

/** What a tap on a tool tab does to the sheet. Tapping the tool that is already showing closes it. */
export function sheetAfterToolTap(state: SheetState, sameTool: boolean): SheetState {
  if (state === "closed") return "half";
  return sameTool ? "closed" : state;
}

/** The expand / shrink button. A closed sheet stays closed. */
export function toggleSheetSize(state: SheetState): SheetState {
  return state === "half" ? "full" : state === "full" ? "half" : "closed";
}

/** True while the screen is narrower than 1024 px. False on the server and in the first render. */
export function usePhoneLayout(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia(PHONE_QUERY);
    const sync = () => setPhone(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);
  return phone;
}
