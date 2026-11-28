/**
 * Request handling for the phone-upload routes, kept free of any router so it can be tested with plain Requests.
 * The route files under src/routes/api/ only pick the store and pass the request in.
 *
 *   POST /api/phone-upload/sessions            {code}            -> 201 {code, expiresAt}
 *   POST /api/phone-upload/:code/photos        raw image body or multipart "file" -> 201 {photo}
 *   GET  /api/phone-upload/:code/photos?since= -> {photos: [{id, name, mime, size, createdAt}]}
 *   GET  /api/phone-upload/:code/photos/:id    -> the image bytes
 */
import { SESSION_TTL_MS } from "./session";
import { PHOTO_MAX_BYTES, cleanName, type PhoneUploadStore, type PhotoMime } from "./store.server";

export interface ApiDeps { store: PhoneUploadStore; now?: () => number }

/** Same alphabet as src/lib/random-code.ts: no 0, O, 1 or I. */
export const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/;
const MULTIPART_OVERHEAD = 64 * 1024;

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
const failure = (error: string, status: number) => json({ error }, status);

const FAILURE_STATUS = { "no-session": 404, expired: 410, limit: 429, "too-large": 413 } as const;

/** What the bytes really are. The type the sender claims is ignored. */
export function sniffImage(b: Uint8Array): PhotoMime | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return "image/png";
  if (b.length >= 12 && [0x52, 0x49, 0x46, 0x46].every((v, i) => b[i] === v) && [0x57, 0x45, 0x42, 0x50].every((v, i) => b[8 + i] === v)) return "image/webp";
  return null;
}

class TooLarge extends Error {}

/** Reads a body but gives up as soon as it passes the limit, so a huge upload is never held in memory. */
async function readCapped(request: Request, limit: number): Promise<Uint8Array> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > limit) throw new TooLarge();
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) { await reader.cancel().catch(() => {}); throw new TooLarge(); }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.byteLength; }
  return out;
}

export async function handleCreateSession(request: Request, deps: ApiDeps): Promise<Response> {
  const body = (await request.json().catch(() => null)) as { code?: unknown } | null;
  const code = body?.code;
  if (typeof code !== "string" || !CODE_PATTERN.test(code)) return failure("bad-code", 400);
  const expiresAt = (deps.now ?? Date.now)() + SESSION_TTL_MS;
  await deps.store.createSession(code, expiresAt);
  return json({ code, expiresAt }, 201);
}

export async function handleUploadPhoto(request: Request, code: string, deps: ApiDeps): Promise<Response> {
  if (!CODE_PATTERN.test(code)) return failure("no-session", 404);
  const contentType = request.headers.get("content-type") ?? "";
  const multipart = contentType.toLowerCase().startsWith("multipart/form-data");

  let raw: Uint8Array;
  try { raw = await readCapped(request, PHOTO_MAX_BYTES + (multipart ? MULTIPART_OVERHEAD : 0)); }
  catch (error) { if (error instanceof TooLarge) return failure("too-large", 413); throw error; }

  let bytes = raw;
  let name = "";
  if (multipart) {
    const form = await new Response(raw as BodyInit, { headers: { "content-type": contentType } }).formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") return failure("no-file", 400);
    bytes = new Uint8Array(await file.arrayBuffer());
    name = file.name;
  } else {
    const header = request.headers.get("x-file-name") ?? "";
    try { name = decodeURIComponent(header); } catch { name = header; }
  }
  if (bytes.byteLength === 0) return failure("empty", 400);
  if (bytes.byteLength > PHOTO_MAX_BYTES) return failure("too-large", 413);
  const mime = sniffImage(bytes);
  if (!mime) return failure("unsupported-type", 415);

  const result = await deps.store.addPhoto(code, bytes, cleanName(name), mime);
  if (!result.ok) return failure(result.reason, FAILURE_STATUS[result.reason]);
  return json({ photo: result.photo }, 201);
}

export async function handleListPhotos(request: Request, code: string, deps: ApiDeps): Promise<Response> {
  if (!CODE_PATTERN.test(code)) return failure("no-session", 404);
  const since = Number(new URL(request.url).searchParams.get("since"));
  const result = await deps.store.listPhotos(code, Number.isSafeInteger(since) && since > 0 ? since : 0);
  if (!result.ok) return failure(result.reason, FAILURE_STATUS[result.reason]);
  return json({ photos: result.photos });
}

export async function handleGetPhoto(code: string, id: string, deps: ApiDeps): Promise<Response> {
  const numeric = /^\d{1,15}$/.test(id) ? Number(id) : NaN;
  if (!CODE_PATTERN.test(code) || !Number.isSafeInteger(numeric)) return failure("not-found", 404);
  const photo = await deps.store.getPhoto(code, numeric);
  if (!photo) return failure("not-found", 404);
  return new Response(photo.bytes as BodyInit, {
    headers: {
      "content-type": photo.mime,
      "content-length": String(photo.bytes.byteLength),
      "x-content-type-options": "nosniff",
      "cache-control": "private, max-age=3600",
      "content-disposition": "inline",
    },
  });
}
