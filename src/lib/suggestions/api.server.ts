/**
 * Request handling for /api/suggestions, free of any router so it can be tested with plain Requests.
 *
 *   POST   public. {kind, text, email?, query?, page?, panel?, template?, size?, website (honeypot)} -> {ok:true}
 *          5 an hour and 20 a day per caller, body up to 4 KB. A filled honeypot answers 200 and stores nothing.
 *   GET    admin only. ?status= & ?kind= -> {suggestions: [... , similar]} newest first
 *   PATCH  admin only. {id, status?, note?} -> {ok:true}
 */
import { callerIp, type AdminCheck } from "@/lib/shop/api.server";
import { browserFamily, cleanText, countSimilar, createWindowLimiter, isKind, isStatus, LIMITS, similarOf, validateSuggestion, type WindowLimiter } from "./suggest-model";
import type { SuggestionStore } from "./store.server";

export interface SuggestionDeps { store: SuggestionStore; isAdmin: AdminCheck; limiter?: WindowLimiter }

const HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });
const failure = (error: string, status: number, message?: string) => json(message ? { error, message } : { error }, status);

export const sharedSuggestionLimiter = createWindowLimiter();

async function readJson(request: Request): Promise<unknown | "too-big" | null> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > LIMITS.body) return "too-big";
  const text = await request.text().catch(() => "");
  if (new TextEncoder().encode(text).length > LIMITS.body) return "too-big";
  try { return JSON.parse(text); } catch { return null; }
}

export async function handleSuggestions(request: Request, deps: SuggestionDeps): Promise<Response> {
  if (request.method === "POST") return post(request, deps);
  if (request.method === "GET" || request.method === "PATCH") {
    const admin = await deps.isAdmin(request);
    if (!admin.ok) return failure("forbidden", 403);
    return request.method === "GET" ? list(request, deps) : patch(request, deps);
  }
  return failure("method-not-allowed", 405);
}

async function post(request: Request, deps: SuggestionDeps): Promise<Response> {
  if (!(deps.limiter ?? sharedSuggestionLimiter).allow(`s:${callerIp(request)}`)) return failure("rate-limited", 429, "Too many suggestions from this connection. Please try again later.");
  const body = await readJson(request);
  if (body === "too-big") return failure("too-big", 413, "That is too long. Please shorten it.");
  const v = validateSuggestion(body);
  if (!v.ok && v.honeypot) return json({ ok: true });
  if (!v.ok) return failure("invalid", 400, v.message);
  const { template, size, ...rest } = v.value;
  const context: Record<string, string> = { browser: browserFamily(request.headers.get("user-agent")) };
  if (template) context["template"] = template;
  if (size) context["size"] = size;
  await deps.store.add({ ...rest, context });
  return json({ ok: true }, 201);
}

async function list(request: Request, deps: SuggestionDeps): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const status = params.get("status");
  const kind = params.get("kind");
  if ((status && !isStatus(status)) || (kind && !isKind(kind))) return failure("bad-request", 400);
  const filter = { ...(status && isStatus(status) ? { status } : {}), ...(kind && isKind(kind) ? { kind } : {}) };
  const rows = await deps.store.list(filter);
  const counts = countSimilar(Object.keys(filter).length ? await deps.store.list() : rows);
  return json({ suggestions: rows.map((r) => ({ ...r, similar: similarOf(counts, r.text) })) });
}

async function patch(request: Request, deps: SuggestionDeps): Promise<Response> {
  const body = await readJson(request);
  const b = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  if (!b || typeof b["id"] !== "string" || b["id"].length > 80) return failure("bad-request", 400);
  const change: { status?: "new" | "seen" | "planned" | "done"; note?: string } = {};
  if (b["status"] !== undefined) { if (!isStatus(b["status"])) return failure("bad-request", 400); change.status = b["status"]; }
  if (b["note"] !== undefined) { if (typeof b["note"] !== "string") return failure("bad-request", 400); change.note = cleanText(b["note"]).slice(0, LIMITS.note); }
  if (change.status === undefined && change.note === undefined) return failure("bad-request", 400);
  const row = await deps.store.update(b["id"], change);
  return row ? json({ ok: true }) : failure("not-found", 404);
}
