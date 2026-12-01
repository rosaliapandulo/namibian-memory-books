import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoMark } from "@/components/site/Logo";
import { BTN_FLAT, CARD, PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Choose a new password | Goodness Bindery" },
      { name: "description", content: "Set a new password for your Goodness Bindery account." },
      { property: "og:title", content: "Reset password | Goodness Bindery" },
      { property: "og:description", content: "Set a new password for your account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    setBusy(true);
    setError(null);
    const { error: failed } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failed) { setError(failed.message); return; }
    toast.success("Password updated.");
    navigate({ to: "/books" });
  };

  return (
    <div className={`${PAGE_NARROW} flex min-h-[70vh] flex-col items-center justify-center ${PAGE_PAD}`}>
      <LogoMark className="h-14 text-foreground md:h-16" />
      <form onSubmit={submit} className={`${CARD} mt-8 w-full max-w-md space-y-4 p-6 sm:p-8`}>
        <p className="eyebrow text-xs! text-primary-deep">Your account</p>
        <h1 className="text-4xl">New password</h1>
        {!ready && (
          <p className="text-sm text-muted-foreground">
            Open this page from the reset link in your email.
          </p>
        )}
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" aria-describedby="password-hint" className="h-11 rounded-[4px] shadow-none" />
          <p id="password-hint" className="text-sm text-muted-foreground">At least 8 characters.</p>
        </div>
        {error && <p role="alert" className="rounded-[4px] border border-destructive/40 px-3 py-2 text-sm text-destructive">{error}</p>}
        <Button type="submit" className={`h-11 w-full ${BTN_FLAT}`} disabled={busy || !ready}>
          Save password
        </Button>
      </form>
    </div>
  );
}
