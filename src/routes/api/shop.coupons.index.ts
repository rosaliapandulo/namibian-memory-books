import { createFileRoute } from "@tanstack/react-router";

async function load() {
  const [api, runtime] = await Promise.all([import("@/lib/shop/api.server"), import("@/lib/shop/runtime.server")]);
  return { api, deps: runtime.shopDeps() };
}

export const Route = createFileRoute("/api/shop/coupons/")({
  server: {
    handlers: {
      GET: async ({ request }) => (await load()).api.handleCoupons(request, (await load()).deps),
      PUT: async ({ request }) => (await load()).api.handleCoupons(request, (await load()).deps),
      DELETE: async ({ request }) => (await load()).api.handleCoupons(request, (await load()).deps),
    },
  },
});
