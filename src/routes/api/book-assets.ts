import { createFileRoute } from "@tanstack/react-router";

const handle = async ({ request }: { request: Request }) =>
  (await import("@/lib/book/asset-library.server")).handleBookAssets(request);

export const Route = createFileRoute("/api/book-assets")({
  server: { handlers: { GET: handle, POST: handle, PATCH: handle, DELETE: handle } },
});
