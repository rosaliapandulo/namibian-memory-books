/**
 * Puts the shared server in front of a local settings adapter.
 *  - read: the local copy (IndexedDB) answers at once; the server copy is fetched in the background and, when it
 *    differs, replaces the price fields and is kept locally as the offline fallback. With no local copy yet the
 *    first read waits briefly for the server.
 *  - write: the local copy is written first (so the admin never loses work), then the prices are PUT to the server
 *    and the admin's coupons and gift cards are synced to the server tables. `shared()` says whether that worked.
 * Coupons and gift cards are never read back from the server by visitors: they are checked server-side only.
 */
import type { SettingsAdapter, WriteOptions } from "./price-store";

export interface ServerAdapterOptions {
  fetchFn?: typeof fetch;
  getToken?: () => Promise<string | null>;
  baseUrl?: string;
  now?: () => number;
  revalidateEveryMs?: number;
  firstReadWaitMs?: number;
}
export interface ServerBackedAdapter extends SettingsAdapter {
  /** True after the last save reached the server (or the last read came from it). */
  shared(): boolean;
  onRemoteChange(cb: () => void): void;
  onSharedChange(cb: () => void): void;
}

const PRICE_KEYS = ["sizes", "covers", "delivery", "bulkTiers", "giftCardAmountsCents", "finishingCents"] as const;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = { version?: number; settings?: any };

async function defaultToken(): Promise<string | null> {
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    return (await supabase.auth.getSession()).data.session?.access_token ?? null;
  } catch { return null; }
}

export function createServerBackedAdapter(local: SettingsAdapter, options: ServerAdapterOptions = {}): ServerBackedAdapter {
  const base = options.baseUrl ?? "";
  const now = options.now ?? Date.now;
  const every = options.revalidateEveryMs ?? 30_000;
  const firstWait = options.firstReadWaitMs ?? 4_000;
  const getToken = options.getToken ?? defaultToken;
  const doFetch = (input: string, init?: RequestInit) => (options.fetchFn ?? fetch)(base + input, init);
  let sharedNow = false;
  let lastCheck = -Infinity;
  let cache: Doc | undefined;
  /** True when the last server check failed (down, refused, or too slow), as opposed to "answered: no prices published". */
  let lastCheckFailed = false;
  const remoteCbs: Array<() => void> = [];
  const sharedCbs: Array<() => void> = [];
  const setShared = (v: boolean) => { if (sharedNow !== v) { sharedNow = v; sharedCbs.forEach((c) => c()); } };

  const merge = (localDoc: Doc | undefined, remote: Record<string, unknown>): Doc => {
    const ls = localDoc?.settings ?? {};
    const settings: Record<string, unknown> = { ...ls };
    for (const k of PRICE_KEYS) settings[k] = remote[k];
    return { version: localDoc?.version ?? 1, settings };
  };

  async function fetchRemote(localDoc: Doc | undefined): Promise<Doc | null> {
    try {
      const res = await doFetch("/api/shop/prices", { headers: { accept: "application/json" } });
      if (!res.ok) { setShared(false); lastCheckFailed = true; return null; }
      const body = (await res.json()) as { settings: Record<string, unknown> | null };
      lastCheckFailed = false;
      if (!body.settings) return null; // the admin has not published prices yet: keep the local copy
      setShared(true);
      return merge(localDoc, body.settings);
    } catch { setShared(false); lastCheckFailed = true; return null; }
  }

  async function revalidate(localDoc: Doc | undefined) {
    lastCheck = now();
    const merged = await fetchRemote(localDoc);
    if (!merged) return;
    if (JSON.stringify(merged) === JSON.stringify(cache)) return;
    cache = merged;
    try { await local.write(merged); } catch { /* offline copy could not be stored; memory copy still serves */ }
    remoteCbs.forEach((c) => c());
  }

  async function authHeaders(): Promise<Record<string, string>> {
    const token = await getToken();
    return { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) };
  }

  async function syncCouponsAndCards(settings: Record<string, any>, headers: Record<string, string>) { // eslint-disable-line @typescript-eslint/no-explicit-any
    const coupons: Array<{ code: string; kind: string; value: number; active: boolean; startsAt?: string; endsAt?: string }> = settings["coupons"] ?? [];
    const wanted = new Set(coupons.map((c) => c.code.toUpperCase()));
    const listed = await doFetch("/api/shop/coupons", { headers });
    if (!listed.ok) throw new Error("coupon list");
    for (const c of ((await listed.json()) as { coupons: Array<{ code: string }> }).coupons)
      if (!wanted.has(c.code)) await doFetch(`/api/shop/coupons?code=${encodeURIComponent(c.code)}`, { method: "DELETE", headers });
    for (const c of coupons) await doFetch("/api/shop/coupons", { method: "PUT", headers, body: JSON.stringify(c) });
    const cards: Array<{ code: string; balanceCents: number }> = settings["giftCards"] ?? [];
    const cardList = await doFetch("/api/shop/gift-cards", { headers });
    if (!cardList.ok) throw new Error("gift card list");
    const known = new Set(((await cardList.json()) as { giftCards: Array<{ code: string }> }).giftCards.map((g) => g.code));
    for (const g of cards) if (!known.has(g.code.toUpperCase()) && g.balanceCents > 0)
      await doFetch("/api/shop/gift-cards", { method: "POST", headers, body: JSON.stringify({ code: g.code, amountCents: g.balanceCents }) });
  }

  return {
    shared: () => sharedNow,
    onRemoteChange: (cb) => { remoteCbs.push(cb); },
    onSharedChange: (cb) => { sharedCbs.push(cb); },

    async read() {
      let localDoc: Doc | undefined;
      try { localDoc = (await local.read()) as Doc | undefined; } catch { localDoc = undefined; }
      if (cache) localDoc = { ...cache, settings: { ...cache.settings, coupons: localDoc?.settings?.["coupons"], giftCards: localDoc?.settings?.["giftCards"] } };
      if (!localDoc?.settings || now() - lastCheck >= every) {
        const pending = revalidate(localDoc);
        if (!localDoc?.settings) {
          // Nothing stored here yet: wait briefly for the server. If it cannot answer, say so; "no prices" would be a lie
          // that the admin form could then save over the real prices.
          const answered = await Promise.race([pending.then(() => true), new Promise<boolean>((r) => setTimeout(() => r(false), firstWait))]);
          if (cache ?? localDoc) return cache ?? localDoc;
          if (!answered || lastCheckFailed) throw new Error("saved prices could not be loaded");
          return undefined;
        }
        void pending;
      }
      return localDoc;
    },

    async write(value, writeOptions?: WriteOptions) {
      let localError: unknown;
      try { await local.write(value); } catch (error) { localError = error; }
      const doc = value as Doc;
      try {
        const headers = await authHeaders();
        const settings = doc.settings ?? {};
        const body: Record<string, unknown> = {};
        for (const k of PRICE_KEYS) body[k] = settings[k];
        const res = await doFetch("/api/shop/prices", { method: "PUT", headers, body: JSON.stringify({ settings: body, ...(writeOptions?.allowEmpty ? { allowEmpty: true } : {}) }) });
        if (!res.ok) throw new Error(`save ${res.status}`);
        cache = merge(doc, body);
        setShared(true);
        try { await syncCouponsAndCards(settings, headers); } catch { /* prices are shared; coupon sync retries on the next save */ }
      } catch {
        setShared(false);
        if (localError) throw localError;
      }
    },
  };
}
