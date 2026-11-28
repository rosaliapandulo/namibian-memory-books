/**
 * Typographic quotes, dashes and ellipsis for NEW text typed into a magazine frame. It is applied when the
 * customer finishes typing in a frame, never to captions or text that is already stored. Pure.
 */
import type { TextLanguage } from "./hyphenate";

const OPENERS = /[\s([{—–“‘„‚]/;

interface Quotes { open: string; close: string; sOpen: string; sClose: string }
const QUOTES: Record<TextLanguage, Quotes> = {
  en: { open: "“", close: "”", sOpen: "‘", sClose: "’" },
  af: { open: "“", close: "”", sOpen: "‘", sClose: "’" },
  de: { open: "„", close: "“", sOpen: "‚", sClose: "‘" },
};

export function smartTypography(text: string, language: TextLanguage = "en"): string {
  const q = QUOTES[language] ?? QUOTES.en;
  let out = text.replace(/\.\.\./g, "…").replace(/(\s)--?(\s)/g, "$1–$2").replace(/(\d)--?(\d)/g, "$1–$2").replace(/(\S)--(\S)/g, "$1—$2");
  let result = "";
  for (let i = 0; i < out.length; i++) {
    const ch = out[i]!;
    const prev = i === 0 ? "" : out[i - 1]!;
    const opening = prev === "" || OPENERS.test(prev);
    if (ch === "\"") result += opening ? q.open : q.close;
    else if (ch === "'") {
      // An apostrophe inside a word (don't) or at the end (the 1990s') closes; a leading one opens.
      const next = out[i + 1] ?? "";
      result += opening && /\S/.test(next) && !/^\d{2}s?\b/.test(out.slice(i + 1)) ? q.sOpen : q.sClose;
    } else result += ch;
  }
  out = result;
  return out;
}
