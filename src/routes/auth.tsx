import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoMark } from "@/components/site/Logo";
import { BTN_FLAT, CARD, PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  const [error, setError] = useState<string | null>(null);

  // Once a session exists (password, Google, or email link), go where the user was heading.
  useEffect(() => {
    if (!ready || !user) return;
    const stored = sessionStorage.getItem(POST_AUTH_KEY);
    sessionStorage.removeItem(POST_AUTH_KEY);
    navigate({ to: safeRedirect(search.redirect ?? stored), replace: true });
  }, [ready, user, search.redirect, navigate]);

  const google = async () => {
    setBusy(true);
    setError(null);
    sessionStorage.setItem(POST_AUTH_KEY, safeRedirect(search.redirect));
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      setError("Google sign-in did not work. Please try again.");
      setBusy(false);
    }
  };

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    setBusy(false);
    if (error) setError(error.message);
  };

  const signUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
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
    if (error) { setError(error.message); return; }
    if (!data.session) setCheckEmail(email);
  };

  const sendReset = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(String(f.get("email")), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) { setError(error.message); return; }
    toast.success("Check your inbox for a reset link.");
    setForgot(false);
  };

  const fieldError = error && (
    <p role="alert" id="auth-error" className="rounded-[4px] border border-destructive/40 px-3 py-2 text-sm text-destructive">{error}</p>
  );
  const input = "h-11 rounded-[4px] shadow-none";
  const submit = `h-11 w-full ${BTN_FLAT}`;

  return (
    <div className={`${PAGE_NARROW} flex min-h-[80vh] flex-col items-center justify-center ${PAGE_PAD}`}>
      <LogoMark className="h-14 text-foreground md:h-16" />
      <div className={`${CARD} mt-8 w-full max-w-md p-6 sm:p-8`}>
        {checkEmail ? (
          <div className="text-center">
            <p className="eyebrow text-xs! text-primary-deep">Almost there</p>
            <h1 className="mt-3 text-4xl">Check your email</h1>
            <p className="mt-3 text-muted-foreground">
              We sent a confirmation link to <strong className="text-foreground">{checkEmail}</strong>.
              Open it on this device to continue with your book.
            </p>
            <Button variant="outline" className={`mt-6 h-11 ${BTN_FLAT}`} onClick={() => setCheckEmail(null)}>
              Back to sign in
            </Button>
          </div>
        ) : forgot ? (
          <form onSubmit={sendReset} className="space-y-4">
            <p className="eyebrow text-xs! text-primary-deep">Account</p>
            <h1 className="text-4xl">Reset password</h1>
            <p className="text-sm text-muted-foreground">We will email you a link to choose a new password.</p>
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <Input id="reset-email" name="email" type="email" autoComplete="email" required aria-describedby={error ? "auth-error" : undefined} className={input} />
            </div>
            {fieldError}
            <Button type="submit" className={submit} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Send reset link
            </Button>
            <Button type="button" variant="link" className="h-11 w-full" onClick={() => { setError(null); setForgot(false); }}>
              Back to sign in
            </Button>
          </form>
        ) : (
          <>
            <p className="eyebrow text-center text-xs! text-primary-deep">Your account</p>
            <h1 className="mt-3 text-center text-4xl">Welcome</h1>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Sign in to save your designs and order your books.
            </p>
            <button
              type="button"
              onClick={google}
              disabled={busy}
              className="google-button mt-6 flex h-11 w-full items-center justify-center gap-2.5 rounded-[4px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
            >
              <GoogleLogo />
              Continue with Google
            </button>
            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <div className="h-px flex-1 bg-border" /> or with email <div className="h-px flex-1 bg-border" />
            </div>
            <Tabs defaultValue={search.mode ?? "signin"} onValueChange={() => setError(null)}>
              <TabsList className="grid h-11 w-full grid-cols-2 rounded-[4px]">
                <TabsTrigger value="signin" className="min-h-9 rounded-[4px]">Sign in</TabsTrigger>
                <TabsTrigger value="signup" className="min-h-9 rounded-[4px]">Create account</TabsTrigger>
              </TabsList>
              <TabsContent value="signin">
                <form onSubmit={signIn} className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="si-email">Email</Label>
                    <Input id="si-email" name="email" type="email" autoComplete="email" required className={input} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="si-password">Password</Label>
                    <Input id="si-password" name="password" type="password" autoComplete="current-password" required className={input} />
                  </div>
                  {fieldError}
                  <Button type="submit" className={submit} disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />} Sign in
                  </Button>
                  <button
                    type="button"
                    onClick={() => { setError(null); setForgot(true); }}
                    className="flex min-h-11 w-full items-center justify-center rounded-[4px] text-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    Forgot your password?
                  </button>
                </form>
              </TabsContent>
              <TabsContent value="signup">
                <form onSubmit={signUp} className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="su-name">Full name</Label>
                    <Input id="su-name" name="name" autoComplete="name" required className={input} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="su-email">Email</Label>
                    <Input id="su-email" name="email" type="email" autoComplete="email" required className={input} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="su-password">Password</Label>
                    <Input id="su-password" name="password" type="password" autoComplete="new-password" minLength={8} required aria-describedby="su-password-hint" className={input} />
                    <p id="su-password-hint" className="text-sm text-muted-foreground">At least 8 characters.</p>
                  </div>
                  {fieldError}
                  <Button type="submit" className={submit} disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />} Create account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Your photos are private to your account. <Link to="/how-it-works" className="inline-flex min-h-11 items-center underline underline-offset-4">Learn more</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
