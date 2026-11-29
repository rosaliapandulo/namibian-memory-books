/**
 * Small pure helpers the Children section of the Text panel uses to make and change children's text: a story text
 * frame, text on a colour panel and speech bubbles. Every one is an ordinary text item (see CoverItem) with a `frame`
 * field (plus `frame.panel` or `bubble`), so it moves, resizes, turns, layers and saves like any other item.
 */
import { flipTail, type BubbleShape, type BubbleSpec } from "@/lib/book/bubble-geometry";
import { newTextPanel, panelTextColour, type TextPanel } from "@/lib/book/text-panel";
import type { CoverItem, CoverItemColour } from "@/lib/book/studio";
import type { KidsStyleId } from "./kids-styles";
import { getTextStyle, newTextFrame } from "./styles";

/** Where a new item of each children's style lands (x, y, width, height in percent of the page, inside the 5 to 95 safe area) and its starting words. */
const START: Record<KidsStyleId, { box: [number, number, number, number]; text: string }> = {
  "kid-story": { box: [8, 62, 84, 28], text: "Once upon a time, a little giraffe woke up with the sun." },
  "kid-title": { box: [8, 10, 84, 24], text: "My Big Adventure" },
  "kid-rhyme": { box: [10, 60, 80, 28], text: "Twinkle, twinkle, little star,\nHow I wonder what you are." },
  "kid-sound": { box: [20, 30, 60, 18], text: "Boom!" },
  "kid-caption": { box: [8, 86, 70, 8], text: "A note about the picture" },
  "kid-bubble": { box: [20, 10, 46, 24], text: "Hello!" },
};

/** The fields for `newCoverItem("text", ...)` that make a new children's text item of this style. */
export function kidsFrameDefaults(preset: KidsStyleId): Partial<CoverItem> {
  const s = getTextStyle(preset), [x, y, w, h] = START[preset].box;
  return { x, y, w, h, text: START[preset].text, size: s.size, align: s.align === "center" ? "center" : "left", rotation: s.tilt ?? 0, ...(preset === "kid-bubble" ? { valign: "middle" as const } : {}), frame: newTextFrame(preset, 1) };
}

/** Story text on a rounded colour panel. `panelColour` is a swatch name or CSS colour from the book's palette; the words take the clearer of ink and ivory. */
export function panelFrameDefaults(panelColour: string, opacity?: number): Partial<CoverItem> {
  const base = kidsFrameDefaults("kid-story");
  const panel = newTextPanel(panelColour, opacity);
  return { ...base, x: 12, y: 60, w: 76, h: 26, colour: panelTextColour(panel, "ink"), frame: { ...newTextFrame("kid-story", 1), panel } };
}

/** A new speech, thought or shout bubble with words inside. */
export function bubbleDefaults(shape: BubbleShape, fill = "ivory", outline = "ink"): Partial<CoverItem> {
  const base = kidsFrameDefaults("kid-bubble");
  const bubble: BubbleSpec = { shape, tail: "left", fill, outline };
  const text = shape === "thought" ? "Hmm, what is that?" : shape === "shout" ? "Look out!" : "Hello!";
  return { ...base, text, ...(shape === "shout" ? { size: 5 } : {}), colour: bubbleTextColour(bubble, "ink"), bubble };
}

/** The words colour that reads on a bubble's fill. */
export const bubbleTextColour = (bubble: BubbleSpec, colour: CoverItemColour | undefined): CoverItemColour => panelTextColour({ colour: bubble.fill, opacity: 1 }, colour);

/** Another style for a children's item: size, alignment and a stored look are reset to the style; panel and bubble stay. */
export function kidsPresetPatch(item: CoverItem, preset: KidsStyleId): Partial<CoverItem> {
  const s = getTextStyle(preset);
  return {
    size: s.size, align: s.align === "center" ? "center" : "left",
    weight: undefined, italic: undefined, letterSpacing: undefined, lineHeight: undefined,
    frame: { ...(item.frame ?? newTextFrame(preset)), preset, justify: undefined, columns: 1 },
  };
}

/** Put a panel on a text frame (or take it off with undefined); the words colour is kept readable. */
export function panelPatch(item: CoverItem, panel: TextPanel | undefined): Partial<CoverItem> {
  const frame = { ...(item.frame ?? newTextFrame("kid-story", 1)), panel };
  return { frame, ...(panel ? { colour: panelTextColour(panel, item.colour) } : {}) };
}

export const bubblePatch = (item: CoverItem, patch: Partial<BubbleSpec>): Partial<CoverItem> => {
  const bubble = { ...(item.bubble ?? { shape: "speech" as const, tail: "left" as const, fill: "ivory", outline: "ink" }), ...patch };
  return { bubble, colour: bubbleTextColour(bubble, item.colour) };
};
export const flipBubbleTail = (item: CoverItem): Partial<CoverItem> => (item.bubble ? { bubble: flipTail(item.bubble) } : {});
