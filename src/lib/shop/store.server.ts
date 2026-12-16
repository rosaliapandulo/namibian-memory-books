/**
 * Shared shop data (prices, coupons, gift cards). One interface, two implementations:
 *  - createFileShopStore: dev server. One JSON file in the git-ignored folder .data/shop (dir: null keeps it in memory, for tests).
 *  - createD1ShopStore: Cloudflare. Tables in cloudflare/schema.sql (database "nmb-shop").
 * createRuntimeShopStore picks D1 when the nmb_shop binding is present.
 * Money is whole cents. Codes are stored upper-case.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Coupon, GiftCard, PriceSettings } from "@/lib/pricing/pricing-model";

export type PriceDocument = Omit<PriceSettings, "coupons" | "giftCards">;
export interface StoredCoupon extends Coupon { maxUses: number | null; uses: number }
export interface StoredGiftCard { code: string; initialCents: number; balanceCents: number; active: boolean; createdAt: string }
export interface LedgerRow { code: string; changeCents: number; orderRef: string | null; note: string | null }

export type RedeemCardResult = { ok: true; usedCents: number; remainingCents: number } | { ok: false; reason: string };
export type RedeemCouponResult = { ok: true } | { ok: false; reason: string };

export interface ShopStore {
  getPrices(): Promise<{ settings: PriceDocument; updatedAt: string } | null>;
  setPrices(doc: PriceDocument, by: string): Promise<void>;
  /** Small shared site settings (JSON text under a key), for example which home page sections are shown. */
  getSetting(key: string): Promise<string | null>;
  setSetting(key: string, value: string, by: string): Promise<void>;

  listCoupons(): Promise<StoredCoupon[]>;
  getCoupon(code: string): Promise<StoredCoupon | null>;
  /** Creates or edits a coupon; the use counter is never touched here. */
  saveCoupon(c: Coupon & { maxUses?: number | null }): Promise<void>;
  deleteCoupon(code: string): Promise<void>;
  /** Counts one use for this order. Atomic: max_uses cannot be exceeded. Repeating the same order ref is a no-op success. */
  redeemCoupon(code: string, orderRef: string): Promise<RedeemCouponResult>;

  listGiftCards(): Promise<StoredGiftCard[]>;
  getGiftCard(code: string): Promise<StoredGiftCard | null>;
  /** Creates a card; its starting balance is also the first ledger row. */
  createGiftCard(code: string, cents: number, by: string): Promise<{ ok: true } | { ok: false; reason: string }>;
  setGiftCardActive(code: string, active: boolean): Promise<void>;
  /** Takes up to `cents` off the card (never below zero) and writes the ledger row in the same transaction. */
  redeemGiftCard(code: string, cents: number, orderRef: string): Promise<RedeemCardResult>;
  ledger(code: string): Promise<LedgerRow[]>;
}

export const normCode = (code: string) => code.trim().toUpperCase();

/* ------------------------------------------------------------------ file / memory store */

interface FileData {
  prices: { settings: PriceDocument; updatedAt: string; updatedBy: string } | null;
  settings?: Record<string, string>;
  coupons: StoredCoupon[];
  giftCards: StoredGiftCard[];
  ledger: LedgerRow[];
  redemptions: string[]; // "CODE|orderRef"
}

export const DEFAULT_SHOP_DIR = path.join(process.cwd(), ".data", "shop");

export function createFileShopStore(options: { dir?: string | null; now?: () => Date } = {}): ShopStore {
  const dir = options.dir === undefined ? DEFAULT_SHOP_DIR : options.dir;
  const now = options.now ?? (() => new Date());
  let data: FileData = { prices: null, coupons: [], giftCards: [], ledger: [], redemptions: [] };
  let loaded: Promise<void> | null = null;
  let writing: Promise<void> = Promise.resolve();
  const file = dir ? path.join(dir, "shop.json") : null;

  const load = () => (loaded ??= (async () => {
    if (!file) return;
    try { data = { ...data, ...JSON.parse(await fs.readFile(file, "utf8")) }; } catch { /* first run */ }
  })());
  const persist = async () => {
    if (!file || !dir) return;
    const snapshot = JSON.stringify(data);
    // Serialise writes; write to a temp file then rename so a crash never leaves half a file.
    writing = writing.then(async () => {
      await fs.mkdir(dir, { recursive: true });
      const tmp = `${file}.tmp`;
      await fs.writeFile(tmp, snapshot);
      await fs.rename(tmp, file);
    });
    await writing;
  };
  const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

  return {
    async getPrices() { await load(); return data.prices ? { settings: copy(data.prices.settings), updatedAt: data.prices.updatedAt } : null; },
    async setPrices(doc, by) { await load(); data.prices = { settings: copy(doc), updatedAt: now().toISOString(), updatedBy: by }; await persist(); },
    async getSetting(key) { await load(); return data.settings?.[key] ?? null; },
    async setSetting(key, value) { await load(); data.settings = { ...data.settings, [key]: value }; await persist(); },

    async listCoupons() { await load(); return copy(data.coupons); },
    async getCoupon(code) { await load(); return copy(data.coupons.find((c) => c.code === normCode(code)) ?? null); },
    async saveCoupon(c) {
      await load();
      const code = normCode(c.code);
      const existing = data.coupons.find((x) => x.code === code);
      const next: StoredCoupon = { code, kind: c.kind, value: c.value, active: c.active, ...(c.startsAt ? { startsAt: c.startsAt } : {}), ...(c.endsAt ? { endsAt: c.endsAt } : {}), maxUses: c.maxUses ?? null, uses: existing?.uses ?? 0 };
      data.coupons = [...data.coupons.filter((x) => x.code !== code), next];
      await persist();
    },
    async deleteCoupon(code) { await load(); data.coupons = data.coupons.filter((c) => c.code !== normCode(code)); await persist(); },
    async redeemCoupon(code, orderRef) {
      await load();
      const c = data.coupons.find((x) => x.code === normCode(code));
      if (!c) return { ok: false, reason: "That code is not recognised." };
      const key = `${c.code}|${orderRef}`;
      if (data.redemptions.includes(key)) return { ok: true };
      if (c.maxUses !== null && c.uses >= c.maxUses) return { ok: false, reason: "That code has been used up." };
      c.uses += 1; data.redemptions.push(key);
      await persist();
      return { ok: true };
    },

    async listGiftCards() { await load(); return copy(data.giftCards); },
    async getGiftCard(code) { await load(); return copy(data.giftCards.find((g) => g.code === normCode(code)) ?? null); },
    async createGiftCard(code, cents, _by) {
      await load();
      const c = normCode(code);
      if (!Number.isInteger(cents) || cents <= 0) return { ok: false, reason: "The amount must be a positive whole number of cents." };
      if (data.giftCards.some((g) => g.code === c)) return { ok: false, reason: "That gift card code already exists." };
      data.giftCards.push({ code: c, initialCents: cents, balanceCents: cents, active: true, createdAt: now().toISOString() });
      data.ledger.push({ code: c, changeCents: cents, orderRef: null, note: "issued" });
      await persist();
      return { ok: true };
    },
    async setGiftCardActive(code, active) { await load(); const g = data.giftCards.find((x) => x.code === normCode(code)); if (g) { g.active = active; await persist(); } },
    async redeemGiftCard(code, cents, orderRef) {
      await load();
      const g = data.giftCards.find((x) => x.code === normCode(code));
      if (!g || !g.active) return { ok: false, reason: "That gift card is not valid." };
      if (!Number.isInteger(cents) || cents <= 0) return { ok: false, reason: "Nothing to redeem." };
      if (data.ledger.some((l) => l.code === g.code && l.orderRef === orderRef && l.changeCents < 0)) return { ok: true, usedCents: 0, remainingCents: g.balanceCents };
      if (g.balanceCents < cents) return { ok: false, reason: "The gift card balance is too low." };
      g.balanceCents -= cents;
      data.ledger.push({ code: g.code, changeCents: -cents, orderRef, note: null });
      await persist();
      return { ok: true, usedCents: cents, remainingCents: g.balanceCents };
    },
    async ledger(code) { await load(); return copy(data.ledger.filter((l) => l.code === normCode(code))); },
  };
}

/* ------------------------------------------------------------------ Cloudflare D1 store */

export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<{ meta: { changes?: number; last_row_id?: number } }>;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results: T[] }>;
}
export interface D1Like {
  prepare(sql: string): D1Statement;
  /** Runs the statements in order as ONE transaction (all or nothing). */
  batch(statements: D1Statement[]): Promise<Array<{ meta: { changes?: number } }>>;
}

interface CouponRow { code: string; kind: "percent" | "fixed"; value: number; active: number; starts_at: string | null; ends_at: string | null; max_uses: number | null; uses: number }
interface CardRow { code: string; initial_cents: number; balance_cents: number; active: number; created_at: string }

const toCoupon = (r: CouponRow): StoredCoupon => ({ code: r.code, kind: r.kind, value: r.value, active: !!r.active, ...(r.starts_at ? { startsAt: r.starts_at } : {}), ...(r.ends_at ? { endsAt: r.ends_at } : {}), maxUses: r.max_uses, uses: r.uses });
const toCard = (r: CardRow): StoredGiftCard => ({ code: r.code, initialCents: r.initial_cents, balanceCents: r.balance_cents, active: !!r.active, createdAt: r.created_at });

export function createD1ShopStore(db: D1Like): ShopStore {
  const q = (sql: string, ...args: unknown[]) => db.prepare(sql).bind(...args);
  return {
    async getPrices() {
      const row = await q("SELECT value, updated_at FROM settings WHERE key = 'prices'").first<{ value: string; updated_at: string }>();
      if (!row) return null;
      try { return { settings: JSON.parse(row.value) as PriceDocument, updatedAt: row.updated_at }; } catch { return null; }
    },
    async setPrices(doc, by) {
      await q("INSERT INTO settings (key, value, version, updated_at, updated_by) VALUES ('prices', ?, 1, datetime('now'), ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by", JSON.stringify(doc), by).run();
    },

    async getSetting(key) {
      const row = await q("SELECT value FROM settings WHERE key = ?", key).first<{ value: string }>();
      return row?.value ?? null;
    },
    async setSetting(key, value, by) {
      await q("INSERT INTO settings (key, value, version, updated_at, updated_by) VALUES (?, ?, 1, datetime('now'), ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by", key, value, by).run();
    },

    async listCoupons() { return (await q("SELECT * FROM coupons ORDER BY code").all<CouponRow>()).results.map(toCoupon); },
    async getCoupon(code) { const r = await q("SELECT * FROM coupons WHERE code = ?", normCode(code)).first<CouponRow>(); return r ? toCoupon(r) : null; },
    async saveCoupon(c) {
      await q(
        "INSERT INTO coupons (code, kind, value, active, starts_at, ends_at, max_uses) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(code) DO UPDATE SET kind = excluded.kind, value = excluded.value, active = excluded.active, starts_at = excluded.starts_at, ends_at = excluded.ends_at, max_uses = excluded.max_uses",
        normCode(c.code), c.kind, c.value, c.active ? 1 : 0, c.startsAt ?? null, c.endsAt ?? null, c.maxUses ?? null,
      ).run();
    },
    async deleteCoupon(code) {
      await db.batch([q("DELETE FROM coupon_redemptions WHERE code = ?", normCode(code)), q("DELETE FROM coupons WHERE code = ?", normCode(code))]);
    },
    async redeemCoupon(code, orderRef) {
      const c = normCode(code);
      const exists = await q("SELECT 1 AS x FROM coupons WHERE code = ?", c).first();
      if (!exists) return { ok: false, reason: "That code is not recognised." };
      // One transaction: the counter only moves when there is room and this order has not counted yet, and the
      // redemption row is written only when the counter moved (changes() is the row count of the previous statement).
      const [first] = await db.batch([
        q("UPDATE coupons SET uses = uses + 1 WHERE code = ? AND (max_uses IS NULL OR uses < max_uses) AND NOT EXISTS (SELECT 1 FROM coupon_redemptions WHERE code = ? AND order_ref = ?)", c, c, orderRef),
        q("INSERT OR IGNORE INTO coupon_redemptions (code, order_ref) SELECT ?, ? WHERE changes() > 0", c, orderRef),
      ]);
      if ((first?.meta.changes ?? 0) > 0) return { ok: true };
      const already = await q("SELECT 1 AS x FROM coupon_redemptions WHERE code = ? AND order_ref = ?", c, orderRef).first();
      return already ? { ok: true } : { ok: false, reason: "That code has been used up." };
    },

    async listGiftCards() { return (await q("SELECT * FROM gift_cards ORDER BY created_at, code").all<CardRow>()).results.map(toCard); },
    async getGiftCard(code) { const r = await q("SELECT * FROM gift_cards WHERE code = ?", normCode(code)).first<CardRow>(); return r ? toCard(r) : null; },
    async createGiftCard(code, cents, by) {
      const c = normCode(code);
      if (!Number.isInteger(cents) || cents <= 0) return { ok: false, reason: "The amount must be a positive whole number of cents." };
      if (await q("SELECT 1 AS x FROM gift_cards WHERE code = ?", c).first()) return { ok: false, reason: "That gift card code already exists." };
      await db.batch([
        q("INSERT INTO gift_cards (code, initial_cents, balance_cents, created_by) VALUES (?, ?, ?, ?)", c, cents, cents, by),
        q("INSERT INTO gift_card_ledger (code, change_cents, note) VALUES (?, ?, 'issued')", c, cents),
      ]);
      return { ok: true };
    },
    async setGiftCardActive(code, active) { await q("UPDATE gift_cards SET active = ? WHERE code = ?", active ? 1 : 0, normCode(code)).run(); },
    async redeemGiftCard(code, cents, orderRef) {
      const c = normCode(code);
      if (!Number.isInteger(cents) || cents <= 0) return { ok: false, reason: "Nothing to redeem." };
      const done = await q("SELECT 1 AS x FROM gift_card_ledger WHERE code = ? AND order_ref = ? AND change_cents < 0", c, orderRef).first();
      if (done) { const g = await this.getGiftCard(c); return { ok: true, usedCents: 0, remainingCents: g?.balanceCents ?? 0 }; }
      // The balance moves only if it covers the amount (so it can never go below zero), and the ledger row is
      // written in the same transaction only if the balance moved.
      const [first] = await db.batch([
        q("UPDATE gift_cards SET balance_cents = balance_cents - ? WHERE code = ? AND active = 1 AND balance_cents >= ?", cents, c, cents),
        q("INSERT INTO gift_card_ledger (code, change_cents, order_ref) SELECT ?, ?, ? WHERE changes() > 0", c, -cents, orderRef),
      ]);
      if ((first?.meta.changes ?? 0) === 0) return { ok: false, reason: "The gift card balance is too low." };
      const g = await this.getGiftCard(c);
      return { ok: true, usedCents: cents, remainingCents: g?.balanceCents ?? 0 };
    },
    async ledger(code) {
      return (await q("SELECT code, change_cents, order_ref, note FROM gift_card_ledger WHERE code = ? ORDER BY id", normCode(code)).all<{ code: string; change_cents: number; order_ref: string | null; note: string | null }>())
        .results.map((r) => ({ code: r.code, changeCents: r.change_cents, orderRef: r.order_ref, note: r.note }));
    },
  };
}

/* ------------------------------------------------------------------ choosing at runtime */

export interface ShopEnv { nmb_shop?: D1Like }

export function createRuntimeShopStore(env: ShopEnv | null | undefined, fileOptions: { dir?: string | null } = {}): ShopStore {
  if (env?.nmb_shop) return createD1ShopStore(env.nmb_shop);
  return createFileShopStore(fileOptions);
}

export function toCardForPricing(g: StoredGiftCard): GiftCard { return { code: g.code, balanceCents: g.balanceCents }; }
