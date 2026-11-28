/**
 * Request handling for the payment proof routes, free of any router so it can be tested with plain Requests.
 * The route files under src/routes/api/ only pick the dependencies and pass the request in.
 *
 *   POST  /api/order-proofs?order=REF&t=TOKEN          raw file body or multipart "file" -> 201 {proof}   (10 per hour per order)
 *   GET   /api/order-proofs?order=REF&t=TOKEN          -> {proofs}     (token, or an administrator without the token)
 *   GET   /api/order-proofs/:id/file?order=REF&t=TOKEN -> the file     (token, or an administrator)
 *   PATCH /api/order-proofs/:id                        {status, note?} -> {proof}   (administrator only)
 *
 * The token is the one in the order notes (src/lib/order-proofs/tracking-note.ts). An unknown order or token is 404,
 * the same answer for both, so nobody can learn which order numbers exist.
 */
import { callerIp, createRateLimiter, type AdminCheck, type RateLimiter } from "@/lib/shop/api.server";
import { isOrderRef, isTrackingToken } from "./tracking-note";
import { PROOF_MAX_BYTES, PROOF_STATUSES, type ProofMime, type ProofStatus, type ProofStore } from "./store.server";

/** Says whether this order number and token belong together. The real one asks the orders table; see order-lookup.server.ts. */
export interface OrderLookup { verify(orderRef: string, token: string): Promise<boolean> }

export interface ProofDeps {
  store: ProofStore;
  orders: OrderLookup;
  isAdmin: AdminCheck;
  now?: () => number;
  /** Uploads per order token (default 10 per hour). */
  uploadLimiter?: RateLimiter;
  /** Wrong tokens per caller (default 30 per 10 minutes). */
  missLimiter?: RateLimiter;
  /** Called after a proof was stored, for example to move the order to "Proof of payment received". Never fails the upload. */
  onProofReceived?: (orderRef: string) => Promise<void>;
}

const MULTIPART_OVERHEAD = 64 * 1024;
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
const failure = (error: string, status: number) => json({ error }, status);
const FAILURE_STATUS = { "too-large": 413, limit: 429, unavailable: 503 } as const;

export const sharedUploadLimiter = createRateLimiter(10, 60 * 60_000);
export const sharedMissLimiter = createRateLimiter(30, 10 * 60_000);

/** What the bytes really are. The type the sender claims is ignored. */
export function sniffProof(b: Uint8Array): ProofMime | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return "image/png";
  if (b.length >= 12 && [0x52, 0x49, 0x46, 0x46].every((v, i) => b[i] === v) && [0x57, 0x45, 0x42, 0x50].every((v, i) => b[8 + i] === v)) return "image/webp";
  if (b.length >= 5 && [0x25, 0x50, 0x44, 0x46, 0x2d].every((v, i) => b[i] === v)) return "application/pdf";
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

type Access = { ok: true; orderRef: string; admin: boolean } | { ok: false; response: Response };

/** The order and token from the address, checked. Administrators may skip the token on read routes. */
async function authorise(request: Request, deps: ProofDeps, options: { adminMayOmitToken: boolean }): Promise<Access> {
  const url = new URL(request.url);
  const orderRef = url.searchParams.get("order") ?? "";
  const token = url.searchParams.get("t") ?? "";
  const miss = deps.missLimiter ?? sharedMissLimiter;
  if (!isOrderRef(orderRef)) return { ok: false, response: failure("not-found", 404) };
  if (!token && options.adminMayOmitToken) {
    const admin = await deps.isAdmin(request);
    return admin.ok ? { ok: true, orderRef, admin: true } : { ok: false, response: failure("not-found", 404) };
  }
  if (!isTrackingToken(token)) { miss.allow(`m:${callerIp(request)}`); return { ok: false, response: failure("not-found", 404) }; }
  if (!(await deps.orders.verify(orderRef, token))) {
    if (!miss.allow(`m:${callerIp(request)}`)) return { ok: false, response: failure("rate-limited", 429) };
    return { ok: false, response: failure("not-found", 404) };
  }
  return { ok: true, orderRef, admin: false };
}

export async function handleUploadProof(request: Request, deps: ProofDeps): Promise<Response> {
  const access = await authorise(request, deps, { adminMayOmitToken: false });
  if (!access.ok) return access.response;
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (!(deps.uploadLimiter ?? sharedUploadLimiter).allow(`u:${access.orderRef}:${token}`)) return failure("rate-limited", 429);

  const contentType = request.headers.get("content-type") ?? "";
  const multipart = contentType.toLowerCase().startsWith("multipart/form-data");
  let raw: Uint8Array;
  try { raw = await readCapped(request, PROOF_MAX_BYTES + (multipart ? MULTIPART_OVERHEAD : 0)); }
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
  if (bytes.byteLength > PROOF_MAX_BYTES) return failure("too-large", 413);
  const mime = sniffProof(bytes);
  if (!mime) return failure("unsupported-type", 415);

  const result = await deps.store.add(access.orderRef, bytes, name, mime);
  if (!result.ok) return failure(result.reason, FAILURE_STATUS[result.reason]);
  try { await deps.onProofReceived?.(access.orderRef); } catch (error) { console.error("order proof follow-up failed", error); }
  return json({ proof: result.proof }, 201);
}

export async function handleListProofs(request: Request, deps: ProofDeps): Promise<Response> {
  const access = await authorise(request, deps, { adminMayOmitToken: true });
  if (!access.ok) return access.response;
  return json({ proofs: await deps.store.list(access.orderRef) });
}

const idOf = (id: string) => (/^\d{1,15}$/.test(id) ? Number(id) : NaN);

export async function handleProofFile(request: Request, id: string, deps: ProofDeps): Promise<Response> {
  const numeric = idOf(id);
  if (!Number.isSafeInteger(numeric)) return failure("not-found", 404);
  const access = await authorise(request, deps, { adminMayOmitToken: true });
  if (!access.ok) return access.response;
  const proof = await deps.store.get(numeric);
  if (!proof || proof.orderRef !== access.orderRef) return failure("not-found", 404);
  const bytes = await deps.store.readFile(numeric);
  if (!bytes) return failure("not-found", 404);
  return new Response(bytes as BodyInit, {
    headers: {
      "content-type": proof.mime,
      "content-length": String(bytes.byteLength),
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
      "content-disposition": "inline",
      "content-security-policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
    },
  });
}

export async function handleSetProofStatus(request: Request, id: string, deps: ProofDeps): Promise<Response> {
  const admin = await deps.isAdmin(request);
  if (!admin.ok) return failure("forbidden", 403);
  const numeric = idOf(id);
  if (!Number.isSafeInteger(numeric)) return failure("not-found", 404);
  const text = await request.text().catch(() => "");
  const parse = (): { status?: unknown; note?: unknown } | null => {
    try { return text.length <= 4096 ? (JSON.parse(text) as { status?: unknown; note?: unknown } | null) : null; } catch { return null; }
  };
  const body = parse();
  const status = body?.status;
  if (typeof status !== "string" || !(PROOF_STATUSES as readonly string[]).includes(status)) return failure("bad-status", 400);
  const note = typeof body?.note === "string" ? body.note : "";
  const changed = await deps.store.setStatus(numeric, status as ProofStatus, note);
  return changed ? json({ proof: changed }) : failure("not-found", 404);
}
