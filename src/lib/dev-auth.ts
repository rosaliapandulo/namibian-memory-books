// TEMPORARY DEV-ONLY SIGN-IN BYPASS. Remove before launch (see docs/photobubble-gap-list.md).
//
// Turned on only when BOTH are true:
//   1. the app runs in Vite dev mode, or was built with `vite build --mode demo` for a local client
//      demo (a normal production build uses mode "production", so this is always false there), and
//   2. a git-ignored env file (`.env.local` or `.env.demo.local`, never committed) sets VITE_DISABLE_AUTH=true.
//
// While on, the app acts as if a local "preview" visitor is signed in, and the cart is kept in
// this browser's localStorage. Nothing is written to Supabase; auth code and policies are untouched.
import type { User } from "@supabase/supabase-js";

export const AUTH_BYPASS: boolean =
  (import.meta.env.DEV || import.meta.env.MODE === "demo") && import.meta.env["VITE_DISABLE_AUTH"] === "true";

export const PREVIEW_USER = {
  id: "00000000-0000-0000-0000-000000000000",
  email: "preview@localhost",
  aud: "authenticated",
  app_metadata: {},
  user_metadata: { name: "Preview" },
  created_at: new Date(0).toISOString(),
} as unknown as User;

const CART_KEY = "nmb-preview-cart";

export type PreviewCartItem = {
  id: string;
  quantity: number;
  project_id: string;
  projects: {
    id: string; title: string; occasion: string | null; template_id: string | null; size: string;
    cover_type: string; page_count: number; status: string; design: unknown; updated_at: string;
  };
};

export function readPreviewCart(): PreviewCartItem[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as PreviewCartItem[];
  } catch {
    return [];
  }
}

function writePreviewCart(items: PreviewCartItem[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* storage full or blocked: preview cart simply doesn't persist */
  }
}

export function addPreviewCartItem(p: { title: string; size: string; cover: string; pages: number; templateId?: string | null; occasion?: string | null }) {
  const id = crypto.randomUUID();
  writePreviewCart([
    ...readPreviewCart(),
    {
      id, quantity: 1, project_id: id,
      // The design itself stays in the browser draft; photos are never uploaded in preview mode.
      projects: { id, title: p.title || "Untitled book", occasion: p.occasion ?? null, template_id: p.templateId ?? null, size: p.size, cover_type: p.cover, page_count: p.pages, status: "draft", design: null, updated_at: new Date().toISOString() },
    },
  ]);
}

export function setPreviewQuantity(id: string, quantity: number) {
  writePreviewCart(readPreviewCart().map((i) => (i.id === id ? { ...i, quantity } : i)));
}

export function removePreviewItem(id: string) {
  writePreviewCart(readPreviewCart().filter((i) => i.id !== id));
}
