/**
 * Small pure helpers the Magazine panel uses to make and change text frames. A frame is a normal text item
 * (see CoverItem) with a `frame` field, so it moves, resizes, layers and saves like any other item.
 */
import type { CoverItem } from "@/lib/book/studio";
import { getTextStyle, newTextFrame, type ColumnCount, type StyleId, type TextFrame } from "./styles";

/** Where a new frame of each style lands, in percent of the page (inside the 5 to 95 safe area), and its starting words. */
const START: Record<StyleId, { box: [number, number, number, number]; columns?: ColumnCount; text: string }> = {
  masthead: { box: [6, 6, 88, 20], text: "Namibia" },
  "cover-line": { box: [6, 60, 52, 30], text: "Ten roads you must drive" },
  kicker: { box: [6, 10, 50, 6], text: "Travel" },
  headline: { box: [6, 16, 88, 18], text: "The road to the dunes" },
  standfirst: { box: [6, 36, 76, 14], text: "A few lines that tell the reader why this story is worth their time." },
  body: { box: [6, 30, 88, 62], columns: 2, text: "Type or paste your story here. When the frame is full, link it to another frame and the story carries on there." },
  "pull-quote": { box: [14, 40, 72, 20], text: "A line worth remembering" },
  caption: { box: [6, 84, 52, 9], text: "Add a caption here" },
  "running-head": { box: [6, 5, 60, 6], text: "Namibia journal" },
  folio: { box: [6, 89, 40, 6], text: "Namibia journal" },
};

const ALIGN: Record<string, "left" | "center"> = { center: "center" };

/** The fields for `newCoverItem("text", ...)` that make a new frame of this style. */
export function frameDefaults(preset: StyleId, columns?: ColumnCount): Partial<CoverItem> {
  const s = getTextStyle(preset), start = START[preset];
  const [x, y, w, h] = start.box;
  return { x, y, w, h, text: start.text, size: s.size, align: ALIGN[s.align] ?? "left", frame: newTextFrame(preset, columns ?? start.columns ?? 1) };
}

/** A frame across both pages (the spread rule: x and w run 0 to 200). */
export function spreadFrameDefaults(): Partial<CoverItem> {
  const base = frameDefaults("body", 3);
  return { ...base, x: 8, y: 14, w: 184, h: 74 };
}

/** What changes when a frame gets another style: its size, alignment and any look the customer had set by hand are reset to the new style. */
export function presetPatch(item: CoverItem, preset: StyleId): Partial<CoverItem> {
  const s = getTextStyle(preset);
  return {
    size: s.size, align: ALIGN[s.align] ?? "left",
    weight: undefined, italic: undefined, letterSpacing: undefined, lineHeight: undefined,
    frame: { ...(item.frame ?? newTextFrame(preset)), preset, justify: undefined },
  };
}

/** Turns a plain text box into a frame of a style, keeping its words and place. */
export function frameFromText(item: CoverItem, preset: StyleId = "body"): Partial<CoverItem> {
  return { ...presetPatch({ ...item, frame: undefined }, preset), frame: newTextFrame(preset, 1) };
}

export const columnsPatch = (item: CoverItem, columns: ColumnCount): Partial<CoverItem> => ({ frame: { ...(item.frame ?? newTextFrame()), columns } });
export const justifyPatch = (item: CoverItem, justify: boolean): Partial<CoverItem> => ({ frame: { ...(item.frame ?? newTextFrame()), justify } });
/** `next` undefined cuts the link. */
export const linkPatch = (item: CoverItem, next: string | undefined): Partial<CoverItem> => ({ frame: { ...(item.frame ?? newTextFrame()), next } as TextFrame });
