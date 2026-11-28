import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/phone-upload/$code/photos/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const [{ handleGetPhoto }, { getPhoneUploadStore }] = await Promise.all([
          import("@/lib/phone-upload/api.server"),
          import("@/lib/phone-upload/runtime.server"),
        ]);
        return handleGetPhoto(params.code, params.id, { store: getPhoneUploadStore() });
      },
    },
  },
});
