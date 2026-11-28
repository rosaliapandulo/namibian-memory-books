/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Where the admin's price settings are kept. Today: IndexedDB in this browser (storage rule: structured data
 * and anything the site may grow, not localStorage). Later: a Cloudflare D1 table behind a server function;
 * only the adapter changes. Every read goes through migratePriceSettings so old or damaged data never
 * breaks the site, it just means "no prices".
 */
import { useSyncExternalStore } from "react";
import { createServerBackedAdapter } from "./server-price-adapter";
import { EMPTY_PRICE_SETTINGS, FINISHING_MAX_CENTS, hasAnyPrice, type Coupon, type PriceSettings } from "./pricing-model";

export const SETTINGS_VERSION = 1;

export interface WriteOptions { allowEmpty?: boolean }
export type LoadStatus = "loading" | "ready" | "failed";

export interface SettingsAdapter {
  read(): Promise<unknown>;
  /** `allowEmpty` is set only by the explicit "clear all prices" action; the server refuses an empty document without it. */
  write(value: unknown, options?: WriteOptions): Promise<void>;
  /** Optional: set by the server-backed adapter. True when the last save reached the shared server. */
  shared?(): boolean;
  /** Optional: called when a background check found newer prices on the server. */
  onRemoteChange?(cb: () => void): void;
  onSharedChange?(cb: () => void): void;
}

// Parsed storage is untrusted; `any` lets the field-by-field checks below read it without index-signature noise.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isObj = (v: unknown): v is any => !!v && typeof v === "object" && !Array.isArray(v);
const cents = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

export function migratePriceSettings(stored: unknown): PriceSettings {
  if (!isObj(stored) || !isObj(stored.settings)) return EMPTY_PRICE_SETTINGS;
  const s = stored.settings;
  const out: PriceSettings = { ...EMPTY_PRICE_SETTINGS, sizes: {}, covers: {}, delivery: {}, bulkTiers: [], coupons: [], giftCardAmountsCents: [] };
  if (isObj(s.sizes)) for (const [id, v] of Object.entries(s.sizes)) {
    if (!isObj(v)) continue;
    const entry: PriceSettings["sizes"][string] = {};
    if (cents(v.baseCents)) entry.baseCents = v.baseCents;
    if (cents(v.extraPer10PagesCents)) entry.extraPer10PagesCents = v.extraPer10PagesCents;
    if (Object.keys(entry).length) out.sizes[id] = entry;
  }
  if (isObj(s.covers)) for (const [id, v] of Object.entries(s.covers)) if (isObj(v) && cents(v.surchargeCents)) out.covers[id] = { surchargeCents: v.surchargeCents };
  if (isObj(s.delivery)) for (const [id, v] of Object.entries(s.delivery)) if (cents(v)) out.delivery[id] = v;
  if (Array.isArray(s.bulkTiers)) out.bulkTiers = (s.bulkTiers as unknown[]).filter((t): t is { minQuantity: number; percent: number } => isObj(t) && typeof t.minQuantity === "number" && t.minQuantity >= 2 && typeof t.percent === "number" && t.percent > 0 && t.percent <= 100);
  if (Array.isArray(s.coupons)) {
    out.coupons = (s.coupons as unknown[])
      .filter((c): c is any => isObj(c) && typeof c.code === "string" && c.code.trim() !== "" && (c.kind === "percent" || c.kind === "fixed") && typeof c.value === "number" && c.value > 0)
      .map((c): Coupon => ({
        code: String(c.code).trim().toUpperCase(),
        kind: c.kind as Coupon["kind"],
        value: c.value as number,
        active: c.active !== false,
        ...(typeof c.startsAt === "string" ? { startsAt: c.startsAt } : {}),
        ...(typeof c.endsAt === "string" ? { endsAt: c.endsAt } : {}),
      }));
  }
  if (typeof s.finishingCents === "number" && Number.isInteger(s.finishingCents) && s.finishingCents >= 0 && s.finishingCents <= FINISHING_MAX_CENTS) out.finishingCents = s.finishingCents;
  if (Array.isArray(s.giftCardAmountsCents)) out.giftCardAmountsCents = (s.giftCardAmountsCents as unknown[]).filter((n): n is number => cents(n) && n > 0);
  if (Array.isArray(s.giftCards)) {
    const cards = (s.giftCards as unknown[])
      .filter((g): g is any => isObj(g) && typeof g.code === "string" && g.code.trim() !== "" && cents(g.balanceCents))
      .map((g) => ({ code: String(g.code).trim().toUpperCase(), balanceCents: g.balanceCents as number }));
    if (cards.length) out.giftCards = cards;
  }
  return out;
}

export function memoryAdapter(): SettingsAdapter {
  let value: unknown;
  return { read: async () => value, write: async (v) => { value = v; } };
}

const DB = "nmb-settings";
const STORE = "kv";
const KEY = "price-settings";

export function indexedDbAdapter(): SettingsAdapter {
  const open = () => new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return {
    async read() {
      const db = await open();
      return new Promise((resolve, reject) => { const q = db.transaction(STORE).objectStore(STORE).get(KEY); q.onsuccess = () => { db.close(); resolve(q.result); }; q.onerror = () => { db.close(); reject(q.error); }; });
    },
    async write(value) {
      const db = await open();
      return new Promise<void>((resolve, reject) => { const t = db.transaction(STORE, "readwrite"); t.objectStore(STORE).put(value, KEY); t.oncomplete = () => { db.close(); resolve(); }; t.onerror = () => { db.close(); reject(t.error); }; });
    },
  };
}

export function createPriceStore(adapter: SettingsAdapter) {
  let current: PriceSettings = EMPTY_PRICE_SETTINGS;
  let status: LoadStatus = "loading";
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());
  const sharedListeners = new Set<() => void>();
  adapter.onRemoteChange?.(() => { void store.load(); });
  adapter.onSharedChange?.(() => sharedListeners.forEach((l) => l()));
  const store = {
    getSnapshot: () => current,
    /** "loading" until the saved prices have been read; "failed" when the first read failed (the empty default is then NOT the saved state). */
    getStatus: (): LoadStatus => status,
    /** True when the last save (or the last read) came from the shared server, so every visitor sees it. */
    getShared: () => adapter.shared?.() ?? false,
    subscribeShared(l: () => void) { sharedListeners.add(l); return () => { sharedListeners.delete(l); }; },
    subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
    async load() {
      if (status === "failed") { status = "loading"; emit(); }
      try { current = migratePriceSettings(await adapter.read()); status = "ready"; } catch { if (status !== "ready") status = "failed"; }
      emit();
    },
    /** Applies a change; the new settings are used at once even if the browser could not store them. */
    async update(change: (s: PriceSettings) => PriceSettings, options?: WriteOptions): Promise<{ saved: boolean }> {
      current = migratePriceSettings({ version: SETTINGS_VERSION, settings: change(current) });
      status = "ready";
      emit();
      try { await adapter.write({ version: SETTINGS_VERSION, settings: current }, options); return { saved: true }; } catch { return { saved: false }; }
    },
  };
  return store;
}

// In a real browser the shared server sits in front of the IndexedDB copy; without IndexedDB (tests, server rendering) it stays in memory.
export const priceStore = createPriceStore(typeof indexedDB === "undefined" ? memoryAdapter() : createServerBackedAdapter(indexedDbAdapter()));
let started = false;
const SERVER_SNAPSHOT = EMPTY_PRICE_SETTINGS;

/** Live price settings; empty (no prices shown) on the server and until the browser copy has loaded. */
export function usePriceSettings(): PriceSettings {
  if (!started && typeof window !== "undefined") { started = true; void priceStore.load(); }
  return useSyncExternalStore(priceStore.subscribe, priceStore.getSnapshot, () => SERVER_SNAPSHOT);
}

/** Whether the saved prices have been read yet, and a way to try again after a failed read. */
export function usePriceLoad(): { status: LoadStatus; retry: () => void } {
  usePriceSettings();
  const status = useSyncExternalStore(priceStore.subscribe, priceStore.getStatus, () => "loading" as LoadStatus);
  return { status, retry: () => { void priceStore.load(); } };
}

/** True when the prices on this page came from, or were last saved to, the shared server. */
export function usePricesShared(): boolean {
  return useSyncExternalStore(priceStore.subscribeShared, priceStore.getShared, () => false);
}

/** True once the admin has entered at least one size price; until then no price is shown anywhere. */
export function usePricesShown(): boolean {
  return hasAnyPrice(usePriceSettings());
}
