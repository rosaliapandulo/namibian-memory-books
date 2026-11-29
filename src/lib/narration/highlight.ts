import type { PageWord } from "./words";

/**
 * Shows which word is being read, in the page as already drawn (FlowedFrame draws each line as its own row).
 * Nothing is re-flowed or re-rendered: the word is marked with the browser's Custom Highlight API where it
 * exists, and otherwise the whole line is marked. The look is in styles.css (::highlight(narration-word) and
 * [data-reading]); there is no animation, so reduced motion needs nothing special.
 */
export const HIGHLIGHT_NAME = "narration-word";

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
type HighlightApi = { highlights?: { set(name: string, h: unknown): void; delete(name: string): void } };

export function createHighlighter(root: ParentNode, win: (Window & typeof globalThis) | undefined = typeof window === "undefined" ? undefined : window) {
  const frames = new Map<string, HTMLElement>();
  let marked: HTMLElement | null = null;
  const api = (win as unknown as { CSS?: HighlightApi } | undefined)?.CSS;
  const HighlightCtor = (win as unknown as { Highlight?: new (...r: Range[]) => unknown } | undefined)?.Highlight;
  const canRange = !!api?.highlights && !!HighlightCtor;

  /** The drawn frame whose lines read exactly as these lines. */
  const frameFor = (frameId: string, lines: string[]): HTMLElement | undefined => {
    const known = frames.get(frameId);
    if (known?.isConnected) return known;
    const want = lines.map(norm).join("|");
    for (const el of Array.from(root.querySelectorAll<HTMLElement>("[data-text-frame]"))) {
      const have = Array.from(el.querySelectorAll<HTMLElement>("[data-frame-line]")).map((l) => norm((l.textContent ?? "").replace(/-$/, ""))).join("|");
      if (have === want || have.replace(/-/g, "") === want.replace(/-/g, "")) { frames.set(frameId, el); return el; }
    }
    return undefined;
  };

  const clear = () => {
    try { api?.highlights?.delete(HIGHLIGHT_NAME); } catch { /* not supported */ }
    marked?.removeAttribute("data-reading");
    marked = null;
  };

  return {
    clear,
    /** Marks the word. Returns false when its line could not be found in the page (nothing is marked). */
    show(word: PageWord | undefined, lines: Map<string, string[]>): boolean {
      clear();
      if (!word || word.line < 0) return false;
      const frame = frameFor(word.frameId, lines.get(word.frameId) ?? []);
      const lineEl = frame?.querySelectorAll<HTMLElement>("[data-frame-line]")[word.line];
      if (!lineEl) return false;
      if (canRange) {
        const range = rangeIn(lineEl, word.from, word.to);
        if (range) { api!.highlights!.set(HIGHLIGHT_NAME, new HighlightCtor!(range)); return true; }
      }
      lineEl.setAttribute("data-reading", "line");
      marked = lineEl;
      return true;
    },
  };
}

/** A DOM range over characters [from, to) of an element's text (footnote numbers and hyphens count as text nodes too). */
export function rangeIn(el: HTMLElement, from: number, to: number): Range | undefined {
  const doc = el.ownerDocument;
  const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = doc.createRange();
  let at = 0, started = false;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const len = n.textContent?.length ?? 0;
    if (!started && from < at + len) { range.setStart(n, from - at); started = true; }
    if (started && to <= at + len) { range.setEnd(n, to - at); return range; }
    at += len;
  }
  return undefined;
}
