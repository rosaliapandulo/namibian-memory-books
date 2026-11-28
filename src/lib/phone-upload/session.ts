/**
 * Phone-to-desktop upload: pure helpers. The desktop makes a short-lived session code and shows a QR code
 * for phoneUploadUrl(); the phone resizes photos (planResize) and sends them to the relay; the desktop picks
 * them up. The relay itself (Supabase storage today, Cloudflare later) is a separate adapter, and the
 * /phone-upload route is not built yet.
 */
import { randomCode } from "@/lib/random-code";

export const SESSION_TTL_MS = 15 * 60 * 1000;
/** Longest side sent from a phone. Keeps uploads small on slow connections and is still sharp at A4/20 cm. */
export const PHONE_MAX_EDGE_PX = 2400;

export const newSessionCode = (random?: () => number): string => randomCode(8, random);

export function isSessionExpired(createdAt: Date, now: Date = new Date()): boolean {
  return now.getTime() - createdAt.getTime() >= SESSION_TTL_MS;
}

export function phoneUploadUrl(origin: string, code: string): string {
  return `${origin.replace(/\/+$/, "")}/phone-upload?s=${encodeURIComponent(code)}`;
}

export function planResize(size: { width: number; height: number }, maxEdge = PHONE_MAX_EDGE_PX): { width: number; height: number; resized: boolean } {
  const longest = Math.max(size.width, size.height);
  if (longest <= maxEdge) return { ...size, resized: false };
  const scale = maxEdge / longest;
  return { width: Math.round(size.width * scale), height: Math.round(size.height * scale), resized: true };
}
