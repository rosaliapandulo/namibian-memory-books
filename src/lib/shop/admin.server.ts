/**
 * Who counts as an administrator for the shop routes. The role is always decided here, on the server:
 *  - sign-in on: the Bearer token is verified with Supabase and the has_role RPC must say "admin"
 *    (the same check src/lib/orders.functions.ts uses);
 *  - preview mode (dev server or demo build with VITE_DISABLE_AUTH=true, the same switch as src/lib/dev-auth.ts): the preview user
 *    is admin ONLY for requests that really come from the computer running the site (src/lib/local-request.ts).
 *    Anyone arriving through a public tunnel is refused, so the public link can never reach the admin.
 * Nothing the browser sends (headers, body) can grant the role.
 */
import type { AdminCheck } from "./api.server";
import { isLocalRequest } from "@/lib/local-request";

export function previewModeOn(env: Record<string, unknown> = import.meta.env as Record<string, unknown>): boolean {
  return (env["DEV"] === true || env["MODE"] === "demo") && env["VITE_DISABLE_AUTH"] === "true";
}

export const PREVIEW_ADMIN_ID = "00000000-0000-0000-0000-000000000000";

/** In preview mode: "admin" for a genuinely local request, "remote" for anything else, "not-preview" when preview is off. */
export function previewAdminFor(request: Request, env?: Record<string, unknown>): "admin" | "remote" | "not-preview" {
  if (!previewModeOn(env)) return "not-preview";
  return isLocalRequest(request) ? "admin" : "remote";
}

export const supabaseAdminCheck: AdminCheck = async (request) => {
  const preview = previewAdminFor(request);
  if (preview === "admin") return { ok: true, userId: PREVIEW_ADMIN_ID };
  if (preview === "remote") return { ok: false }; // preview mode never grants admin to a remote visitor
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!url || !key || token.split(".").length !== 3) return { ok: false };
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { storage: undefined, persistSession: false, autoRefreshToken: false } });
    const { data, error } = await supabase.auth.getClaims(token);
    const userId = data?.claims?.sub;
    if (error || !userId) return { ok: false };
    const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    return !roleError && isAdmin === true ? { ok: true, userId } : { ok: false };
  } catch { return { ok: false }; }
};
