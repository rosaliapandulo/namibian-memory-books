import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import { Loader2 } from "lucide-react";
import { AccountGate } from "@/components/site/AccountGate";
import { useAllOrders } from "@/lib/account-data";
import { useIsAdmin } from "@/lib/auth";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { AdminLocked } from "@/components/admin/AdminLocked";
import type { StatusFilter } from "@/lib/admin/orders-view";
import { AdminShell } from "@/components/admin/AdminShell";
import { CouponsPanel } from "@/components/admin/CouponsPanel";
import { OrdersPanel } from "@/components/admin/OrdersPanel";
import { HomeSectionsPanel } from "@/components/admin/HomeSectionsPanel";
import { PriceSettingsPanel } from "@/components/admin/PriceSettingsPanel";

// Overview, Launch and Diagnose do their data work only when opened, so first paint stays light.
const AssetsPanel = lazy(() => import("@/components/admin/AssetsPanel"));
const TemplatesPanel = lazy(() => import("@/components/admin/TemplatesPanel"));
const OverviewPanel = lazy(() => import("@/components/admin/OverviewPanel"));
const LaunchPanel = lazy(() => import("@/components/admin/LaunchPanel"));
const DiagnosePanel = lazy(() => import("@/components/admin/DiagnosePanel"));
const SuggestionsPanel = lazy(() => import("@/components/admin/SuggestionsPanel"));

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administration | Goodness Bindery" },
      { name: "description", content: "Photo-book administration." },
      { property: "og:title", content: "Administration | Goodness Bindery" },
      { property: "og:description", content: "Photo-book administration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <AccountGate title="Administration">
      <AdminPage />
    </AccountGate>
  ),
});

function SectionFallback() {
  return <div aria-hidden className="min-h-[24rem] rounded-[4px] border border-border bg-muted/40 motion-safe:animate-pulse" />;
}

function AdminPage() {
  const { isAdmin, loading } = useIsAdmin();
  const orders = useAllOrders(isAdmin);
  const [filter, setFilter] = useState<StatusFilter>("all");

  if (loading)
    return <Loader2 className="container-page my-24 h-6 w-6 animate-spin motion-reduce:animate-none" aria-label="Loading" />;
  if (!isAdmin && AUTH_BYPASS) return <AdminLocked />;
  if (!isAdmin) {
    return (
      <section className="container-page py-16">
        <h1 className="text-4xl">Administration</h1>
        <p className="mt-4 text-muted-foreground">This page is for administrators only.</p>
      </section>
    );
  }

  return (
    <AdminShell>
      {(section, go) => {
        switch (section) {
          case "overview":
            return (
              <Suspense fallback={<SectionFallback />}>
                <OverviewPanel
                  orders={orders.data}
                  loading={orders.isLoading}
                  failed={!!orders.error}
                  onGo={(to, status) => { if (status) setFilter(status); go(to); }}
                />
              </Suspense>
            );
          case "orders":
            return <OrdersPanel orders={orders.data} loading={orders.isLoading} failed={!!orders.error} status={filter} onStatus={setFilter} />;
          case "templates":
            return <Suspense fallback={<SectionFallback />}><TemplatesPanel /></Suspense>;
          case "assets":
            return <Suspense fallback={<SectionFallback />}><AssetsPanel /></Suspense>;
          case "prices":
            return <PriceSettingsPanel />;
          case "coupons":
            return <CouponsPanel />;
          case "home":
            return <HomeSectionsPanel />;
          case "launch":
            return (
              <Suspense fallback={<SectionFallback />}>
                <LaunchPanel />
              </Suspense>
            );
          case "suggestions":
            return (
              <Suspense fallback={<SectionFallback />}>
                <SuggestionsPanel />
              </Suspense>
            );
          case "diagnose":
            return (
              <Suspense fallback={<SectionFallback />}>
                <DiagnosePanel />
              </Suspense>
            );
        }
      }}
    </AdminShell>
  );
}
