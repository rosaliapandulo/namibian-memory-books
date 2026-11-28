/**
 * Stored suggestions. One interface, two implementations (same pattern as src/lib/shop/store.server.ts):
 *  - createFileSuggestionStore: dev server. One JSON file, .data/suggestions.json (git-ignored). file: null keeps it in memory, for tests.
 *  - createD1SuggestionStore: Cloudflare. Table in cloudflare/suggestions.sql, on the same D1 binding as the shop (nmb_shop).
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import type { D1Like, ShopEnv } from "@/lib/shop/store.server";
import type { SuggestInput, SuggestKind, SuggestStatus } from "./suggest-model";

export interface Suggestion {
  id: string;
  createdAt: string;
  kind: SuggestKind;
  text: string;
  query: string;
  email: string;
  page: string;
  panel: string;
  /** template, size, browser (family only) */
  context: Record<string, string>;
  status: SuggestStatus;
  note: string;
}

export interface NewSuggestion extends Omit<SuggestInput, "template" | "size"> { context: Record<string, string> }
export interface SuggestionFilter { status?: SuggestStatus | undefined; kind?: SuggestKind | undefined }

export interface SuggestionStore {
  add(input: NewSuggestion): Promise<Suggestion>;
  /** Newest first. */
  list(filter?: SuggestionFilter): Promise<Suggestion[]>;
  update(id: string, change: { status?: SuggestStatus; note?: string }): Promise<Suggestion | null>;
}

const newId = () => globalThis.crypto.randomUUID();
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const byNewest = (a: Suggestion, b: Suggestion) => (a.createdAt === b.createdAt ? 0 : a.createdAt < b.createdAt ? 1 : -1);

/* ------------------------------------------------------------------ file / memory store */

export const DEFAULT_SUGGESTIONS_FILE = path.join(process.cwd(), ".data", "suggestions.json");

export function createFileSuggestionStore(options: { file?: string | null; now?: () => Date } = {}): SuggestionStore {
  const file = options.file === undefined ? DEFAULT_SUGGESTIONS_FILE : options.file;
  const now = options.now ?? (() => new Date());
  let rows: Suggestion[] = [];
  let writing: Promise<void> = Promise.resolve();

  // Read the file on every call (it is small), so removing rows by hand takes effect at once.
  const load = async () => {
    if (!file) return;
    try { const v: unknown = JSON.parse(await fs.readFile(file, "utf8")); rows = Array.isArray(v) ? (v as Suggestion[]) : []; } catch { rows = []; }
  };
  const persist = async () => {
    if (!file) return;
    const snapshot = JSON.stringify(rows, null, 1);
    writing = writing.then(async () => {
      await fs.mkdir(path.dirname(file), { recursive: true });
      const tmp = `${file}.tmp`;
      await fs.writeFile(tmp, snapshot);
      await fs.rename(tmp, file);
    });
    await writing;
  };

  return {
    async add(input) {
      await load();
      const row: Suggestion = { id: newId(), createdAt: now().toISOString(), kind: input.kind, text: input.text, query: input.query, email: input.email, page: input.page, panel: input.panel, context: { ...input.context }, status: "new", note: "" };
      rows.push(row);
      await persist();
      return copy(row);
    },
    async list(filter = {}) {
      await load();
      return copy(rows.filter((r) => (!filter.status || r.status === filter.status) && (!filter.kind || r.kind === filter.kind)).sort(byNewest));
    },
    async update(id, change) {
      await load();
      const row = rows.find((r) => r.id === id);
      if (!row) return null;
      if (change.status) row.status = change.status;
      if (change.note !== undefined) row.note = change.note;
      await persist();
      return copy(row);
    },
  };
}

/* ------------------------------------------------------------------ Cloudflare D1 store */

interface Row { id: string; created_at: string; kind: SuggestKind; text: string; query: string | null; email: string | null; page: string | null; panel: string | null; context: string; status: SuggestStatus; note: string | null }

function toSuggestion(r: Row): Suggestion {
  let context: Record<string, string> = {};
  try { const v: unknown = JSON.parse(r.context); if (v && typeof v === "object" && !Array.isArray(v)) context = v as Record<string, string>; } catch { /* keep empty */ }
  return { id: r.id, createdAt: r.created_at, kind: r.kind, text: r.text, query: r.query ?? "", email: r.email ?? "", page: r.page ?? "", panel: r.panel ?? "", context, status: r.status, note: r.note ?? "" };
}

export function createD1SuggestionStore(db: D1Like, now: () => Date = () => new Date()): SuggestionStore {
  const q = (sql: string, ...args: unknown[]) => db.prepare(sql).bind(...args);
  const get = async (id: string) => { const r = await q("SELECT * FROM suggestions WHERE id = ?", id).first<Row>(); return r ? toSuggestion(r) : null; };
  return {
    async add(input) {
      const id = newId();
      await q(
        "INSERT INTO suggestions (id, created_at, kind, text, query, email, page, panel, context) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        id, now().toISOString(), input.kind, input.text, input.query || null, input.email || null, input.page || null, input.panel || null, JSON.stringify(input.context),
      ).run();
      return (await get(id))!;
    },
    async list(filter = {}) {
      const where: string[] = [];
      const args: unknown[] = [];
      if (filter.status) { where.push("status = ?"); args.push(filter.status); }
      if (filter.kind) { where.push("kind = ?"); args.push(filter.kind); }
      const sql = `SELECT * FROM suggestions${where.length ? ` WHERE ${where.join(" AND ")}` : ""} ORDER BY created_at DESC, id`;
      return (await q(sql, ...args).all<Row>()).results.map(toSuggestion);
    },
    async update(id, change) {
      if (change.status) await q("UPDATE suggestions SET status = ? WHERE id = ?", change.status, id).run();
      if (change.note !== undefined) await q("UPDATE suggestions SET note = ? WHERE id = ?", change.note || null, id).run();
      return get(id);
    },
  };
}

export function createRuntimeSuggestionStore(env: ShopEnv | null | undefined, options: { file?: string | null } = {}): SuggestionStore {
  if (env?.nmb_shop) return createD1SuggestionStore(env.nmb_shop);
  return createFileSuggestionStore(options);
}
