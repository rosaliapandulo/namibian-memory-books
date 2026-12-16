/**
 * Chooses and caches the store for this server process. The Cloudflare entry (src/server.ts) hands over its
 * env on every request; when it holds the nmb_shop binding the D1 store is used, otherwise the dev file store.
 */
import { createRuntimeStore, type PhoneUploadStore, type RuntimeEnv } from "./store.server";
import { getShopEnv } from "@/lib/shop/runtime.server";

let env: RuntimeEnv | null = null;
let store: PhoneUploadStore | null = null;
let storeFor: unknown = undefined;
let lastSweep = 0;
const SWEEP_EVERY_MS = 60_000;

export function setRuntimeEnv(next: unknown): void {
  env = next && typeof next === "object" ? (next as RuntimeEnv) : null;
}

export function getPhoneUploadStore(): PhoneUploadStore {
  const current = env ?? (getShopEnv() as RuntimeEnv | null); // Nitro keeps the env on globalThis when the entry gets none
  const binding = current?.nmb_shop ?? null;
  if (!store || storeFor !== binding) { store = createRuntimeStore(current); storeFor = binding; }
  if (Date.now() - lastSweep > SWEEP_EVERY_MS) {
    lastSweep = Date.now();
    void store.expire().catch((error) => console.error("phone-upload cleanup failed", error));
  }
  return store;
}
