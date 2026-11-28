import { useEffect, useMemo, useState } from "react";
import type { StudioDesign } from "@/lib/book/studio";
import { buildBookFlow, frameFont, listFrames, wantsHyphens, type BookFlow } from "@/lib/typography/book-flow";
import { canvasMeasure, loadFlowFonts } from "@/lib/typography/canvas-measure";
import { DEFAULT_LANGUAGE, hyphenatorFor, loadHyphenator, onHyphenatorReady } from "@/lib/typography/hyphenate";

type FlowDesign = Pick<StudioDesign, "pages"> & Partial<Pick<StudioDesign, "language" | "front" | "back">>;

/** One answer per set of pages, language and font state, so the editor, the thumbnails, the flip book and the print page share the work and draw the same lines. */
const cache = new WeakMap<object, { key: string; flow: BookFlow; front: unknown; back: unknown }>();
let epoch = 0;

/** The flow of every magazine text frame in the book. Plain function: also usable outside React. */
export function getBookFlow(design: FlowDesign): BookFlow {
  const language = design.language ?? DEFAULT_LANGUAGE;
  const key = `${language}|${epoch}`;
  const hit = cache.get(design.pages);
  if (hit && hit.key === key && hit.front === design.front && hit.back === design.back) return hit.flow;
  const flow = buildBookFlow(design, canvasMeasure, hyphenatorFor(language));
  cache.set(design.pages, { key, flow, front: design.front, back: design.back });
  return flow;
}

/**
 * The flow for a book, or undefined when it has no text frames (the common case: no work is done).
 * Loads the frame fonts and, for justified or columned frames, the language's hyphenation once, then flows again.
 */
export function useBookFlow(design: FlowDesign): BookFlow | undefined {
  const [, setTick] = useState(0);
  const frames = useMemo(() => listFrames(design), [design.pages, design.front, design.back]);
  const language = design.language ?? DEFAULT_LANGUAGE;
  const needsHyphens = frames.some((f) => wantsHyphens(f.item));
  useEffect(() => {
    if (!frames.length) return;
    let live = true;
    const refresh = () => { epoch += 1; if (live) setTick((t) => t + 1); };
    void loadFlowFonts(frames.map((f) => frameFont(f.item))).then((changed) => { if (changed) refresh(); });
    const off = needsHyphens ? onHyphenatorReady(refresh) : () => {};
    if (needsHyphens) void loadHyphenator(language);
    return () => { live = false; off(); };
  }, [frames, needsHyphens, language]);
  return frames.length ? getBookFlow(design) : undefined;
}
