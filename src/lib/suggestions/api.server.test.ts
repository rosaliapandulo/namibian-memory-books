import { beforeEach, describe, expect, it } from "vitest";
import { handleSuggestions, type SuggestionDeps } from "./api.server";
import { createFileSuggestionStore } from "./store.server";
import { createWindowLimiter } from "./suggest-model";

let deps: SuggestionDeps;
let admin = true;
beforeEach(() => {
  admin = true;
  deps = { store: createFileSuggestionStore({ file: null }), isAdmin: async () => (admin ? { ok: true, userId: "u" } : { ok: false }), limiter: createWindowLimiter() };
});

const post = (body: unknown, headers: Record<string, string> = {}) =>
  handleSuggestions(new Request("http://x/api/suggestions", { method: "POST", headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0 Chrome/120.0 Safari/537.36", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }), deps);
const get = (qs = "") => handleSuggestions(new Request(`http://x/api/suggestions${qs}`), deps);
const patch = (body: unknown) => handleSuggestions(new Request("http://x/api/suggestions", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), deps);

describe("POST /api/suggestions", () => {
  it("stores a valid suggestion with the browser family and answers without echoing the text", async () => {
    const res = await post({ kind: "clipart", text: "<b>A springbok</b>", query: "springbok", page: "/studio", panel: "Clip art", template: "Baby", size: "A4" });
    expect(res.status).toBe(201);
    expect(await res.text()).toBe('{"ok":true}');
    const [row] = await deps.store.list();
    expect(row).toMatchObject({ kind: "clipart", text: "<b>A springbok</b>", context: { browser: "Chrome", template: "Baby", size: "A4" } });
  });
  it("rejects bad input with a plain message", async () => {
    const res = await post({ kind: "font", text: "hi" });
    expect(res.status).toBe(400);
    expect(((await res.json()) as { message: string }).message).toMatch(/at least 3/);
    expect(await deps.store.list()).toEqual([]);
  });
  it("answers 200 and stores nothing when the honeypot is filled", async () => {
    const res = await post({ kind: "font", text: "buy cheap", website: "spam.example" });
    expect(res.status).toBe(200);
    expect(await deps.store.list()).toEqual([]);
  });
  it("refuses a body over 4 KB and malformed JSON", async () => {
    expect((await post({ kind: "font", text: "ok text", query: "q".repeat(5000) })).status).toBe(413);
    expect((await post("{broken")).status).toBe(400);
  });
  it("limits one caller to 5 an hour", async () => {
    for (let i = 0; i < 5; i++) expect((await post({ text: `idea ${i}` }, { "x-forwarded-for": "9.9.9.9" })).status).toBe(201);
    expect((await post({ text: "idea 6" }, { "x-forwarded-for": "9.9.9.9" })).status).toBe(429);
    expect((await post({ text: "idea 7" }, { "x-forwarded-for": "8.8.8.8" })).status).toBe(201);
  });
});

describe("GET /api/suggestions", () => {
  it("is for the admin only", async () => {
    admin = false;
    expect((await get()).status).toBe(403);
  });
  it("lists newest first with the count of similar suggestions", async () => {
    await post({ kind: "clipart", text: "A springbok" }, { "x-forwarded-for": "1.1.1.1" });
    await post({ kind: "clipart", text: "a springbok!" }, { "x-forwarded-for": "2.2.2.2" });
    await post({ kind: "font", text: "Handwriting" }, { "x-forwarded-for": "3.3.3.3" });
    const body = (await (await get()).json()) as { suggestions: Array<{ similar: number }> };
    expect(body.suggestions).toHaveLength(3);
    expect(body.suggestions.map((s) => s.similar).sort()).toEqual([1, 2, 2]);
    const clip = (await (await get("?kind=clipart")).json()) as { suggestions: Array<{ similar: number }> };
    expect(clip.suggestions).toHaveLength(2);
    expect(clip.suggestions[0]?.similar).toBe(2);
  });
  it("refuses an unknown filter", async () => {
    expect((await get("?status=weird")).status).toBe(400);
  });
});

describe("PATCH /api/suggestions", () => {
  it("is for the admin only", async () => {
    admin = false;
    expect((await patch({ id: "x", status: "seen" })).status).toBe(403);
  });
  it("changes the status and note, and cleans the note", async () => {
    await post({ text: "A springbok" });
    const [row] = await deps.store.list();
    expect((await patch({ id: row!.id, status: "planned", note: "  soon\u0000 " })).status).toBe(200);
    expect((await deps.store.list())[0]).toMatchObject({ status: "planned", note: "soon" });
  });
  it("refuses a wrong status, an empty change and an unknown id", async () => {
    await post({ text: "A springbok" });
    const [row] = await deps.store.list();
    expect((await patch({ id: row!.id, status: "gone" })).status).toBe(400);
    expect((await patch({ id: row!.id })).status).toBe(400);
    expect((await patch({ id: "nope", status: "seen" })).status).toBe(404);
  });
});

describe("other methods", () => {
  it("are refused", async () => {
    expect((await handleSuggestions(new Request("http://x/api/suggestions", { method: "DELETE" }), deps)).status).toBe(405);
  });
});
