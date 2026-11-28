import { createFileRoute } from "@tanstack/react-router";

async function run(request: Request) {
  const [api, runtime] = await Promise.all([import("@/lib/suggestions/api.server"), import("@/lib/suggestions/runtime.server")]);
  return api.handleSuggestions(request, runtime.suggestionDeps());
}

export const Route = createFileRoute("/api/suggestions")({
  server: {
    handlers: {
      GET: ({ request }) => run(request),
      POST: ({ request }) => run(request),
      PATCH: ({ request }) => run(request),
    },
  },
});
