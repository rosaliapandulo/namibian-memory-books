import { afterEach, describe, expect, it } from "vitest";
import { getShopEnv, getShopStore, setShopEnv } from "./runtime.server";
import { getPhoneUploadStore, setRuntimeEnv } from "@/lib/phone-upload/runtime.server";

/** A D1 stand-in that remembers every statement it was asked to run. */
function fakeD1() {
  const seen: string[] = [];
  const db = {
    seen,
    prepare(sql: string) {
      seen.push(sql);
      const stmt = { bind: () => stmt, first: async () => null, all: async () => ({ results: [] }), run: async () => ({}) };
      return stmt;
    },
  };
  return db;
}

type Slot = { __env__?: unknown };
const slot = globalThis as unknown as Slot;

afterEach(() => { delete slot.__env__; setShopEnv(null); setRuntimeEnv(null); });

describe("which database the Worker uses", () => {
  it("uses the D1 binding when the entry file is handed the env", async () => {
    const db = fakeD1();
    setShopEnv({ nmb_shop: db });
    await getShopStore().getSetting("home-sections");
    expect(db.seen.join(" ")).toMatch(/settings/);
  });

  // Nitro's Cloudflare handler keeps the env on globalThis.__env__ and calls the app without it,
  // so src/server.ts receives `undefined`. The shop must still find the binding there.
  it("falls back to the env Nitro keeps on globalThis when the entry file got none", async () => {
    const db = fakeD1();
    slot.__env__ = { nmb_shop: db };
    setShopEnv(undefined);
    expect(getShopEnv()?.nmb_shop).toBe(db);
    await getShopStore().setSetting("home-sections", "{}", "admin-1");
    expect(db.seen.join(" ")).toMatch(/INSERT INTO settings/);
  });

  it("does the same for the phone upload relay", async () => {
    const db = fakeD1();
    slot.__env__ = { nmb_shop: db };
    setRuntimeEnv(undefined);
    getPhoneUploadStore(); // its first call also starts the clean-up of old sessions, which asks the database
    await new Promise((r) => setTimeout(r, 0));
    expect(db.seen.length).toBeGreaterThan(0);
  });

  it("uses the dev file store when there is no env anywhere", () => {
    expect(getShopEnv()).toBeNull();
  });
});
