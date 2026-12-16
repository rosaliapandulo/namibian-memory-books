import { createFileRoute } from "@tanstack/react-router";

async function load() {
  const [api, runtime] = await Promise.all([import("@/lib/shop/api.server"), import("@/lib/shop/runtime.server")]);
  return { api, deps: runtime.shopDeps() };
}

export const Route = createFileRoute("/api/site/home-sections")({
  server: {
    handlers: {
      GET: async ({ request }) => { const { api, deps } = await load(); return api.handleGetHomeSections(request, deps); },
      PUT: async ({ request }) => { const { api, deps } = await load(); return api.handlePutHomeSections(request, deps); },
    },
  },
});
