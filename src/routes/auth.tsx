import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { safeRedirect, useAuth } from "@/lib/auth";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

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
      { title: "Sign in | Namibian Memory Books" },
      { name: "description", content: "Sign in or create an account to design and order your photo book." },
      { property: "og:title", content: "Sign in | Namibian Memory Books" },
      { property: "og:description", content: "Your photo book projects, saved securely." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);

  // Once a session exists (password, Google, or email link), go where the user was heading.
  useEffect(() => {
    if (!ready || !user) return;
    const stored = sessionStorage.getItem(POST_AUTH_KEY);
    sessionStorage.removeItem(POST_AUTH_KEY);
    navigate({ to: safeRedirect(search.redirect ?? stored), replace: true });
  }, [ready, user, search.redirect, navigate]);

  const googleStarted = () => {
    setBusy(true);
    sessionStorage.setItem(POST_AUTH_KEY, safeRedirect(search.redirect));
  };
  const googleFailed = () => {
    toast.error("Google sign-in didn't work. Please try again, or use your email.");
    setBusy(false);
  };

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    setBusy(false);
    if (error) toast.error(error.message);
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
    <div className="container-page flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-soft sm:p-8">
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
              <Input id="reset-email" name="email" type="email" autoComplete="email" required />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Send reset link
            </Button>
            <Button type="button" variant="link" className="w-full" onClick={() => setForgot(false)}>
              Back to sign in
            </Button>
          </form>
        ) : (
          <>
            <h1 className="text-center text-4xl">Welcome</h1>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Sign in to save your designs and order your books.
            </p>
            <div className={`mt-6 ${busy ? "pointer-events-none opacity-60" : ""}`}>
              <GoogleSignInButton onStart={googleStarted} onSignedIn={() => undefined} onError={googleFailed} />
            </div>
            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <div className="h-px flex-1 bg-border" /> or with email <div className="h-px flex-1 bg-border" />
            </div>
            <Tabs defaultValue={search.mode ?? "signin"}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign in</TabsTrigger>
                <TabsTrigger value="signup">Create account</TabsTrigger>
              </TabsList>
              <TabsContent value="signin">
                <form onSubmit={signIn} className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="si-email">Email</Label>
                    <Input id="si-email" name="email" type="email" autoComplete="email" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="si-password">Password</Label>
                    <Input id="si-password" name="password" type="password" autoComplete="current-password" required />
                  </div>
                  <Button type="submit" className="w-full" disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />} Sign in
                  </Button>
                  <button
                    type="button"
                    onClick={() => setForgot(true)}
                    className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
                  >
                    Forgot your password?
                  </button>
                </form>
              </TabsContent>
              <TabsContent value="signup">
                <form onSubmit={signUp} className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="su-name">Full name</Label>
                    <Input id="su-name" name="name" autoComplete="name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="su-email">Email</Label>
                    <Input id="su-email" name="email" type="email" autoComplete="email" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="su-password">Password</Label>
                    <Input id="su-password" name="password" type="password" autoComplete="new-password" minLength={8} required />
                  </div>
                  <Button type="submit" className="w-full" disabled={busy}>
                    {busy && <Loader2 className="animate-spin" />} Create account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            <p className="mt-6 text-center text-xs text-muted-foreground">
              Your photos are private to your account. <Link to="/how-it-works" className="underline">Learn more</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
