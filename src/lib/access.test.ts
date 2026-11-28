import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import path from "node:path";
import { ROUTE_ACCESS, describeAccess, explainWhy } from "./access";

const find = (p: string) => ROUTE_ACCESS.find((r) => r.path === p)!;

describe("ROUTE_ACCESS", () => {
  it("lists real routes only, each with a label", () => {
    const files = readdirSync(path.resolve(__dirname, "../routes")).filter((f) => f.endsWith(".tsx"));
    const toPath = (f: string) => {
      const n = f.replace(/\.tsx$/, "");
      if (n === "index") return "/";
      return "/" + n.replace(/\.index$/, "").replace(/\.\$/g, "/$").replace(/\./g, "/");
    };
    const real = new Set(files.map(toPath));
    for (const r of ROUTE_ACCESS) {
      expect(r.label.length).toBeGreaterThan(0);
      expect(real.has(r.path) || r.path === "/occasions").toBe(true);
    }
  });
  it("matches the existing guards", () => {
    expect(find("/admin").who).toBe("admin");
    for (const p of ["/books", "/cart", "/orders"]) expect(find(p).who).toBe("signed-in");
    for (const p of ["/", "/shop", "/auth", "/terms"]) expect(find(p).who).toBe("everyone");
  });
});

describe("describeAccess", () => {
  const state = (roles: string[], signedIn = true, bypass = false) => describeAccess(roles, bypass, signedIn);
  const get = (list: ReturnType<typeof describeAccess>, p: string) => list.find((r) => r.path === p)!;

  it("signed out: only public pages are open", () => {
    const list = state([], false);
    expect(get(list, "/shop").allowed).toBe(true);
    expect(get(list, "/books").allowed).toBe(false);
    expect(get(list, "/books").reason).toMatch(/sign in first/i);
    expect(get(list, "/admin").allowed).toBe(false);
  });
  it("signed in without a role: no admin", () => {
    const list = state([]);
    expect(get(list, "/books").allowed).toBe(true);
    expect(get(list, "/admin").allowed).toBe(false);
    expect(get(list, "/admin").reason).toMatch(/needs the admin role/i);
  });
  it("admin can open everything", () => {
    expect(state(["admin"]).every((r) => r.allowed)).toBe(true);
  });
  it("preview mode: signed-in pages and the admin page are open, and the reason says it is preview only", () => {
    const list = state([], true, true);
    expect(get(list, "/books").allowed).toBe(true);
    expect(get(list, "/admin").allowed).toBe(true);
    expect(get(list, "/admin").reason).toMatch(/preview mode only/i);
  });
  it("preview mode on another host than the host computer: the admin page is blocked with the plain reason", () => {
    const list = describeAccess([], true, true, false);
    expect(get(list, "/books").allowed).toBe(true);
    expect(get(list, "/admin").allowed).toBe(false);
    expect(get(list, "/admin").reason).toBe("Preview mode: admin only on the host computer");
  });
  it("the host computer flag changes nothing when sign-in is on", () => {
    expect(get(describeAccess(["admin"], false, true, false), "/admin").allowed).toBe(true);
  });
});

describe("explainWhy", () => {
  it("returns null when allowed", () => {
    expect(explainWhy(find("/shop"), { signedIn: false, roles: [], authBypass: false })).toBeNull();
  });
  it("explains each denial", () => {
    expect(explainWhy(find("/cart"), { signedIn: false, roles: [], authBypass: false })).toMatch(/sign in first/i);
    expect(explainWhy(find("/admin"), { signedIn: true, roles: [], authBypass: false })).toMatch(/admin role/i);
    expect(explainWhy(find("/admin"), { signedIn: true, roles: [], authBypass: true })).toBeNull();
    expect(explainWhy(find("/admin"), { signedIn: true, roles: [], authBypass: true, hostIsLocal: false })).toBe("Preview mode: admin only on the host computer");
  });
});
