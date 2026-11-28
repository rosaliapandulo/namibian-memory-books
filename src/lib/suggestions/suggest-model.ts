/**
 * Pure helpers for "Suggest something": the kinds, validation, cleaning, grouping of similar texts and the
 * per-caller limiter. No browser or server APIs, so the browser and the server share one set of rules.
 */

export const SUGGEST_KINDS = [
  { id: "clipart", label: "Clip art" },
  { id: "template", label: "Template" },
  { id: "layout", label: "Layout" },
  { id: "font", label: "Font" },
  { id: "size", label: "Size or book type" },
  { id: "other", label: "Something else" },
] as const;
export type SuggestKind = (typeof SUGGEST_KINDS)[number]["id"];
export const kindLabel = (id: string): string => SUGGEST_KINDS.find((k) => k.id === id)?.label ?? "Something else";
export const isKind = (v: unknown): v is SuggestKind => SUGGEST_KINDS.some((k) => k.id === v);

export const STATUSES = [
  { id: "new", label: "New" },
  { id: "seen", label: "Seen" },
  { id: "planned", label: "Planned" },
  { id: "done", label: "Done" },
] as const;
export type SuggestStatus = (typeof STATUSES)[number]["id"];
export const isStatus = (v: unknown): v is SuggestStatus => STATUSES.some((s) => s.id === v);

export const LIMITS = { text: 500, minText: 3, email: 200, query: 200, page: 200, panel: 60, template: 80, size: 60, note: 300, body: 4096 } as const;

/** What the browser sends. Everything is a plain string; nothing here is trusted until validated. */
export interface SuggestInput {
  kind: SuggestKind;
  text: string;
  email: string;
  query: string;
  page: string;
  panel: string;
  template: string;
  size: string;
}

const CONTROL = new RegExp("[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069\uFEFF]", "g");

/** Control characters out, line breaks and tabs to a space, runs of spaces collapsed, ends trimmed. */
export function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\s+/g, " ")
    .replace(CONTROL, "")
    .replace(/ {2,}/g, " ")
    .trim();
}

const EMAIL = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;
export const isEmail = (v: string) => v.length <= LIMITS.email && EMAIL.test(v);

export type Validation =
  | { ok: true; value: SuggestInput }
  | { ok: false; honeypot: true }
  | { ok: false; honeypot?: false; field: "text" | "email" | "kind"; message: string };

export const HONEYPOT_FIELD = "website";

/** Checks one suggestion. A filled honeypot is reported as such so the server can answer 200 and store nothing. */
export function validateSuggestion(body: unknown): Validation {
  const b = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const trap = b[HONEYPOT_FIELD];
  if (typeof trap === "string" && trap.trim() !== "") return { ok: false, honeypot: true };
  const text = cleanText(b["text"]);
  if (text.length < LIMITS.minText) return { ok: false, field: "text", message: "Please say a little more, at least 3 characters." };
  if (text.length > LIMITS.text) return { ok: false, field: "text", message: "Please keep it under 500 characters." };
  const kind = b["kind"] === undefined || b["kind"] === "" ? "other" : b["kind"];
  if (!isKind(kind)) return { ok: false, field: "kind", message: "Please choose one of the kinds shown." };
  const email = cleanText(b["email"]);
  if (email && !isEmail(email)) return { ok: false, field: "email", message: "That email address does not look right. You can leave it empty." };
  const page = cleanText(b["page"]).slice(0, LIMITS.page);
  return {
    ok: true,
    value: {
      kind,
      text,
      email,
      query: cleanText(b["query"]).slice(0, LIMITS.query),
      page: page.startsWith("/") ? page : "",
      panel: cleanText(b["panel"]).slice(0, LIMITS.panel),
      template: cleanText(b["template"]).slice(0, LIMITS.template),
      size: cleanText(b["size"]).slice(0, LIMITS.size),
    },
  };
}

/** Browser family only, never the full user agent string. */
export function browserFamily(userAgent: string | null | undefined): string {
  const ua = userAgent ?? "";
  if (/Edg(e|A|iOS)?\//.test(ua)) return "Edge";
  if (/OPR\/|Opera/.test(ua)) return "Opera";
  if (/SamsungBrowser/.test(ua)) return "Samsung Internet";
  if (/Firefox\/|FxiOS/.test(ua)) return "Firefox";
  if (/Chrome\/|CriOS/.test(ua)) return "Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "Other";
}

/** Lower case, punctuation trimmed from both ends, runs of spaces collapsed. Used to find identical suggestions. */
export function normaliseText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[\s\p{P}\p{S}]+|[\s\p{P}\p{S}]+$/gu, "")
    .trim();
}

/** How many suggestions share each normalised text. Empty normalised texts are never counted together. */
export function countSimilar(items: Array<{ text: string }>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const it of items) {
    const key = normaliseText(it.text);
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}
export const similarOf = (counts: Map<string, number>, text: string): number => counts.get(normaliseText(text)) ?? 1;

/* ---- per-caller limiter, in memory: 5 an hour and 20 a day by default */
export interface WindowRule { limit: number; windowMs: number }
export interface WindowLimiter { allow(key: string): boolean }
export const DEFAULT_RULES: WindowRule[] = [{ limit: 5, windowMs: 3_600_000 }, { limit: 20, windowMs: 86_400_000 }];

export function createWindowLimiter(rules: WindowRule[] = DEFAULT_RULES, now: () => number = Date.now): WindowLimiter {
  const hits = new Map<string, number[]>();
  const longest = Math.max(...rules.map((r) => r.windowMs));
  return {
    allow(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((x) => t - x < longest);
      const blocked = rules.some((r) => recent.filter((x) => t - x < r.windowMs).length >= r.limit);
      if (!blocked) recent.push(t);
      hits.set(key, recent);
      if (hits.size > 5000) for (const [k, v] of hits) if (v.every((x) => t - x >= longest)) hits.delete(k);
      return !blocked;
    },
  };
}
