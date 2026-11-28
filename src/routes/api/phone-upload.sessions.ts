import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/phone-upload/sessions")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const [{ handleCreateSession }, { getPhoneUploadStore }] = await Promise.all([
          import("@/lib/phone-upload/api.server"),
          import("@/lib/phone-upload/runtime.server"),
        ]);
        return handleCreateSession(request, { store: getPhoneUploadStore() });
      },
    },
  },
});
