import { createFileRoute } from "@tanstack/react-router";

async function load() {
  const [api, runtime] = await Promise.all([
    import("@/lib/phone-upload/api.server"),
    import("@/lib/phone-upload/runtime.server"),
  ]);
  return { api, deps: { store: runtime.getPhoneUploadStore() } };
}

export const Route = createFileRoute("/api/phone-upload/$code/photos")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const { api, deps } = await load();
        return api.handleUploadPhoto(request, params.code, deps);
      },
      GET: async ({ request, params }) => {
        const { api, deps } = await load();
        return api.handleListPhotos(request, params.code, deps);
      },
    },
  },
});
