import { supabase } from "@/integrations/supabase/client";

/**
 * Starts "Continue with Google" through the project's own backend (Supabase Auth with the owner's Google client).
 * The browser leaves for Google and comes back to `redirectTo` already signed in, so there is nothing to return on success.
 * Everyone uses this same button: an administrator is a role on the account (user_roles), not a separate login.
 * This is the one place to change when the backend changes.
 */
export async function signInWithGoogle(redirectTo: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  return { error: error ?? null };
}
