#!/usr/bin/env node
/**
 * Test data for the preview site (prices, a coupon, a gift card), set up and removed through the shop API.
 * No dependencies. Refuses to talk to any host except localhost.
 *
 *   node tools/ui-audit/preview-data.mjs seed-prices
 *   node tools/ui-audit/preview-data.mjs seed-coupon [CODE] [percent|fixed] [value]   default AUDIT10 percent 10
 *   node tools/ui-audit/preview-data.mjs seed-gift-card [amountCents] [CODE]          default 5000, AUDITGIFT
 *   node tools/ui-audit/preview-data.mjs show
 *   node tools/ui-audit/preview-data.mjs clean-all [--everything]
 *
 * Options: --base http://localhost:8080   (host must be localhost, 127.0.0.1 or [::1])
 *
 * Codes made here start with AUDIT. clean-all removes only those unless --everything is given.
 * Prices are shared: clean-all always puts back an empty price document (no prices shown anywhere).
 * A gift card cannot be deleted through the API, so clean-all switches it off (active=false);
 * the row stays in .data/shop/shop.json (dev file store) with a zero-effect inactive flag.
 * The browser keeps its own copy of prices in IndexedDB "nmb-settings": clear it too (the script prints the line).
 */

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return null;
  const v = args[i + 1];
  args.splice(i, v && !v.startsWith("--") ? 2 : 1);
  return v && !v.startsWith("--") ? v : true;
};
const base = String(flag("--base") || "http://localhost:8080").replace(/\/+$/, "");
const everything = flag("--everything") === true;

function guardHost(url) {
  let u;
  try { u = new URL(url); } catch { throw new Error(`Bad --base: ${url}`); }
  const ok = ["localhost", "127.0.0.1", "[::1]", "::1"].includes(u.hostname);
  if (!ok) throw new Error(`Refusing to run against ${u.hostname}. Only localhost is allowed.`);
  if (u.protocol !== "http:") throw new Error("Only http://localhost is allowed (the preview dev server).");
}

async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: body ? { "content-type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text.slice(0, 200); }
  if (res.status === 403) throw new Error("403 forbidden: preview mode is off. Set VITE_DISABLE_AUTH=true in .env.local and restart only the 8080 server.");
  return { status: res.status, data };
}

const EMPTY = { sizes: {}, covers: {}, delivery: {}, bulkTiers: [], giftCardAmountsCents: [] };
const SEED = {
  sizes: {
    "square-20": { baseCents: 24900, extraPer10PagesCents: 2500 },
    "landscape-a4": { baseCents: 34900, extraPer10PagesCents: 3500 },
    "portrait-a4": { baseCents: 34900, extraPer10PagesCents: 3500 },
    "square-30": { baseCents: 49900, extraPer10PagesCents: 4500 },
  },
  covers: { softcover: { surchargeCents: 0 }, hardcover: { surchargeCents: 6000 }, linen: { surchargeCents: 9000 } },
  delivery: { courier: 9500, collect: 0 },
  bulkTiers: [{ minQuantity: 3, percent: 10 }],
  giftCardAmountsCents: [10000, 25000, 50000],
};

const reset = "indexedDB.deleteDatabase('nmb-settings')  // run in the browser tab, then reload";

async function main() {
  guardHost(base);
  const [cmd, ...rest] = args;
  if (cmd === "seed-prices") {
    const r = await call("PUT", "/api/shop/prices", { settings: SEED });
    console.log("seed-prices", r.status, r.status === 200 ? "ok: prices now shown on the site" : JSON.stringify(r.data));
    console.log("Undo with: node tools/ui-audit/preview-data.mjs clean-all");
  } else if (cmd === "seed-coupon") {
    const [code = "AUDIT10", kind = "percent", value = "10"] = rest;
    const r = await call("PUT", "/api/shop/coupons", { code, kind, value: Number(value), active: true, maxUses: 5 });
    console.log("seed-coupon", code, kind, value, r.status, r.status === 200 ? "ok" : JSON.stringify(r.data));
  } else if (cmd === "seed-gift-card") {
    const [amount = "5000", code = "AUDITGIFT"] = rest;
    const r = await call("POST", "/api/shop/gift-cards", { amountCents: Number(amount), code });
    console.log("seed-gift-card", code, amount, r.status, JSON.stringify(r.data));
  } else if (cmd === "show") {
    const [p, c, g] = await Promise.all([call("GET", "/api/shop/prices"), call("GET", "/api/shop/coupons"), call("GET", "/api/shop/gift-cards")]);
    const sizes = Object.keys(p.data?.settings?.sizes ?? {});
    console.log("prices set for sizes:", sizes.length ? sizes.join(", ") : "none");
    console.log("coupons:", (c.data?.coupons ?? []).map((x) => x.code).join(", ") || "none");
    console.log("gift cards:", (g.data?.giftCards ?? []).map((x) => `${x.code}(${x.active ? "on" : "off"},${x.balanceCents})`).join(", ") || "none");
  } else if (cmd === "clean-all") {
    const keep = (code) => everything || /^AUDIT/i.test(code);
    const put = await call("PUT", "/api/shop/prices", { settings: EMPTY, allowEmpty: true });
    console.log("prices reset to empty:", put.status);
    const c = await call("GET", "/api/shop/coupons");
    for (const x of c.data?.coupons ?? []) {
      if (!keep(x.code)) continue;
      const d = await call("DELETE", `/api/shop/coupons?code=${encodeURIComponent(x.code)}`);
      console.log("coupon removed", x.code, d.status);
    }
    const g = await call("GET", "/api/shop/gift-cards");
    for (const x of g.data?.giftCards ?? []) {
      if (!keep(x.code) || !x.active) continue;
      const d = await call("PATCH", "/api/shop/gift-cards", { code: x.code, active: false });
      console.log("gift card switched off", x.code, d.status);
    }
    const p = await call("GET", "/api/shop/prices");
    const left = Object.keys(p.data?.settings?.sizes ?? {}).length;
    console.log(left === 0 ? "check: the server shows no prices" : `WARNING: ${left} size prices still set`);
    console.log("NOW clear the browser copy:", reset);
    console.log("Order matters. In preview mode the browser pushes its own copy of prices back to the server, so a stale browser copy re-seeds the server after clean-all. If the pages still show prices: delete the IndexedDB, reload, run clean-all again, reload, check.");
  } else {
    console.log("Commands: seed-prices | seed-coupon [CODE] [percent|fixed] [value] | seed-gift-card [cents] [CODE] | show | clean-all [--everything]");
    process.exitCode = cmd ? 1 : 0;
  }
}

main().catch((e) => { console.error(e.message); process.exitCode = 1; });
