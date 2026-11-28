import type { ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { BTN_FLAT, PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";

/** Renders children only for signed-in visitors; otherwise a sign-in prompt. */
export function AccountGate({ title, children }: { title: string; children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) {
    return (
      <div className={`${PAGE_WIDTH} flex justify-center py-24`}>
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }
  if (!user) {
    return (
      <section className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-md text-muted-foreground">Sign in to see this page.</p>
        <Button asChild className={`mt-6 ${BTN_FLAT}`}>
          <Link to="/auth" search={{ redirect: location.pathname }}>
            Sign in
          </Link>
        </Button>
      </section>
    );
  }
  return <>{children}</>;
}

export function StatusPill({ tone, children }: { tone: string; children: ReactNode }) {
  const colours: Record<string, string> = {
    warning: "border-border bg-gold-soft text-gold-soft-foreground",
    success: "border-success/40 text-success",
    primary: "border-primary/40 text-primary",
    danger: "border-destructive/40 text-destructive",
    neutral: "border-border text-muted-foreground",
  };
  return (
    <span
      className={`inline-flex shrink-0 rounded-[4px] border px-2 py-0.5 text-xs font-medium ${colours[tone] ?? colours["neutral"]}`}
    >
      {children}
    </span>
  );
}
