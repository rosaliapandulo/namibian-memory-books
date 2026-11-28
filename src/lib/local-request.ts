/**
 * "Is this request really from the computer that runs the site?" Used to lock the admin to the host computer
 * while preview mode (sign-in off) is on. It fails closed: anything unclear counts as NOT local.
 *
 * A public tunnel (ngrok) forwards the visitor to this machine, so the socket is loopback and the Host header
 * can be made to say "localhost". What a tunnel cannot hide is its own forwarding headers, so any of them
 * means "not local". Pure functions, no browser or server APIs.
 */

const LOCAL_NAMES = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

/** True for exactly localhost, 127.0.0.1 and ::1 (with or without brackets). No port, no look-alike names. */
export function isLocalHostname(hostname: string): boolean {
  return typeof hostname === "string" && LOCAL_NAMES.has(hostname.trim().toLowerCase());
}

/** Splits "host:port", "[::1]:port" into just the host. Returns "" when it cannot be read. */
function hostOnly(hostHeader: string): string {
  const v = hostHeader.trim().toLowerCase();
  if (v.startsWith("[")) {
    const end = v.indexOf("]");
    return end < 0 ? "" : v.slice(0, end + 1);
  }
  const colon = v.indexOf(":");
  return colon < 0 ? v : v.slice(0, colon);
}

const LOOPBACK_ADDRESSES = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

/** The peer address when the server runtime exposes it, otherwise null (headers then decide alone). */
function socketAddress(request: unknown): string | null {
  const r = request as { ip?: unknown; runtime?: { node?: { req?: { socket?: { remoteAddress?: unknown } } } } };
  const candidates = [r.ip, r.runtime?.node?.req?.socket?.remoteAddress];
  for (const c of candidates) if (typeof c === "string" && c.trim()) return c.trim().toLowerCase();
  return null;
}

function hasForwardingHeader(headers: Headers): boolean {
  let found = false;
  headers.forEach((_value, name) => {
    const n = name.toLowerCase();
    if (n.startsWith("x-forwarded-") || n.startsWith("ngrok-") || n.startsWith("x-ngrok-")) found = true;
    if (n === "forwarded" || n === "x-real-ip" || n === "cf-connecting-ip" || n === "true-client-ip" || n === "via" || n === "x-original-host") found = true;
  });
  return found;
}

export function isLocalRequest(request: Request): boolean {
  try {
    if (!request || typeof request.url !== "string" || !request.headers) return false;
    if (hasForwardingHeader(request.headers)) return false;
    // The address in the URL and the Host header must both be local (when both are present).
    const urlHost = new URL(request.url).hostname;
    if (!isLocalHostname(urlHost)) return false;
    const hostHeader = request.headers.get("host");
    if (hostHeader !== null && !isLocalHostname(hostOnly(hostHeader))) return false;
    const peer = socketAddress(request);
    if (peer !== null && !LOOPBACK_ADDRESSES.has(peer)) return false;
    return true;
  } catch {
    return false;
  }
}

/** True when this page (in the browser) was opened on localhost, 127.0.0.1 or [::1]. False anywhere else, and on the server. */
export function browserHostIsLocal(): boolean {
  try {
    return typeof window !== "undefined" && isLocalHostname(window.location.hostname);
  } catch {
    return false;
  }
}
