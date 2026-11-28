import { createFileRoute } from "@tanstack/react-router";

async function load() {
  const [api, runtime] = await Promise.all([import("@/lib/shop/api.server"), import("@/lib/shop/runtime.server")]);
  return { api, deps: runtime.shopDeps() };
}

export const Route = createFileRoute("/api/shop/coupons/check")({
  server: {
    handlers: {
      POST: async ({ request }) => (await load()).api.handleCouponCheck(request, (await load()).deps),
    },
  },
});
