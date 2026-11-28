import { createFileRoute } from "@tanstack/react-router";

async function load() {
  const [api, runtime] = await Promise.all([import("@/lib/shop/api.server"), import("@/lib/shop/runtime.server")]);
  return { api, deps: runtime.shopDeps() };
}

export const Route = createFileRoute("/api/shop/prices")({
  server: {
    handlers: {
      GET: async ({ request }) => (await load()).api.handleGetPrices(request, (await load()).deps),
      PUT: async ({ request }) => (await load()).api.handlePutPrices(request, (await load()).deps),
    },
  },
});
