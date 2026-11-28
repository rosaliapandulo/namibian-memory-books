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

/** The env the Cloudflare entry handed over (null on the dev server). Also read by the suggestions store. */
export function getShopEnv(): ShopEnv | null { return env; }

export function getShopStore(): ShopStore {
  const binding = env?.nmb_shop ?? null;
  if (!store || storeFor !== binding) { store = createRuntimeShopStore(env); storeFor = binding; }
  return store;
}

export function shopDeps(): ShopDeps {
  return { store: getShopStore(), isAdmin: supabaseAdminCheck };
}
