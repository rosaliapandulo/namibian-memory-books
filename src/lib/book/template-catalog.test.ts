import { beforeEach, describe, expect, it, vi } from "vitest";

const rows = vi.hoisted(() => new Map<string, string>());
vi.mock("@/lib/shop/runtime.server", () => ({
  getShopEnv: () => ({
    nmb_shop: {
      prepare: (sql: string) => ({
        all: async () => ({ results: [...rows].map(([id, value]) => ({ id, value })) }),
        bind: (id: string, value: string) => ({
          run: async () => {
            expect(sql).toContain("INSERT INTO template_catalog");
            rows.set(id, value);
          },
        }),
      }),
    },
  }),
}));
vi.mock("@/lib/shop/admin.server", () => ({
  supabaseAdminCheck: async (request: Request) => ({ ok: request.headers.get("authorization") === "Bearer test-admin" }),
}));

import { getBookTheme } from "./themes";
import { DESIGN_TEMPLATES } from "./design-templates";
import { catalogTemplates, defaultsFor, type CatalogChange } from "./template-catalog";
import { handleTemplateCatalog, readCatalog } from "./template-catalog.server";

const url = "http://localhost:8090/api/templates";
const id = "custom-0ab69ce1-330e-4dec-b9fe-5d630d326e02";
const fields = { ...defaultsFor(DESIGN_TEMPLATES[0]!), themeIds: ["family"], name: "ZZ test template" };
const put = (change: CatalogChange, admin = true, origin = "http://localhost:8090") => handleTemplateCatalog(
  new Request(url, {
    method: "PUT",
    headers: { "content-type": "application/json", origin, ...(admin ? { authorization: "Bearer test-admin" } : {}) },
    body: JSON.stringify(change),
  }),
);
beforeEach(() => rows.clear());

describe("admin template catalog", () => {
  it("rejects non-admin and cross-origin changes without writing", async () => {
    expect((await put({ action: "save", id, fields }, false)).status).toBe(403);
    expect((await put({ action: "save", id, fields }, true, "https://example.com")).status).toBe(403);
    expect(rows.size).toBe(0);
  });

  it("publishes, updates and removes a new template in its selected theme", async () => {
    expect((await put({ action: "save", id, fields })).status).toBe(200);
    expect(catalogTemplates(await readCatalog(), getBookTheme("family")).find((t) => t.id === id)?.name).toBe(fields.name);
    expect((await put({ action: "save", id, fields: { ...fields, coverTitle: "New cover" } })).status).toBe(200);
    expect(catalogTemplates(await readCatalog()).find((t) => t.id === id)?.coverTitle).toBe("New cover");
    expect((await put({ action: "remove", id })).status).toBe(200);
    expect(catalogTemplates(await readCatalog()).some((t) => t.id === id)).toBe(false);
  });

  it("removes a built-in from the gallery without modifying the source template", async () => {
    const original = DESIGN_TEMPLATES[0]!;
    expect((await put({ action: "remove", id: original.id })).status).toBe(200);
    expect(catalogTemplates(await readCatalog()).some((t) => t.id === original.id)).toBe(false);
    expect(DESIGN_TEMPLATES[0]).toBe(original);
    expect((await put({ action: "save", id: original.id, fields: defaultsFor(original) })).status).toBe(200);
    expect(catalogTemplates(await readCatalog()).some((t) => t.id === original.id)).toBe(true);
  });
});
