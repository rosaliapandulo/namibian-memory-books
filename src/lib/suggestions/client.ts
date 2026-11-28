/**
 * Browser side of POST /api/suggestions. Never throws. A suggestion that cannot be sent goes into the local
 * outbox (up to 5) and is sent by flushOutbox the next time the app loads online.
 */
import { addToOutbox, readOutbox, replaceOutbox } from "./outbox";
import { HONEYPOT_FIELD, type SuggestInput } from "./suggest-model";

export type SubmitResult =
  | { kind: "sent" }
  | { kind: "kept" }
  | { kind: "full" }
  | { kind: "invalid"; message: string };

export const KEPT_MESSAGE = "We could not send this just now. It is saved on this device and will be sent the next time you open the site online.";
export const FULL_MESSAGE = "We could not send this, and this device already holds 5 waiting suggestions. Please try again later.";
export const FALLBACK_INVALID = "Something in the form is not right. Please check it and try again.";

async function post(payload: object, fetchImpl: typeof fetch): Promise<"sent" | "retry" | { invalid: string }> {
  try {
    const res = await fetchImpl("/api/suggestions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, [HONEYPOT_FIELD]: "" }) });
    if (res.ok) return "sent";
    if (res.status === 429 || res.status >= 500) return "retry";
    const body: unknown = await res.json().catch(() => null);
    const message = body && typeof body === "object" && typeof (body as Record<string, unknown>)["message"] === "string" ? ((body as Record<string, unknown>)["message"] as string) : FALLBACK_INVALID;
    return { invalid: message };
  } catch { return "retry"; }
}

export async function submitSuggestion(input: SuggestInput, fetchImpl: typeof fetch = fetch): Promise<SubmitResult> {
  const r = await post(input, fetchImpl);
  if (r === "sent") return { kind: "sent" };
  if (r === "retry") return addToOutbox(input) ? { kind: "kept" } : { kind: "full" };
  return { kind: "invalid", message: r.invalid };
}

/** Sends what the outbox holds. Keeps the ones that still cannot be sent; drops the ones the server refuses for good. */
export async function flushOutbox(fetchImpl: typeof fetch = fetch): Promise<number> {
  const list = readOutbox();
  if (list.length === 0) return 0;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return 0;
  const keep: typeof list = [];
  let sent = 0;
  for (const item of list) {
    const r = await post(item, fetchImpl);
    if (r === "sent") sent += 1;
    else if (r === "retry") keep.push(item);
  }
  replaceOutbox(keep);
  return sent;
}
