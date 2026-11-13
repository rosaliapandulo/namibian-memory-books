import type { ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

/** Renders children only for signed-in visitors; otherwise a sign-in prompt. */
export function AccountGate({ title, children }: { title: string; children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) {
    return (
      <div className="container-page flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }
  if (!user) {
    return (
      <section className="container-page py-16">
        <h1 className="text-4xl">{title}</h1>
        <p className="mt-4 max-w-md text-muted-foreground">Sign in to see this page.</p>
        <Button asChild className="mt-6">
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
    warning: "bg-amber-100 text-amber-900",
    success: "bg-emerald-100 text-emerald-900",
    primary: "bg-primary/10 text-primary",
    danger: "bg-red-100 text-red-900",
    neutral: "bg-muted text-muted-foreground",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${colours[tone] ?? colours["neutral"]}`}
    >
      {children}
    </span>
  );
}
