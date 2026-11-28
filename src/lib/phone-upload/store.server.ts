/**
 * Storage behind the phone-upload routes. One interface, two implementations:
 *  - createFileStore: dev server. Sessions and photo details live in memory, photo bytes in a git-ignored folder
 *    (.data/phone-uploads). Pass dir: null to keep bytes in memory too (tests).
 *  - createD1Store: Cloudflare. Tables in cloudflare/phone-upload.sql. Bytes go to R2 when a bucket is bound,
 *    otherwise into a BLOB column (8 MB limit).
 * createRuntimeStore picks D1 when the nmb_shop binding is present.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

export const PHOTO_MAX_BYTES = 8 * 1024 * 1024;
export const PHOTO_RETENTION_MS = 24 * 60 * 60 * 1000;
export const PHOTOS_PER_CODE = 40;
export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"] as const;
export type PhotoMime = (typeof ALLOWED_MIME)[number];

const EXTENSION: Record<PhotoMime, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const NAME_LIMIT = 120;

export type StoreFailure = "no-session" | "expired";
export interface PhotoInfo { id: number; name: string; mime: string; size: number; createdAt: number }
export type AddResult = { ok: true; photo: PhotoInfo } | { ok: false; reason: StoreFailure | "limit" | "too-large" };
export type ListResult = { ok: true; photos: PhotoInfo[] } | { ok: false; reason: StoreFailure };

export interface PhoneUploadStore {
  createSession(code: string, expiresAt: number): Promise<void>;
  addPhoto(code: string, bytes: Uint8Array, name: string, mime: string): Promise<AddResult>;
  listPhotos(code: string, sinceId: number): Promise<ListResult>;
  /** The photo's bytes, or null when the id does not belong to this code. */
  getPhoto(code: string, id: number): Promise<{ bytes: Uint8Array; mime: string; name: string } | null>;
  /** Deletes photos older than 24 hours and sessions that ended more than 24 hours ago. */
  expire(): Promise<void>;
}

/** The uploaded file name is only a label: strip anything that is not plain text and cap its length. */
export function cleanName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  // eslint-disable-next-line no-control-regex
  const cleaned = base.replace(/[\u0000-\u001f\u007f<>:"|?*]/g, "").trim().slice(0, NAME_LIMIT);
  return cleaned || "photo";
}

interface Options { now?: () => number }

/* ------------------------------------------------------------------ file / memory store */

interface FileOptions extends Options { dir?: string | null }
interface MemoryPhoto extends PhotoInfo { file?: string; bytes?: Uint8Array }

export const DEFAULT_DATA_DIR = path.join(process.cwd(), ".data", "phone-uploads");

export function createFileStore(options: FileOptions = {}): PhoneUploadStore {
  const now = options.now ?? Date.now;
  const dir = options.dir === undefined ? DEFAULT_DATA_DIR : options.dir;
  const sessions = new Map<string, { expiresAt: number; photos: MemoryPhoto[] }>();
  let nextId = 1;

  const status = (code: string) => {
    const s = sessions.get(code);
    if (!s) return "no-session" as const;
    return now() >= s.expiresAt ? ("expired" as const) : ("ok" as const);
  };

  return {
    async createSession(code, expiresAt) {
      const existing = sessions.get(code);
      if (existing && now() < existing.expiresAt) return;
      sessions.set(code, { expiresAt, photos: [] });
    },
    async addPhoto(code, bytes, name, mime) {
      const st = status(code);
      if (st !== "ok") return { ok: false, reason: st };
      if (bytes.byteLength > PHOTO_MAX_BYTES) return { ok: false, reason: "too-large" };
      const session = sessions.get(code)!;
      if (session.photos.length >= PHOTOS_PER_CODE) return { ok: false, reason: "limit" };
      const id = nextId++;
      const photo: MemoryPhoto = { id, name: cleanName(name), mime, size: bytes.byteLength, createdAt: now() };
      if (dir === null) photo.bytes = bytes.slice();
      else {
        const ext = EXTENSION[mime as PhotoMime] ?? "bin";
        photo.file = path.join(dir, code, `${id}.${ext}`);
        await fs.mkdir(path.dirname(photo.file), { recursive: true });
        await fs.writeFile(photo.file, bytes);
      }
      session.photos.push(photo);
      return { ok: true, photo: toInfo(photo) };
    },
    async listPhotos(code, sinceId) {
      const st = status(code);
      if (st !== "ok") return { ok: false, reason: st };
      return { ok: true, photos: sessions.get(code)!.photos.filter((p) => p.id > sinceId).map(toInfo) };
    },
    async getPhoto(code, id) {
      const photo = sessions.get(code)?.photos.find((p) => p.id === id);
      if (!photo) return null;
      const bytes = photo.file ? new Uint8Array(await fs.readFile(photo.file).catch(() => Buffer.alloc(0))) : photo.bytes!;
      if (bytes.byteLength === 0) return null;
      return { bytes, mime: photo.mime, name: photo.name };
    },
    async expire() {
      const cutoff = now() - PHOTO_RETENTION_MS;
      for (const [code, session] of sessions) {
        const keep: MemoryPhoto[] = [];
        for (const p of session.photos) {
          if (p.createdAt <= cutoff) { if (p.file) await fs.rm(p.file, { force: true }); } else keep.push(p);
        }
        session.photos = keep;
        if (session.expiresAt <= cutoff) {
          sessions.delete(code);
          if (dir) await fs.rm(path.join(dir, code), { recursive: true, force: true });
        }
      }
      if (dir) await sweepStrayFolders(dir, sessions, cutoff);
    },
  };
}

const toInfo = ({ id, name, mime, size, createdAt }: MemoryPhoto): PhotoInfo => ({ id, name, mime, size, createdAt });

/** After a dev-server restart the in-memory sessions are gone; remove folders nobody can reach any more. */
async function sweepStrayFolders(dir: string, known: Map<string, unknown>, cutoff: number) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    if (!entry.isDirectory() || known.has(entry.name)) continue;
    const folder = path.join(dir, entry.name);
    const stat = await fs.stat(folder).catch(() => null);
    if (stat && stat.mtimeMs <= cutoff) await fs.rm(folder, { recursive: true, force: true });
  }
}

/* ------------------------------------------------------------------ Cloudflare D1 (+ optional R2) store */

/** The slice of the Cloudflare D1 binding used here (kept local so no extra types package is needed). */
export interface D1Like {
  prepare(sql: string): D1Statement;
}
export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<{ meta: { changes?: number; last_row_id?: number } }>;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results: T[] }>;
}
/** The slice of an R2 bucket binding used here. */
export interface R2Like {
  put(key: string, value: Uint8Array, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer> } | null>;
  delete(keys: string | string[]): Promise<void>;
}

interface D1Options extends Options { bucket?: R2Like | undefined }
interface PhotoRow { id: number; name: string; mime: string; size_bytes: number; created_at: number }

export function createD1Store(db: D1Like, options: D1Options = {}): PhoneUploadStore {
  const now = options.now ?? Date.now;
  const bucket = options.bucket;
  const info = (r: PhotoRow): PhotoInfo => ({ id: r.id, name: r.name, mime: r.mime, size: r.size_bytes, createdAt: r.created_at });

  const status = async (code: string): Promise<"ok" | StoreFailure> => {
    const row = await db.prepare("SELECT expires_at FROM phone_upload_sessions WHERE code = ?").bind(code).first<{ expires_at: number }>();
    if (!row) return "no-session";
    return now() >= row.expires_at ? "expired" : "ok";
  };

  return {
    async createSession(code, expiresAt) {
      await db.prepare("DELETE FROM phone_upload_sessions WHERE code = ? AND expires_at <= ?").bind(code, now() - PHOTO_RETENTION_MS).run();
      await db.prepare("INSERT OR IGNORE INTO phone_upload_sessions (code, created_at, expires_at) VALUES (?, ?, ?)").bind(code, now(), expiresAt).run();
    },
    async addPhoto(code, bytes, name, mime) {
      const st = await status(code);
      if (st !== "ok") return { ok: false, reason: st };
      if (bytes.byteLength > PHOTO_MAX_BYTES) return { ok: false, reason: "too-large" };
      const count = await db.prepare("SELECT COUNT(*) AS n FROM phone_upload_photos WHERE code = ?").bind(code).first<{ n: number }>();
      if ((count?.n ?? 0) >= PHOTOS_PER_CODE) return { ok: false, reason: "limit" };
      const label = cleanName(name);
      const createdAt = now();
      const key = bucket ? `${code}/${crypto.randomUUID()}.${EXTENSION[mime as PhotoMime] ?? "bin"}` : null;
      if (bucket && key) await bucket.put(key, bytes, { httpMetadata: { contentType: mime } });
      const res = await db
        .prepare("INSERT INTO phone_upload_photos (code, name, mime, size_bytes, r2_key, data, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .bind(code, label, mime, bytes.byteLength, key, bucket ? null : bytes, createdAt)
        .run();
      return { ok: true, photo: { id: Number(res.meta.last_row_id), name: label, mime, size: bytes.byteLength, createdAt } };
    },
    async listPhotos(code, sinceId) {
      const st = await status(code);
      if (st !== "ok") return { ok: false, reason: st };
      const { results } = await db
        .prepare("SELECT id, name, mime, size_bytes, created_at FROM phone_upload_photos WHERE code = ? AND id > ? ORDER BY id")
        .bind(code, sinceId)
        .all<PhotoRow>();
      return { ok: true, photos: results.map(info) };
    },
    async getPhoto(code, id) {
      const row = await db
        .prepare("SELECT name, mime, r2_key, data FROM phone_upload_photos WHERE code = ? AND id = ?")
        .bind(code, id)
        .first<{ name: string; mime: string; r2_key: string | null; data: ArrayBuffer | Uint8Array | null }>();
      if (!row) return null;
      if (row.r2_key) {
        const object = await bucket?.get(row.r2_key);
        if (!object) return null;
        return { bytes: new Uint8Array(await object.arrayBuffer()), mime: row.mime, name: row.name };
      }
      if (!row.data) return null;
      return { bytes: row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data), mime: row.mime, name: row.name };
    },
    async expire() {
      const cutoff = now() - PHOTO_RETENTION_MS;
      if (bucket) {
        const { results } = await db.prepare("SELECT r2_key FROM phone_upload_photos WHERE created_at <= ? AND r2_key IS NOT NULL").bind(cutoff).all<{ r2_key: string }>();
        if (results.length) await bucket.delete(results.map((r) => r.r2_key));
      }
      await db.prepare("DELETE FROM phone_upload_photos WHERE created_at <= ?").bind(cutoff).run();
      await db.prepare("DELETE FROM phone_upload_photos WHERE code IN (SELECT code FROM phone_upload_sessions WHERE expires_at <= ?)").bind(cutoff).run();
      await db.prepare("DELETE FROM phone_upload_sessions WHERE expires_at <= ?").bind(cutoff).run();
    },
  };
}

/* ------------------------------------------------------------------ choosing at runtime */

export interface RuntimeEnv { nmb_shop?: D1Like; PHONE_UPLOADS?: R2Like }

/** Binding present means D1 (and R2 when a PHONE_UPLOADS bucket is bound); otherwise the dev file store. */
export function createRuntimeStore(env: RuntimeEnv | null | undefined, fileOptions: FileOptions = {}): PhoneUploadStore {
  if (env?.nmb_shop) return createD1Store(env.nmb_shop, { bucket: env.PHONE_UPLOADS });
  return createFileStore(fileOptions);
}
