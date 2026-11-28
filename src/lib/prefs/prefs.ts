import { useSyncExternalStore } from "react";

/**
 * One small preferences store per browser (see docs/features/workstation-personalisation/README.md).
 * A versioned JSON under one localStorage key, never anything sensitive, always under 4 KB.
 * Every storage call is wrapped: private windows and blocked storage just mean "not remembered".
 */

export const PREFS_KEY = "nmb-prefs-v1";
/** The key the site used before this store existed. Read once as a fallback, kept in step for light and dark, removed on reset. */
export const LEGACY_THEME_KEY = "nmb-theme";
export const MAX_PREFS_BYTES = 4096;

export type ThemePref = "light" | "dark" | "system";
export type TextScale = 100 | 115 | 130;
export type ContrastPref = "normal" | "high";
export type MotionPref = "system" | "on";

export interface Prefs {
  v: 1;
  theme: ThemePref;
  textScale: TextScale;
  contrast: ContrastPref;
  reduceMotion: MotionPref;
  readableFont: boolean;
  underlineLinks: boolean;
  /* Reserved for later slices (S2 and S3) so the stored format does not change. */
  pins: Record<string, string[]>;
  recents: Record<string, string[]>;
  collapsed: Record<string, boolean>;
  railOrder: string[];
  hintsOff: boolean;
  dismissedHints: string[];
}

export const DEFAULT_PREFS: Readonly<Prefs> = Object.freeze({
  v: 1,
  theme: "light",
  textScale: 100,
  contrast: "normal",
  reduceMotion: "system",
  readableFont: false,
  underlineLinks: false,
  pins: {},
  recents: {},
  collapsed: {},
  railOrder: [],
  hintsOff: false,
  dismissedHints: [],
});

const THEMES: readonly ThemePref[] = ["light", "dark", "system"];
const SCALES: readonly TextScale[] = [100, 115, 130];
const MAX_KEYS = 24;
const MAX_ITEMS = 60;
const MAX_STR = 80;

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const safeKey = (k: string) => k !== "__proto__" && k !== "constructor" && k !== "prototype" && k.length > 0 && k.length <= MAX_STR;
const strings = (x: unknown): string[] =>
  Array.isArray(x) ? x.filter((s): s is string => typeof s === "string" && s.length <= MAX_STR).slice(0, MAX_ITEMS) : [];

function stringLists(x: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!isObj(x)) return out;
  for (const k of Object.keys(x).slice(0, MAX_KEYS)) {
    if (!safeKey(k) || !Array.isArray(x[k])) continue;
    out[k] = strings(x[k]);
  }
  return out;
}

function flags(x: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  if (!isObj(x)) return out;
  for (const k of Object.keys(x).slice(0, MAX_ITEMS)) {
    if (safeKey(k) && typeof x[k] === "boolean") out[k] = x[k] as boolean;
  }
  return out;
}

/** Turns anything (damaged, old, newer, hand-edited) into a valid Prefs. Each field falls back on its own. */
export function parsePrefs(raw: unknown): Prefs {
  if (!isObj(raw)) return { ...DEFAULT_PREFS, pins: {}, recents: {}, collapsed: {}, railOrder: [], dismissedHints: [] };
  const d = DEFAULT_PREFS;
  return {
    v: 1,
    theme: THEMES.includes(raw["theme"] as ThemePref) ? (raw["theme"] as ThemePref) : d.theme,
    textScale: SCALES.includes(raw["textScale"] as TextScale) ? (raw["textScale"] as TextScale) : d.textScale,
    contrast: raw["contrast"] === "high" ? "high" : "normal",
    reduceMotion: raw["reduceMotion"] === "on" ? "on" : "system",
    readableFont: raw["readableFont"] === true,
    underlineLinks: raw["underlineLinks"] === true,
    pins: stringLists(raw["pins"]),
    recents: stringLists(raw["recents"]),
    collapsed: flags(raw["collapsed"]),
    railOrder: strings(raw["railOrder"]),
    hintsOff: raw["hintsOff"] === true,
    dismissedHints: strings(raw["dismissedHints"]),
  };
}

/** JSON for storage, trimmed (recents first, then pins and the rest) so it never passes 4 KB. */
export function serialisePrefs(p: Prefs): string {
  let s = JSON.stringify(p);
  if (s.length <= MAX_PREFS_BYTES) return s;
  const trimmed: Prefs = { ...p };
  for (const step of [
    () => { trimmed.recents = {}; },
    () => { trimmed.pins = {}; },
    () => { trimmed.dismissedHints = []; trimmed.railOrder = []; },
    () => { trimmed.collapsed = {}; },
  ]) {
    step();
    s = JSON.stringify(trimmed);
    if (s.length <= MAX_PREFS_BYTES) return s;
  }
  return s;
}

function readRaw(): Prefs {
  try {
    const s = localStorage.getItem(PREFS_KEY);
    if (s) return parsePrefs(JSON.parse(s));
  } catch {
    /* damaged or blocked: use defaults */
  }
  try {
    const legacy = localStorage.getItem(LEGACY_THEME_KEY);
    if (legacy === "dark" || legacy === "light") return { ...parsePrefs({}), theme: legacy };
  } catch {
    /* ignore */
  }
  return parsePrefs({});
}

let cache: Prefs | null = null;
const listeners = new Set<() => void>();

export function getPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  if (!cache) cache = readRaw();
  return cache;
}

/** Server and first-hydration snapshot: always the defaults, so markup matches. */
export function getServerPrefs(): Prefs {
  return DEFAULT_PREFS;
}

const emit = () => listeners.forEach((l) => l());

export function setPrefs(patch: Partial<Omit<Prefs, "v">>): void {
  const cur = getPrefs();
  const next = parsePrefs({ ...cur, ...patch });
  const body = serialisePrefs(next);
  if (body === JSON.stringify(cur)) return;
  cache = next;
  try {
    localStorage.setItem(PREFS_KEY, body);
    if (next.theme === "system") localStorage.removeItem(LEGACY_THEME_KEY);
    else localStorage.setItem(LEGACY_THEME_KEY, next.theme);
  } catch {
    /* not remembered, still applied for this visit */
  }
  emit();
}

/** "Reset my workspace": removes only our own keys. */
export function resetPrefs(): void {
  try {
    localStorage.removeItem(PREFS_KEY);
    localStorage.removeItem(LEGACY_THEME_KEY);
  } catch {
    /* ignore */
  }
  cache = parsePrefs({});
  emit();
}

function onStorage(e: StorageEvent) {
  if (e.key !== null && e.key !== PREFS_KEY && e.key !== LEGACY_THEME_KEY) return;
  cache = null;
  emit();
}

export function subscribePrefs(fn: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribePrefs, getPrefs, getServerPrefs);
}

export function __resetPrefsCacheForTests() {
  cache = null;
}
