import { useEffect, useRef } from "react";
import {
  GOOGLE_CLIENT_ID,
  createNonce,
  loadGoogleIdentity,
  signInWithGoogleCredential,
} from "@/lib/google-sign-in";

interface Props {
  /** Called when Google answered and the backend accepted it (the session is then set). */
  onSignedIn: () => void;
  /** Called when the script could not load or the backend refused. */
  onError: (error: Error) => void;
  /** Called as soon as the person picks a Google account, before the backend answers. */
  onStart?: () => void;
}

/** Google's own "Continue with Google" button. Google draws it, so its look follows Google's rules. */
export function GoogleSignInButton({ onSignedIn, onError, onStart }: Props) {
  const slot = useRef<HTMLDivElement>(null);
  // The latest callbacks without re-drawing the button every render.
  const callbacks = useRef({ onSignedIn, onError, onStart });
  callbacks.current = { onSignedIn, onError, onStart };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [google, nonce] = await Promise.all([loadGoogleIdentity(), createNonce()]);
      if (cancelled || !slot.current) return;
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        nonce: nonce.hashed,
        use_fedcm_for_prompt: true,
        callback: async (response) => {
          if (!response.credential) {
            callbacks.current.onError(new Error("Google did not return a sign-in"));
            return;
          }
          callbacks.current.onStart?.();
          const { error } = await signInWithGoogleCredential(response.credential, nonce.raw);
          if (error) callbacks.current.onError(error);
          else callbacks.current.onSignedIn();
        },
      });
      const width = Math.min(360, Math.max(200, Math.round(slot.current.clientWidth || 320)));
      google.accounts.id.renderButton(slot.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left",
        width,
      });
    })().catch((error: unknown) => {
      if (!cancelled) callbacks.current.onError(error instanceof Error ? error : new Error(String(error)));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return <div ref={slot} className="flex min-h-10 w-full justify-center" data-testid="google-sign-in" />;
}
