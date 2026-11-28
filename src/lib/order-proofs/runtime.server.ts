/**
 * Chooses and caches the proof store for this server process. The Cloudflare entry hands over its env through
 * setShopEnv (src/lib/shop/runtime.server.ts); with the nmb_shop binding the D1 store is used (files in the ORDER_PROOFS
 * R2 bucket), otherwise the dev file store under .data/proofs.
 */
import { supabaseAdminCheck } from "@/lib/shop/admin.server";
import { getShopEnv } from "@/lib/shop/runtime.server";
import type { ProofDeps } from "./api.server";
import { markProofReceived, orderLookup } from "./order-lookup.server";
import { createRuntimeStore, type ProofEnv, type ProofStore } from "./store.server";

let store: ProofStore | null = null;
let storeFor: unknown = undefined;

export function getProofStore(): ProofStore {
  const env = getShopEnv() as ProofEnv | null;
  const binding = env?.nmb_shop ?? null;
  const bucket = env?.ORDER_PROOFS ?? null;
  const key = binding && bucket ? [binding, bucket] : binding;
  if (!store || (Array.isArray(key) ? !Array.isArray(storeFor) || storeFor[0] !== key[0] || storeFor[1] !== key[1] : storeFor !== key)) {
    store = createRuntimeStore(env);
    storeFor = key;
  }
  return store;
}

export function proofDeps(): ProofDeps {
  return { store: getProofStore(), orders: orderLookup, isAdmin: supabaseAdminCheck, onProofReceived: markProofReceived };
}
