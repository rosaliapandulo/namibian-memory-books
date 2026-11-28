import { createFileRoute } from "@tanstack/react-router";

async function load() {
  const [api, runtime] = await Promise.all([import("@/lib/shop/api.server"), import("@/lib/shop/runtime.server")]);
  return { api, deps: runtime.shopDeps() };
}

export const Route = createFileRoute("/api/shop/gift-cards/")({
  server: {
    handlers: {
      GET: async ({ request }) => (await load()).api.handleGiftCards(request, (await load()).deps),
      POST: async ({ request }) => (await load()).api.handleGiftCards(request, (await load()).deps),
      PATCH: async ({ request }) => (await load()).api.handleGiftCards(request, (await load()).deps),
    },
  },
});
