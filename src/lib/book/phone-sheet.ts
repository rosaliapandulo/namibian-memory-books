import { useEffect, useState } from "react";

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

/** The studio docks its tools from 768px up. The classic editor stacks until 1024px. */
export function usePhoneLayout(studioShell: boolean): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia(studioShell ? "(max-width: 767.98px)" : "(max-width: 1023px)");
    const sync = () => setPhone(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, [studioShell]);
  return phone;
}
