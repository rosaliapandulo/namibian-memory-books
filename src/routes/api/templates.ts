import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/templates")({
  server: {
    handlers: {
      GET: async ({ request }) => (await import("@/lib/book/template-catalog.server")).handleTemplateCatalog(request),
      PUT: async ({ request }) => (await import("@/lib/book/template-catalog.server")).handleTemplateCatalog(request),
    },
  },
});
