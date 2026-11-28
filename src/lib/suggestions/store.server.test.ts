import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { D1Like, D1Statement } from "@/lib/shop/store.server";
import { createD1SuggestionStore, createFileSuggestionStore, createRuntimeSuggestionStore, type NewSuggestion, type SuggestionStore } from "./store.server";

/** A D1 look-alike over node:sqlite so the real SQL in cloudflare/suggestions.sql is exercised. */
function fakeSuggestionsD1(): D1Like {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(path.resolve(__dirname, "../../../cloudflare/suggestions.sql"), "utf8"));
  type S = D1Statement & { sql: string; args: unknown[] };
  const stmt = (sql: string, args: unknown[] = []): S => ({
    sql, args,
    bind: (...a: unknown[]) => stmt(sql, a),
    async run() { const r = db.prepare(sql).run(...(args as never[])); return { meta: { changes: Number(r.changes) } }; },
    async first<T>() { return ((db.prepare(sql).get(...(args as never[])) as T | undefined) ?? null) as T | null; },
    async all<T>() { return { results: db.prepare(sql).all(...(args as never[])) as T[] }; },
  });
  return { prepare: (sql: string) => stmt(sql), async batch() { throw new Error("not used"); } };
}

const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });

let tick = 0;
const clock = () => new Date(Date.UTC(2026, 10, 28, 10, 0, tick++));
const makers: Record<string, () => SuggestionStore> = {
  "file store": () => { const d = mkdtempSync(path.join(tmpdir(), "sug-")); dirs.push(d); return createFileSuggestionStore({ file: path.join(d, "suggestions.json"), now: clock }); },
  "memory store": () => createFileSuggestionStore({ file: null, now: clock }),
  "D1 store": () => createD1SuggestionStore(fakeSuggestionsD1(), clock),
};

const sample = (over: Partial<NewSuggestion> = {}): NewSuggestion => ({ kind: "clipart", text: "A springbok", email: "", query: "springbok", page: "/studio", panel: "Clip art", context: { browser: "Chrome" }, ...over });

for (const [name, make] of Object.entries(makers)) {
  describe(`suggestion store contract: ${name}`, () => {
    it("adds a suggestion with status new and an empty note", async () => {
      const s = make();
      const row = await s.add(sample({ email: "ann@example.com", context: { browser: "Chrome", template: "Baby" } }));
      expect(row).toMatchObject({ kind: "clipart", text: "A springbok", query: "springbok", email: "ann@example.com", page: "/studio", panel: "Clip art", status: "new", note: "", context: { browser: "Chrome", template: "Baby" } });
      expect(row.id).toBeTruthy();
      expect(row.createdAt).toMatch(/^2026-11-28T/);
    });
    it("lists newest first", async () => {
      const s = make();
      await s.add(sample({ text: "first" }));
      await s.add(sample({ text: "second" }));
      await s.add(sample({ text: "third" }));
      expect((await s.list()).map((r) => r.text)).toEqual(["third", "second", "first"]);
    });
    it("filters by status and kind", async () => {
      const s = make();
      const a = await s.add(sample({ text: "a", kind: "font" }));
      await s.add(sample({ text: "b", kind: "layout" }));
      await s.update(a.id, { status: "seen" });
      expect((await s.list({ status: "seen" })).map((r) => r.text)).toEqual(["a"]);
      expect((await s.list({ status: "new" })).map((r) => r.text)).toEqual(["b"]);
      expect((await s.list({ kind: "layout" })).map((r) => r.text)).toEqual(["b"]);
      expect(await s.list({ status: "new", kind: "font" })).toEqual([]);
    });
    it("updates the status and the note, and says when the id is unknown", async () => {
      const s = make();
      const a = await s.add(sample());
      expect(await s.update(a.id, { status: "planned", note: "next month" })).toMatchObject({ status: "planned", note: "next month" });
      expect(await s.update(a.id, { note: "" })).toMatchObject({ status: "planned", note: "" });
      expect(await s.update("missing", { status: "done" })).toBeNull();
    });
    it("stores hostile text as plain data", async () => {
      const s = make();
      const evil = "x'); DROP TABLE suggestions;-- <script>alert(1)</script>";
      await s.add(sample({ text: evil }));
      expect((await s.list())[0]?.text).toBe(evil);
    });
  });
}

describe("file store on disk", () => {
  it("keeps suggestions between two store objects", async () => {
    const d = mkdtempSync(path.join(tmpdir(), "sug-"));
    dirs.push(d);
    const file = path.join(d, "nested", "suggestions.json");
    await createFileSuggestionStore({ file }).add(sample());
    expect(await createFileSuggestionStore({ file }).list()).toHaveLength(1);
  });
  it("starts empty when the file is missing", async () => {
    const d = mkdtempSync(path.join(tmpdir(), "sug-"));
    dirs.push(d);
    expect(await createFileSuggestionStore({ file: path.join(d, "none.json") }).list()).toEqual([]);
  });
});

describe("createRuntimeSuggestionStore", () => {
  it("uses D1 when the binding exists, the file store otherwise", async () => {
    const d1 = createRuntimeSuggestionStore({ nmb_shop: fakeSuggestionsD1() });
    await d1.add(sample());
    expect(await d1.list()).toHaveLength(1);
    const mem = createRuntimeSuggestionStore(null, { file: null });
    expect(await mem.list()).toEqual([]);
  });
});
