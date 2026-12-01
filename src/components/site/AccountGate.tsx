import type { ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { timelineFor } from "@/lib/order-proofs/timeline";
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
        <PageHeading eyebrow="Your account" title={title} intro="Sign in to see this page." />
        <Button asChild className={`mt-6 h-11 ${BTN_FLAT}`}>
          <Link to="/auth" search={{ redirect: location.pathname }}>
            Sign in
          </Link>
        </Button>
      </section>
    );
  }
  return <>{children}</>;
}

/** The editorial frame for account pages: eyebrow, serif heading, one short intro. */
export function PageHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div>
      <p className="eyebrow text-xs! text-primary-deep">{eyebrow}</p>
      <h1 className="mt-3 text-4xl md:text-5xl">{title}</h1>
      {intro && <p className="mt-4 max-w-[65ch] text-muted-foreground">{intro}</p>}
    </div>
  );
}

/** Order progress in plain words: "Step 3 of 6: Paid" with a bar of six segments. */
export function OrderSteps({ status }: { status: string }) {
  const { steps, cancelled } = timelineFor(status);
  const at = steps.findIndex((s) => s.state === "current");
  if (cancelled) return <p className="text-sm text-muted-foreground">This order was cancelled.</p>;
  if (at < 0) return null;
  return (
    <div>
      <ol className="flex gap-1" aria-label="Order progress">
        {steps.map((s) => (
          <li key={s.status} aria-current={s.state === "current" ? "step" : undefined} className={`h-1.5 flex-1 rounded-[4px] ${s.state === "todo" ? "bg-border" : "bg-foreground"}`}>
            <span className="sr-only">{s.label}{s.state === "done" ? ", done" : s.state === "current" ? ", now" : ", to come"}</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm">Step {at + 1} of {steps.length}: <span className="font-medium">{steps[at]!.label}</span></p>
    </div>
  );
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
