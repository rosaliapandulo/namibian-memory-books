/**
 * The interim way an order's tracking token is kept: a line in the order notes, written when the order is placed:
 *   [Tracking: ABCDEFGH2345]
 * The token is the only secret behind the public tracking page (/track?order=<ref>&t=<token>), so it is 12 random
 * characters from src/lib/random-code.ts. Pure helpers to make, read, hide and link it, like src/lib/shop/discount-note.ts.
 * When the database gets a real column for it this file is the only thing to replace.
 */
import { randomCode } from "@/lib/random-code";

export const TRACKING_TOKEN_LENGTH = 12;
/** Same alphabet as randomCode: no 0, O, 1 or I. */
export const TRACKING_TOKEN_PATTERN = /^[A-HJ-NP-Z2-9]{12}$/;
/** Order numbers such as NMB-1042 or PREVIEW-123456. */
export const ORDER_REF_PATTERN = /^[A-Za-z0-9-]{3,40}$/;

const LINE = /\[Tracking: ([A-HJ-NP-Z2-9]{12})\]/;

export function newTrackingToken(random?: () => number): string {
  return random ? randomCode(TRACKING_TOKEN_LENGTH, random) : randomCode(TRACKING_TOKEN_LENGTH);
}

export const isTrackingToken = (v: unknown): v is string => typeof v === "string" && TRACKING_TOKEN_PATTERN.test(v);
export const isOrderRef = (v: unknown): v is string => typeof v === "string" && ORDER_REF_PATTERN.test(v);

/** The line the server writes into the order notes. */
export function buildTrackingNote(token: string): string {
  return isTrackingToken(token) ? `[Tracking: ${token}]` : "";
}

/** The token stored in the notes, or null when there is none. */
export function parseTrackingToken(notes: string | null | undefined): string | null {
  const m = typeof notes === "string" ? LINE.exec(notes) : null;
  return m ? (m[1] as string) : null;
}

/** The customer's own words (and any discount line), without the tracking line. */
export function stripTrackingNote(notes: string | null | undefined): string {
  return typeof notes === "string" ? notes.replace(LINE, "").replace(/\n{2,}/g, "\n").trim() : "";
}

/** Site-relative link to the tracking page. */
export function trackingPath(orderRef: string, token: string): string {
  return `/track?order=${encodeURIComponent(orderRef)}&t=${encodeURIComponent(token)}`;
}

/** Absolute link for emails, or undefined when the site address or token is not known. */
export function trackingUrl(site: string | undefined, orderRef: string, token: string | null | undefined): string | undefined {
  if (!site || !token || !isTrackingToken(token)) return undefined;
  return `${site.replace(/\/$/, "")}${trackingPath(orderRef, token)}`;
}

/** Compares two tokens without stopping at the first different character. */
export function sameToken(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
