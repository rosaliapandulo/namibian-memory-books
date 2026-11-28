/**
 * Hyphenation for English, Afrikaans and German, with hyphenopoly. It loads only when a frame needs it
 * (a justified or columned frame), one small WebAssembly file per language, and never blocks the page:
 * until the file has arrived, or if it fails, words are returned as they are (no hyphenation).
 * Words are marked with soft hyphens (U+00AD); the flow engine breaks only there. See docs/typography.md.
 */

export const TEXT_LANGUAGES = ["en", "af", "de"] as const;
export type TextLanguage = (typeof TEXT_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: TextLanguage = "en";
export const LANGUAGE_NAMES: Record<TextLanguage, string> = { en: "English", af: "Afrikaans", de: "German" };
export const isTextLanguage = (v: unknown): v is TextLanguage => typeof v === "string" && (TEXT_LANGUAGES as readonly string[]).includes(v);

/** Pattern file per language (British English, because that is what Namibian English follows). */
const PATTERN: Record<TextLanguage, string> = { en: "en-gb", af: "af", de: "de" };
/** Language tag for the lang attribute and CSS hyphenation. */
export const HTML_LANG: Record<TextLanguage, string> = { en: "en-GB", af: "af", de: "de" };

export const SOFT_HYPHEN = "­";
export type Hyphenator = (text: string) => string;
/** Reads a pattern file; the browser fetches it, tests read it from disk. */
export type PatternLoader = (file: string) => Promise<ArrayBuffer | Uint8Array>;

/** The browser loader: Vite gives each pattern file its own URL, fetched only when asked for. */
const browserLoader: PatternLoader = async (file) => {
  const urls: Record<string, () => Promise<{ default: string }>> = {
    "en-gb.wasm": () => import("hyphenopoly/patterns/en-gb.wasm?url"),
    "af.wasm": () => import("hyphenopoly/patterns/af.wasm?url"),
    "de.wasm": () => import("hyphenopoly/patterns/de.wasm?url"),
  };
  const load = urls[file];
  if (!load) throw new Error(`No pattern file ${file}`);
  const res = await fetch((await load()).default);
  if (!res.ok) throw new Error(`Pattern file ${file} did not load`);
  return res.arrayBuffer();
};

const ready = new Map<TextLanguage, Hyphenator>();
const pending = new Map<TextLanguage, Promise<Hyphenator | null>>();
const listeners = new Set<() => void>();
export const onHyphenatorReady = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

/** Loads a language once. Resolves to null (and stays null) if loading fails, so callers fall back to no hyphenation. */
export function loadHyphenator(language: TextLanguage, loader: PatternLoader = browserLoader): Promise<Hyphenator | null> {
  const known = ready.get(language);
  if (known) return Promise.resolve(known);
  const going = pending.get(language);
  if (going) return going;
  const p = (async (): Promise<Hyphenator | null> => {
    try {
      const { default: H } = await import("hyphenopoly");
      const lang = PATTERN[language];
      const map = H.config({ hyphen: SOFT_HYPHEN, minWordLength: 6, leftmin: 3, rightmin: 3, require: [lang], loader: async (file: string) => loader(file) }) as Map<string, Promise<Hyphenator>>;
      const fn = await map.get(lang)!;
      ready.set(language, fn);
      listeners.forEach((l) => l());
      return fn;
    } catch {
      return null;
    }
  })();
  pending.set(language, p);
  return p;
}

/** The hyphenator, if it has already loaded. Never starts a load. */
export const hyphenatorFor = (language: TextLanguage): Hyphenator | undefined => ready.get(language);

/** Soft hyphens in `text`, or the text unchanged when the language has not loaded (or failed to). */
export function hyphenate(text: string, language: TextLanguage): string {
  const fn = ready.get(language);
  return fn ? fn(text.replace(/­/g, "")) : text.replace(/­/g, "");
}

/** Test helper: forget loaded languages. */
export function resetHyphenators(): void { ready.clear(); pending.clear(); }
