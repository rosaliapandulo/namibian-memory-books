import { supabase } from "@/integrations/supabase/client";

/**
 * "Continue with Google" with the owner's own Google client, through the project's own backend (Supabase Auth).
 * Google's sign-in button hands back a signed ID token and Supabase checks it, so no client secret is needed in
 * the website or in the backend settings. Everyone uses this same button: an administrator is a role on the
 * account (user_roles), not a separate login. This file is the one place to change when the backend changes.
 */

/** Public (it is sent to every visitor's browser). Google Cloud project "Goodness Bindery Login". */
export const GOOGLE_CLIENT_ID = "829368291685-2094u2josvvenugtsqq3nsginc9se4e5.apps.googleusercontent.com";

const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

export interface GoogleCredentialResponse {
  credential?: string;
}

export interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        nonce?: string;
        use_fedcm_for_prompt?: boolean;
        auto_select?: boolean;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: {
          type?: "standard" | "icon";
          theme?: "outline" | "filled_blue" | "filled_black";
          size?: "large" | "medium" | "small";
          text?: "signin_with" | "signup_with" | "continue_with" | "signin";
          shape?: "rectangular" | "pill";
          width?: number;
          logo_alignment?: "left" | "center";
        },
      ) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

let scriptPromise: Promise<GoogleIdentity> | undefined;

/** Loads Google's small sign-in script once and returns it. */
export function loadGoogleIdentity(): Promise<GoogleIdentity> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<GoogleIdentity>((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve(window.google);
      return;
    }
    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id) resolve(window.google);
      else reject(new Error("Google sign-in did not load"));
    };
    script.onerror = () => reject(new Error("Google sign-in could not be reached"));
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    scriptPromise = undefined; // let the next attempt try again
    throw error;
  });
  return scriptPromise;
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

/**
 * A one-time value that ties the Google answer to this page. Google gets the hashed form, the backend gets the raw
 * form and checks that they match.
 */
export async function createNonce(): Promise<{ raw: string; hashed: string }> {
  const raw = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return { raw, hashed: toHex(new Uint8Array(digest)) };
}

/** Gives Google's signed ID token to the backend, which signs the person in (and creates the account the first time). */
export async function signInWithGoogleCredential(credential: string, rawNonce: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token: credential, nonce: rawNonce });
  return { error: error ?? null };
}
