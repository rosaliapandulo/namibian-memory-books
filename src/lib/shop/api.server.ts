/**
 * Request handling for the shop routes, free of any router so it can be tested with plain Requests.
 *
 *   GET  /api/shop/prices               public: the price document only (never coupons or gift cards)
 *   PUT  /api/shop/prices               admin:  replace the price document (an empty one over saved prices needs {allowEmpty:true})
 *   GET/PUT /api/site/home-sections     public read, admin write: which optional home page sections are shown
 *   POST /api/shop/coupons/check        {code, amountCents}  -> {ok, code, discountCents} | {ok:false, reason}   (20/min per IP)
 *   POST /api/shop/gift-cards/check     {code, dueCents}     -> {ok, usedCents, remainingCents} | {ok:false, reason}
 *   GET/PUT/DELETE /api/shop/coupons    admin: list, create or edit, delete (?code=)
 *   GET/POST/PATCH /api/shop/gift-cards admin: list, issue {amountCents, code?}, enable/disable {code, active}
 */
import { applyCoupon, applyGiftCard, newGiftCardCode } from "@/lib/pricing/pricing-model";
import { migratePriceSettings, SETTINGS_VERSION } from "@/lib/pricing/price-store";
import { HOME_SECTIONS_KEY, migrateHomeSections } from "@/lib/site/home-sections";
import { toCardForPricing, type PriceDocument, type ShopStore } from "./store.server";

export type AdminCheck = (request: Request) => Promise<{ ok: true; userId: string } | { ok: false }>;
export interface ShopDeps { store: ShopStore; isAdmin: AdminCheck; now?: () => number; limiter?: RateLimiter }

const HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });
const failure = (error: string, status: number) => json({ error }, status);
const MAX_BODY = 256 * 1024;

/* ---- rate limit: 20 checks per minute per caller (kept in memory of this server process / worker isolate) */
export interface RateLimiter { allow(key: string): boolean }
export function createRateLimiter(limit = 20, windowMs = 60_000, now: () => number = Date.now): RateLimiter {
  const hits = new Map<string, number[]>();
  return {
    allow(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((x) => t - x < windowMs);
      if (recent.length >= limit) { hits.set(key, recent); return false; }
      recent.push(t); hits.set(key, recent);
      if (hits.size > 5000) for (const [k, v] of hits) if (v.every((x) => t - x >= windowMs)) hits.delete(k);
      return true;
    },
  };
}
export const sharedLimiter = createRateLimiter();

export function callerIp(request: Request): string {
  const h = request.headers;
  return h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "local";
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY) return null;
  const text = await request.text().catch(() => "");
  if (text.length > MAX_BODY) return null;
  try { const v = JSON.parse(text); return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null; } catch { return null; }
}
const wholeCents = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 1_000_000_000;

/** The public price document: sizes, covers, delivery, bulk tiers, gift card amounts. Coupons and cards are stripped. */
export function publicPrices(settings: unknown): PriceDocument {
  const { coupons: _c, giftCards: _g, ...rest } = migratePriceSettings({ version: SETTINGS_VERSION, settings });
  return rest;
}

export async function handleGetPrices(_request: Request, deps: ShopDeps): Promise<Response> {
  const row = await deps.store.getPrices();
  return json({ settings: row ? publicPrices(row.settings) : null, updatedAt: row?.updatedAt ?? null });
}

/** True when the document holds no size, cover or delivery price at all. */
const isBlankPrices = (d: PriceDocument) => Object.keys(d.sizes).length === 0 && Object.keys(d.covers).length === 0 && Object.keys(d.delivery).length === 0;

export async function handlePutPrices(request: Request, deps: ShopDeps): Promise<Response> {
  const admin = await deps.isAdmin(request);
  if (!admin.ok) return failure("forbidden", 403);
  const body = await readJson(request);
  if (!body || typeof body["settings"] !== "object" || body["settings"] === null) return failure("bad-request", 400);
  const doc = publicPrices(body["settings"]); // validated and migrated; coupons and cards in the body are dropped
  if (body["allowEmpty"] !== true && isBlankPrices(doc)) {
    // A form that never finished loading would send an empty document: only the Reset action may clear saved prices.
    const current = await deps.store.getPrices();
    if (current && !isBlankPrices(publicPrices(current.settings))) return failure("would-clear-prices", 409);
  }
  await deps.store.setPrices(doc, admin.userId);
  return json({ ok: true, settings: doc });
}

/** Public: which home page sections are shown. Nothing saved yet means everything optional is hidden. */
export async function handleGetHomeSections(_request: Request, deps: ShopDeps): Promise<Response> {
  const raw = await deps.store.getSetting(HOME_SECTIONS_KEY);
  let stored: unknown = null;
  try { stored = raw ? JSON.parse(raw) : null; } catch { /* damaged value: treat as nothing saved */ }
  return json({ sections: migrateHomeSections(stored) });
}

export async function handlePutHomeSections(request: Request, deps: ShopDeps): Promise<Response> {
  const admin = await deps.isAdmin(request);
  if (!admin.ok) return failure("forbidden", 403);
  const body = await readJson(request);
  if (!body || typeof body["sections"] !== "object" || body["sections"] === null) return failure("bad-request", 400);
  const sections = migrateHomeSections(body["sections"]);
  await deps.store.setSetting(HOME_SECTIONS_KEY, JSON.stringify(sections), admin.userId);
  return json({ ok: true, sections });
}

export async function handleCouponCheck(request: Request, deps: ShopDeps): Promise<Response> {
  if (!(deps.limiter ?? sharedLimiter).allow(`c:${callerIp(request)}`)) return failure("rate-limited", 429);
  const body = await readJson(request);
  if (!body || typeof body["code"] !== "string" || !wholeCents(body["amountCents"])) return failure("bad-request", 400);
  const coupon = await deps.store.getCoupon(body["code"]);
  if (!coupon) return json({ ok: false, reason: "That code is not recognised." });
  if (coupon.maxUses !== null && coupon.uses >= coupon.maxUses) return json({ ok: false, reason: "That code has been used up." });
  const r = applyCoupon([coupon], body["code"], body["amountCents"], new Date((deps.now ?? Date.now)()));
  return json(r);
}

export async function handleGiftCardCheck(request: Request, deps: ShopDeps): Promise<Response> {
  if (!(deps.limiter ?? sharedLimiter).allow(`g:${callerIp(request)}`)) return failure("rate-limited", 429);
  const body = await readJson(request);
  if (!body || typeof body["code"] !== "string" || !wholeCents(body["dueCents"])) return failure("bad-request", 400);
  const card = await deps.store.getGiftCard(body["code"]);
  if (!card || !card.active) return json({ ok: false, reason: "That gift card is not valid." });
  if (card.balanceCents <= 0) return json({ ok: false, reason: "That gift card has no balance left." });
  return json({ ok: true, ...applyGiftCard(toCardForPricing(card), body["dueCents"]) });
}

export async function handleCoupons(request: Request, deps: ShopDeps): Promise<Response> {
  const admin = await deps.isAdmin(request);
  if (!admin.ok) return failure("forbidden", 403);
  if (request.method === "GET") return json({ coupons: await deps.store.listCoupons() });
  if (request.method === "DELETE") {
    const code = new URL(request.url).searchParams.get("code");
    if (!code) return failure("bad-request", 400);
    await deps.store.deleteCoupon(code);
    return json({ ok: true });
  }
  if (request.method === "PUT") {
    const b = await readJson(request);
    const code = typeof b?.["code"] === "string" ? b["code"].trim() : "";
    const kind = b?.["kind"];
    const value = b?.["value"];
    if (!b || !code || code.length > 40 || (kind !== "percent" && kind !== "fixed") || typeof value !== "number" || !Number.isInteger(value) || value <= 0 || (kind === "percent" && value > 100)) return failure("bad-request", 400);
    const maxUses = b["maxUses"];
    if (maxUses != null && (typeof maxUses !== "number" || !Number.isInteger(maxUses) || maxUses < 1)) return failure("bad-request", 400);
    const dateOk = (v: unknown) => v == null || (typeof v === "string" && !Number.isNaN(Date.parse(v)));
    if (!dateOk(b["startsAt"]) || !dateOk(b["endsAt"])) return failure("bad-request", 400);
    await deps.store.saveCoupon({
      code, kind, value, active: b["active"] !== false,
      ...(typeof b["startsAt"] === "string" ? { startsAt: b["startsAt"] } : {}),
      ...(typeof b["endsAt"] === "string" ? { endsAt: b["endsAt"] } : {}),
      maxUses: (maxUses as number | null | undefined) ?? null,
    });
    return json({ ok: true });
  }
  return failure("method-not-allowed", 405);
}

export async function handleGiftCards(request: Request, deps: ShopDeps): Promise<Response> {
  const admin = await deps.isAdmin(request);
  if (!admin.ok) return failure("forbidden", 403);
  if (request.method === "GET") {
    const code = new URL(request.url).searchParams.get("ledger");
    if (code) return json({ ledger: await deps.store.ledger(code) });
    return json({ giftCards: await deps.store.listGiftCards() });
  }
  const b = await readJson(request);
  if (!b) return failure("bad-request", 400);
  if (request.method === "POST") {
    if (!wholeCents(b["amountCents"]) || b["amountCents"] === 0) return failure("bad-request", 400);
    const code = typeof b["code"] === "string" && b["code"].trim() ? b["code"].trim() : newGiftCardCode();
    const r = await deps.store.createGiftCard(code, b["amountCents"], admin.userId);
    return r.ok ? json({ ok: true, code: code.toUpperCase() }, 201) : json({ ok: false, reason: r.reason }, 409);
  }
  if (request.method === "PATCH") {
    if (typeof b["code"] !== "string" || typeof b["active"] !== "boolean") return failure("bad-request", 400);
    await deps.store.setGiftCardActive(b["code"], b["active"]);
    return json({ ok: true });
  }
  return failure("method-not-allowed", 405);
}
