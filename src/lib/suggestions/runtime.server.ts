/** Chooses and caches the suggestions store: D1 when the Cloudflare env holds nmb_shop, otherwise the dev file. */
import { getShopEnv } from "@/lib/shop/runtime.server";
import { supabaseAdminCheck } from "@/lib/shop/admin.server";
import { createRuntimeSuggestionStore, type SuggestionStore } from "./store.server";
import type { SuggestionDeps } from "./api.server";

let store: SuggestionStore | null = null;
let storeFor: unknown = undefined;

export function getSuggestionStore(): SuggestionStore {
  const env = getShopEnv();
  const binding = env?.nmb_shop ?? null;
  if (!store || storeFor !== binding) { store = createRuntimeSuggestionStore(env); storeFor = binding; }
  return store;
}

export function suggestionDeps(): SuggestionDeps {
  return { store: getSuggestionStore(), isAdmin: supabaseAdminCheck };
}
