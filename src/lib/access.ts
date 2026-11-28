/**
 * Who can open which page, in one plain table. It mirrors the real guards: AccountGate (signed-in pages:
 * /books, /cart, /orders, /admin) and the has_role("admin") check on /admin (src/lib/auth.tsx, useIsAdmin).
 * Pure functions only, so the Diagnose panel and its tests need no browser or database.
 */
export type Who = "everyone" | "signed-in" | "admin";

export interface RouteAccess {
  path: string;
  label: string;
  who: Who;
}

export interface AccessState {
  signedIn: boolean;
  roles: string[];
  /** True when sign-in is switched off (preview mode): a pretend visitor is signed in, roles cannot be checked. */
  authBypass: boolean;
  /** Preview mode only opens the admin on the computer that runs the site (localhost). Default true. */
  hostIsLocal?: boolean;
}

export interface RouteDecision extends RouteAccess {
  allowed: boolean;
  reason: string;
}

export const ROUTE_ACCESS: RouteAccess[] = [
  { path: "/", label: "Home page", who: "everyone" },
  { path: "/shop", label: "Shop", who: "everyone" },
  { path: "/product/$slug", label: "Product page", who: "everyone" },
  { path: "/occasions", label: "Occasions list", who: "everyone" },
  { path: "/occasions/$slug", label: "Occasion page", who: "everyone" },
  { path: "/themes", label: "Themes", who: "everyone" },
  { path: "/create", label: "Book studio", who: "everyone" },
  { path: "/print", label: "Print preview", who: "everyone" },
  { path: "/pricing", label: "Prices", who: "everyone" },
  { path: "/how-it-works", label: "How it works", who: "everyone" },
  { path: "/delivery", label: "Delivery", who: "everyone" },
  { path: "/returns", label: "Returns", who: "everyone" },
  { path: "/faq", label: "Questions and answers", who: "everyone" },
  { path: "/contact", label: "Contact", who: "everyone" },
  { path: "/terms", label: "Terms", who: "everyone" },
  { path: "/privacy", label: "Privacy", who: "everyone" },
  { path: "/track", label: "Track an order", who: "everyone" },
  { path: "/auth", label: "Sign in", who: "everyone" },
  { path: "/reset-password", label: "Reset password", who: "everyone" },
  { path: "/books", label: "My books", who: "signed-in" },
  { path: "/cart", label: "Cart", who: "signed-in" },
  { path: "/orders", label: "My orders", who: "signed-in" },
  { path: "/admin", label: "Administration", who: "admin" },
];

export const PREVIEW_REMOTE_REASON = "Preview mode: admin only on the host computer";

/** Why a page is closed to this visitor, in plain words, or null when it is open. */
export function explainWhy(route: RouteAccess, state: AccessState): string | null {
  if (route.who === "everyone") return null;
  if (!state.signedIn) return "Sign in first. This page is only for signed-in accounts.";
  if (route.who === "signed-in") return null;
  if (state.authBypass) return state.hostIsLocal === false ? PREVIEW_REMOTE_REASON : null; // preview mode: admin only on the host computer
  if (state.roles.includes("admin")) return null;
  return "This account needs the admin role.";
}

const OPEN_REASON: Record<Who, string> = {
  everyone: "Anyone can open this page.",
  "signed-in": "Open because this account is signed in.",
  admin: "Open because this account has the admin role.",
};

export function describeAccess(roles: string[], authBypass: boolean, signedIn = true, hostIsLocal = true): RouteDecision[] {
  const state: AccessState = { signedIn, roles, authBypass, hostIsLocal };
  return ROUTE_ACCESS.map((route) => {
    const why = explainWhy(route, state);
    const previewAdmin = why === null && authBypass && route.who === "admin";
    const reason = previewAdmin ? "Open in preview mode only, on this computer. On the live site this needs the admin role." : why ?? OPEN_REASON[route.who];
    return { ...route, allowed: why === null, reason };
  });
}
