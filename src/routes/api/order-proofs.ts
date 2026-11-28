import { createFileRoute } from "@tanstack/react-router";

async function load() {
  const [api, runtime] = await Promise.all([import("@/lib/order-proofs/api.server"), import("@/lib/order-proofs/runtime.server")]);
  return { api, deps: runtime.proofDeps() };
}

export const Route = createFileRoute("/api/order-proofs")({
  server: {
    handlers: {
      POST: async ({ request }) => { const { api, deps } = await load(); return api.handleUploadProof(request, deps); },
      GET: async ({ request }) => { const { api, deps } = await load(); return api.handleListProofs(request, deps); },
    },
  },
});
