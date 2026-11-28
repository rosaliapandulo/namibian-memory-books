import { createFileRoute } from "@tanstack/react-router";

async function load() {
  const [api, runtime] = await Promise.all([import("@/lib/order-proofs/api.server"), import("@/lib/order-proofs/runtime.server")]);
  return { api, deps: runtime.proofDeps() };
}

export const Route = createFileRoute("/api/order-proofs/$id")({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => { const { api, deps } = await load(); return api.handleSetProofStatus(request, params.id, deps); },
    },
  },
});
