/**
 * Storage behind the payment proof routes. One interface, two implementations (same pattern as
 * src/lib/phone-upload/store.server.ts):
 *  - createFileStore: dev server. Details in a small index file and the files in a git-ignored folder (.data/proofs).
 *    Pass dir: null to keep everything in memory (tests).
 *  - createD1Store: Cloudflare. Table order_proofs in cloudflare/order-proofs.sql, files in an R2 bucket bound as ORDER_PROOFS.
 * createRuntimeStore picks D1 when the nmb_shop binding is present.
 * Files are always stored under a key the server makes; the customer's file name is only a label.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import type { D1Like, R2Like } from "@/lib/phone-upload/store.server";
import { PROOF_MAX_BYTES, PROOF_STATUSES, type ProofInfo, type ProofStatus } from "./types";

export type { D1Like, R2Like };

export { PROOF_MAX_BYTES, PROOF_STATUSES, type ProofInfo, type ProofStatus };
export const PROOFS_PER_ORDER = 20;
export const PROOF_MIMES = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export type ProofMime = (typeof PROOF_MIMES)[number];
export const NOTE_LIMIT = 300;

const EXTENSION: Record<ProofMime, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
const NAME_LIMIT = 120;

export type AddProofResult = { ok: true; proof: ProofInfo } | { ok: false; reason: "too-large" | "limit" | "unavailable" };

export interface ProofStore {
  add(orderRef: string, bytes: Uint8Array, name: string, mime: ProofMime): Promise<AddProofResult>;
  /** Oldest first. */
  list(orderRef: string): Promise<ProofInfo[]>;
  get(id: number): Promise<ProofInfo | null>;
  readFile(id: number): Promise<Uint8Array | null>;
  setStatus(id: number, status: ProofStatus, note: string): Promise<ProofInfo | null>;
  /** Removes every proof (and file) of one order. Returns how many were removed. */
  deleteForOrder(orderRef: string): Promise<number>;
}

/** The uploaded file name is only a label: strip anything that is not plain text and cap its length. */
export function cleanProofName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  // eslint-disable-next-line no-control-regex
  const cleaned = base.replace(/[\u0000-\u001f\u007f<>:"|?*]/g, "").trim().slice(0, NAME_LIMIT);
  return cleaned || "proof";
}

export function cleanNote(note: string): string {
  // eslint-disable-next-line no-control-regex
  return note.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, NOTE_LIMIT);
}

/** A key the server makes: order number, random part, extension. Nothing from the customer's file name. */
export function makeStorageKey(orderRef: string, mime: ProofMime): string {
  return `${orderRef}/${crypto.randomUUID()}.${EXTENSION[mime]}`;
}

interface Options { now?: () => number }

/* ------------------------------------------------------------------ file / memory store */

interface FileOptions extends Options { dir?: string | null }
interface Row extends ProofInfo { key: string }

export const DEFAULT_PROOF_DIR = path.join(process.cwd(), ".data", "proofs");
const toInfo = ({ key: _key, ...info }: Row): ProofInfo => info;

export function createFileStore(options: FileOptions = {}): ProofStore {
  const now = options.now ?? Date.now;
  const dir = options.dir === undefined ? DEFAULT_PROOF_DIR : options.dir;
  const memory = new Map<string, Uint8Array>();
  let rows: Row[] | null = null;
  let nextId = 1;
  const indexFile = dir ? path.join(dir, "index.json") : null;

  const load = async (): Promise<Row[]> => {
    if (rows) return rows;
    rows = [];
    if (indexFile) {
      try {
        const parsed = JSON.parse(await fs.readFile(indexFile, "utf8")) as Row[];
        if (Array.isArray(parsed)) rows = parsed;
      } catch { /* no index yet */ }
    }
    nextId = rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
    return rows;
  };
  const save = async () => {
    if (!indexFile || !rows) return;
    await fs.mkdir(path.dirname(indexFile), { recursive: true });
    await fs.writeFile(indexFile, JSON.stringify(rows));
  };
  const pathFor = (key: string) => path.join(dir as string, ...key.split("/"));

  return {
    async add(orderRef, bytes, name, mime) {
      const all = await load();
      if (bytes.byteLength > PROOF_MAX_BYTES) return { ok: false, reason: "too-large" };
      if (all.filter((r) => r.orderRef === orderRef).length >= PROOFS_PER_ORDER) return { ok: false, reason: "limit" };
      const key = makeStorageKey(orderRef, mime);
      if (dir) { await fs.mkdir(path.dirname(pathFor(key)), { recursive: true }); await fs.writeFile(pathFor(key), bytes); }
      else memory.set(key, bytes.slice());
      const row: Row = { id: nextId++, orderRef, fileName: cleanProofName(name), mime, size: bytes.byteLength, status: "received", note: "", createdAt: now(), key };
      all.push(row);
      await save();
      return { ok: true, proof: toInfo(row) };
    },
    async list(orderRef) { return (await load()).filter((r) => r.orderRef === orderRef).map(toInfo); },
    async get(id) { const r = (await load()).find((x) => x.id === id); return r ? toInfo(r) : null; },
    async readFile(id) {
      const r = (await load()).find((x) => x.id === id);
      if (!r) return null;
      if (!dir) return memory.get(r.key) ?? null;
      const buf = await fs.readFile(pathFor(r.key)).catch(() => null);
      return buf && buf.byteLength > 0 ? new Uint8Array(buf) : null;
    },
    async setStatus(id, status, note) {
      const r = (await load()).find((x) => x.id === id);
      if (!r) return null;
      r.status = status; r.note = cleanNote(note);
      await save();
      return toInfo(r);
    },
    async deleteForOrder(orderRef) {
      const all = await load();
      const gone = all.filter((r) => r.orderRef === orderRef);
      for (const r of gone) { if (dir) await fs.rm(pathFor(r.key), { force: true }); else memory.delete(r.key); }
      rows = all.filter((r) => r.orderRef !== orderRef);
      if (dir) await fs.rm(path.join(dir, orderRef), { recursive: true, force: true });
      await save();
      return gone.length;
    },
  };
}

/* ------------------------------------------------------------------ Cloudflare D1 + R2 store */

interface D1Options extends Options { bucket?: R2Like | undefined }
interface ProofRow { id: number; order_ref: string; created_at: number; file_name: string; mime: string; size: number; storage_key: string; status: string; note: string }
const COLUMNS = "id, order_ref, created_at, file_name, mime, size, storage_key, status, note";

export function createD1Store(db: D1Like, options: D1Options = {}): ProofStore {
  const now = options.now ?? Date.now;
  const bucket = options.bucket;
  const info = (r: ProofRow): ProofInfo => ({ id: r.id, orderRef: r.order_ref, fileName: r.file_name, mime: r.mime, size: r.size, status: r.status as ProofStatus, note: r.note ?? "", createdAt: r.created_at });
  const one = async (id: number) => db.prepare(`SELECT ${COLUMNS} FROM order_proofs WHERE id = ?`).bind(id).first<ProofRow>();

  return {
    async add(orderRef, bytes, name, mime) {
      if (!bucket) return { ok: false, reason: "unavailable" };
      if (bytes.byteLength > PROOF_MAX_BYTES) return { ok: false, reason: "too-large" };
      const count = await db.prepare("SELECT COUNT(*) AS n FROM order_proofs WHERE order_ref = ?").bind(orderRef).first<{ n: number }>();
      if ((count?.n ?? 0) >= PROOFS_PER_ORDER) return { ok: false, reason: "limit" };
      const key = makeStorageKey(orderRef, mime);
      await bucket.put(key, bytes, { httpMetadata: { contentType: mime } });
      const label = cleanProofName(name);
      const createdAt = now();
      try {
        const res = await db.prepare("INSERT INTO order_proofs (order_ref, created_at, file_name, mime, size, storage_key) VALUES (?, ?, ?, ?, ?, ?)").bind(orderRef, createdAt, label, mime, bytes.byteLength, key).run();
        return { ok: true, proof: { id: Number(res.meta.last_row_id), orderRef, fileName: label, mime, size: bytes.byteLength, status: "received", note: "", createdAt } };
      } catch (error) {
        await bucket.delete(key).catch(() => {}); // do not leave a file nobody can reach
        throw error;
      }
    },
    async list(orderRef) {
      const { results } = await db.prepare(`SELECT ${COLUMNS} FROM order_proofs WHERE order_ref = ? ORDER BY id`).bind(orderRef).all<ProofRow>();
      return results.map(info);
    },
    async get(id) { const r = await one(id); return r ? info(r) : null; },
    async readFile(id) {
      const r = await one(id);
      if (!r || !bucket) return null;
      const object = await bucket.get(r.storage_key);
      return object ? new Uint8Array(await object.arrayBuffer()) : null;
    },
    async setStatus(id, status, note) {
      const res = await db.prepare("UPDATE order_proofs SET status = ?, note = ? WHERE id = ?").bind(status, cleanNote(note), id).run();
      if (!res.meta.changes) return null;
      const r = await one(id);
      return r ? info(r) : null;
    },
    async deleteForOrder(orderRef) {
      const { results } = await db.prepare("SELECT storage_key FROM order_proofs WHERE order_ref = ?").bind(orderRef).all<{ storage_key: string }>();
      if (bucket && results.length) await bucket.delete(results.map((r) => r.storage_key));
      const res = await db.prepare("DELETE FROM order_proofs WHERE order_ref = ?").bind(orderRef).run();
      return Number(res.meta.changes ?? results.length);
    },
  };
}

/* ------------------------------------------------------------------ choosing at runtime */

export interface ProofEnv { nmb_shop?: D1Like; ORDER_PROOFS?: R2Like }

/** The nmb_shop binding present means D1 (and R2 when ORDER_PROOFS is bound); otherwise the dev file store. */
export function createRuntimeStore(env: ProofEnv | null | undefined, fileOptions: FileOptions = {}): ProofStore {
  if (env?.nmb_shop) return createD1Store(env.nmb_shop, { bucket: env.ORDER_PROOFS });
  return createFileStore(fileOptions);
}
