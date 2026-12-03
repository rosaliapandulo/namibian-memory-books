import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { safeRedirect, useAuth } from "@/lib/auth";

const POST_AUTH_KEY = "dp-post-auth-redirect";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string; mode?: "signin" | "signup" } => {
    const result: { redirect?: string; mode?: "signin" | "signup" } = {};
    if (typeof s["redirect"] === "string") result.redirect = s["redirect"];
    if (s["mode"] === "signup" || s["mode"] === "signin") result.mode = s["mode"];
    return result;
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Sign in | Goodness Bindery" },
      { name: "description", content: "Sign in or create an account to design and order your photo book." },
      { property: "og:title", content: "Sign in | Goodness Bindery" },
      { property: "og:description", content: "Your photo book projects, saved securely." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);
  const [signInError, setSignInError] = useState("");
  const [mode, setMode] = useState(search.mode ?? "signin");

  // Once a session exists (password, Google, or email link), go where the user was heading.
  useEffect(() => {
    if (!ready || !user) return;
    let stored: string | null = null;
    try {
      stored = sessionStorage.getItem(POST_AUTH_KEY);
      sessionStorage.removeItem(POST_AUTH_KEY);
    } catch {
      // Use the route's return link if storage is unavailable.
    }
    navigate({ to: safeRedirect(search.redirect ?? stored), replace: true });
  }, [ready, user, search.redirect, navigate]);

  const google = async () => {
    setBusy(true);
    sessionStorage.setItem(POST_AUTH_KEY, safeRedirect(search.redirect));
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      toast.error("Google sign-in didn't work. Please try again.");
      setBusy(false);
    }
  };

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSignInError("");
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: String(f.get("email")).trim(),
        password: String(f.get("password")),
      });
      if (error) {
        setSignInError(error.code === "invalid_credentials"
          ? "That email and password do not match. Check them or reset your password."
          : error.message);
      }
    } catch {
      setSignInError("We couldn’t sign you in. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const signUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: String(f.get("password")),
      options: {
        emailRedirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(safeRedirect(search.redirect))}`,
        data: { full_name: String(f.get("name")) },
      },
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    if (!data.session) setCheckEmail(email);
  };

  const sendReset = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(String(f.get("email")), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Check your inbox for a reset link.");
    setForgot(false);
  };

  return (
    <div className="container-page flex min-h-[70vh] items-start justify-center py-10 sm:py-16">
      <div className="w-full max-w-[30rem] rounded-sm border border-border bg-card p-6 sm:p-10">
        <div className="mb-7"><Logo markClassName="h-14" /></div>
        {checkEmail ? (
          <div className="text-center">
            <h1 className="text-4xl">Check your email</h1>
            <p className="mt-3 text-muted-foreground">
              We sent a confirmation link to <strong className="text-foreground">{checkEmail}</strong>.
              Open it on this device to continue with your book.
            </p>
            <Button variant="outline" className="mt-6" onClick={() => setCheckEmail(null)}>
              Back to sign in
            </Button>
          </div>
        ) : forgot ? (
          <form onSubmit={sendReset} className="space-y-4">
            <h1 className="text-4xl">Reset password</h1>
            <p className="text-sm text-muted-foreground">We'll email you a link to choose a new password.</p>
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <Input id="reset-email" name="email" type="email" autoComplete="email" required className="min-h-12" />
            </div>
            <Button type="submit" className="min-h-11 w-full bg-foreground text-background hover:bg-foreground/85" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Send reset link
            </Button>
            <Button type="button" variant="link" className="w-full" onClick={() => setForgot(false)}>
              Back to sign in
            </Button>
          </form>
        ) : (
          <>
            <h1 className="text-5xl">{mode === "signup" ? "Create an account" : "Sign in"}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {mode === "signup" ? "Create an account to save books you can return to." : "Sign in to find your saved books and follow your orders."}
            </p>
            {mode === "signin" ? (
                <form onSubmit={signIn} className="mt-6 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="si-email">Email</Label>
                    <Input id="si-email" name="email" type="email" autoComplete="email" required className="min-h-12" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-x-3">
                      <Label htmlFor="si-password">Password</Label>
                      <button type="button" onClick={() => setForgot(true)} className="min-h-11 text-sm underline underline-offset-4">
                        Forgot your password?
                      </button>
                    </div>
                    <Input id="si-password" name="password" type="password" autoComplete="current-password" aria-describedby={signInError ? "signin-error" : undefined} className="min-h-12" required />
                  </div>
                  <Button type="submit" className="min-h-11 w-full bg-foreground text-background hover:bg-foreground/85" disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />} Sign in
                  </Button>
                </form>
            ) : (
                <form onSubmit={signUp} className="mt-6 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="su-name">Full name</Label>
                    <Input id="su-name" name="name" autoComplete="name" required className="min-h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="su-email">Email</Label>
                    <Input id="su-email" name="email" type="email" autoComplete="email" required className="min-h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="su-password">Password</Label>
                    <Input id="su-password" name="password" type="password" autoComplete="new-password" minLength={8} required className="min-h-12" />
                  </div>
                  <Button type="submit" className="min-h-11 w-full bg-foreground text-background hover:bg-foreground/85" disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />} Create account
                  </Button>
                </form>
            )}
            {signInError && mode === "signin" && (
              <p id="signin-error" role="alert" className="mt-4 rounded-sm border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">{signInError}</p>
            )}
            <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
              <div className="h-px flex-1 bg-border" /> or <div className="h-px flex-1 bg-border" />
            </div>
            <button
              type="button"
              onClick={google}
              disabled={busy}
              className="google-button flex min-h-11 w-full items-center justify-center gap-2.5 rounded-[4px] disabled:opacity-60"
            >
              <GoogleLogo />
              Continue with Google
            </button>
            <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
              <p>{mode === "signin" ? "New here? " : "Already have an account? "}
                <button type="button" className="min-h-11 text-foreground underline underline-offset-4" disabled={busy} onClick={() => {
                  setSignInError("");
                  setMode(mode === "signin" ? "signup" : "signin");
                }}>{mode === "signin" ? "Create an account" : "Sign in"}</button>
              </p>
              <p>You can <Link to="/themes" search={{}} className="text-foreground underline underline-offset-4">start designing</Link> without an account.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
