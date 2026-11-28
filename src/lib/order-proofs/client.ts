/** Browser side of the payment proof routes (see api.server.ts). Plain-words errors; nothing here throws a raw status code at a customer. */
import { PROOF_MAX_BYTES, type ProofInfo, type ProofStatus } from "./types";

export { PROOF_MAX_BYTES };
export type { ProofInfo, ProofStatus };

export const ACCEPTED_TEXT = "JPG, PNG, WebP or PDF, up to 8 MB";
const TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const EXT = /\.(jpe?g|png|webp|pdf)$/i;

/** First look in the browser; the server checks the real bytes again. */
export function checkProofFile(file: { name: string; type: string; size: number }): { ok: true } | { ok: false; message: string } {
  if (file.size <= 0) return { ok: false, message: "That file is empty. Please choose another." };
  if (file.size > PROOF_MAX_BYTES) return { ok: false, message: "That file is bigger than 8 MB. Please choose a smaller one." };
  if (!TYPES.includes(file.type) && !EXT.test(file.name)) return { ok: false, message: "We can only take a JPG, PNG, WebP or PDF." };
  return { ok: true };
}

export class ProofError extends Error {}

const MESSAGES: Record<string, string> = {
  "not-found": "We could not find this order. Please use the link from your confirmation.",
  "rate-limited": "That is a lot of uploads in a short time. Please try again in an hour, or send it by WhatsApp or email.",
  "too-large": "That file is bigger than 8 MB. Please choose a smaller one.",
  "unsupported-type": "We can only take a JPG, PNG, WebP or PDF.",
  limit: "This order already has the most files we can keep. Please contact us.",
  unavailable: "Uploads are not switched on yet. Please send your proof by WhatsApp or email.",
  empty: "That file is empty. Please choose another.",
};
export const messageFor = (code: string) => MESSAGES[code] ?? "The upload did not work. Please try again.";

const query = (order: string, token?: string) => `order=${encodeURIComponent(order)}${token ? `&t=${encodeURIComponent(token)}` : ""}`;

/** Sends one file. onProgress gets 0 to 1. Rejects with a ProofError whose message is safe to show. */
export function uploadProof(file: File, order: string, token: string, onProgress?: (fraction: number) => void): Promise<ProofInfo> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/order-proofs?${query(order, token)}`);
    xhr.setRequestHeader("x-file-name", encodeURIComponent(file.name));
    xhr.upload.onprogress = (e) => { if (e.lengthComputable && e.total > 0) onProgress?.(e.loaded / e.total); };
    xhr.onerror = () => reject(new ProofError("We could not reach the shop. Check your connection and try again."));
    xhr.ontimeout = xhr.onerror;
    xhr.onload = () => {
      let body: { proof?: ProofInfo; error?: string } = {};
      try { body = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status === 201 && body.proof) { onProgress?.(1); resolve(body.proof); }
      else reject(new ProofError(messageFor(body.error ?? "")));
    };
    xhr.timeout = 120_000;
    xhr.send(file);
  });
}

export async function listProofs(order: string, token: string): Promise<ProofInfo[]> {
  const res = await fetch(`/api/order-proofs?${query(order, token)}`, { cache: "no-store" });
  if (!res.ok) throw new ProofError(messageFor(((await res.json().catch(() => ({}))) as { error?: string }).error ?? ""));
  return ((await res.json()) as { proofs: ProofInfo[] }).proofs;
}

/** Link to one file. Visitors pass the token; an administrator leaves it out. */
export const proofFileUrl = (id: number, order: string, token?: string) => `/api/order-proofs/${id}/file?${query(order, token)}`;

/* ---- administrator */

async function adminHeaders(): Promise<Record<string, string>> {
  const { AUTH_BYPASS } = await import("@/lib/dev-auth");
  if (AUTH_BYPASS) return {};
  const { supabase } = await import("@/integrations/supabase/client");
  const token = (await supabase.auth.getSession()).data.session?.access_token;
  return token ? { authorization: `Bearer ${token}` } : {};
}

export async function adminListProofs(order: string): Promise<ProofInfo[]> {
  const res = await fetch(`/api/order-proofs?${query(order)}`, { headers: await adminHeaders(), cache: "no-store" });
  if (!res.ok) throw new ProofError("Could not load the proofs for this order.");
  return ((await res.json()) as { proofs: ProofInfo[] }).proofs;
}

/** The file as an object URL, fetched with the administrator's sign-in (a plain image tag cannot send it). Call URL.revokeObjectURL when done. */
export async function adminProofBlobUrl(id: number, order: string): Promise<string> {
  const res = await fetch(proofFileUrl(id, order), { headers: await adminHeaders() });
  if (!res.ok) throw new ProofError("Could not open this file.");
  return URL.createObjectURL(await res.blob());
}

export async function adminSetProofStatus(id: number, status: ProofStatus, note = ""): Promise<ProofInfo> {
  const res = await fetch(`/api/order-proofs/${id}`, { method: "PATCH", headers: { "content-type": "application/json", ...(await adminHeaders()) }, body: JSON.stringify({ status, note }) });
  if (!res.ok) throw new ProofError("Could not change this proof.");
  return ((await res.json()) as { proof: ProofInfo }).proof;
}

/** Plain words for a proof's state. */
export const PROOF_STATUS_LABEL: Record<ProofStatus, string> = { received: "Received", checked: "Checked", rejected: "Not accepted" };
