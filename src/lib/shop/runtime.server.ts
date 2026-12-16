/**
 * Chooses and caches the shop store for this server process. The Cloudflare entry (src/server.ts) hands over its
 * env on every request; when it holds the nmb_shop binding the D1 store is used, otherwise the dev file store.
 */
import { createRuntimeShopStore, type ShopEnv, type ShopStore } from "./store.server";
import { supabaseAdminCheck } from "./admin.server";
import type { ShopDeps } from "./api.server";

let env: ShopEnv | null = null;
let store: ShopStore | null = null;
let storeFor: unknown = undefined;

export function setShopEnv(next: unknown): void {
  env = next && typeof next === "object" ? (next as ShopEnv) : null;
}

/**
 * Nitro's Cloudflare handler keeps the Worker env on globalThis.__env__ and calls the app without it, so the
 * entry file (src/server.ts) can receive `undefined`. Without this fallback the shop silently used the
 * throwaway file store on Cloudflare and nothing was saved.
 */
export function nitroEnv(): unknown {
  return (globalThis as { __env__?: unknown }).__env__;
}

/** The env the Cloudflare entry handed over, else the one Nitro keeps (null on the dev server). */
export function getShopEnv(): ShopEnv | null {
  if (env) return env;
  const fallback = nitroEnv();
  return fallback && typeof fallback === "object" ? (fallback as ShopEnv) : null;
}

export function getShopStore(): ShopStore {
  const current = getShopEnv();
  const binding = current?.nmb_shop ?? null;
  if (!store || storeFor !== binding) { store = createRuntimeShopStore(current); storeFor = binding; }
  return store;
}

export function shopDeps(): ShopDeps {
  return { store: getShopStore(), isAdmin: supabaseAdminCheck };
}
