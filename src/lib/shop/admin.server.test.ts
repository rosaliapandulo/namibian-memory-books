import { describe, expect, it } from "vitest";
import { PREVIEW_ADMIN_ID, previewAdminFor } from "./admin.server";

const ON = { DEV: true, VITE_DISABLE_AUTH: "true" };
const local = () => new Request("http://localhost:8080/api/shop/prices");
const tunnel = () => new Request("http://localhost:8080/api/shop/prices", { headers: { host: "localhost:8080", "x-forwarded-for": "1.2.3.4" } });
const publicHost = () => new Request("https://peso-backup-tipped.ngrok-free.dev/api/shop/prices", { headers: { "x-forwarded-for": "1.2.3.4" } });

describe("previewAdminFor", () => {
  it("preview off: nobody is admin here", () => {
    expect(previewAdminFor(local(), { DEV: true })).toBe("not-preview");
    expect(previewAdminFor(local(), { MODE: "production", VITE_DISABLE_AUTH: "true" })).toBe("not-preview");
  });
  it("preview on and a genuinely local request: admin", () => {
    expect(previewAdminFor(local(), ON)).toBe("admin");
    expect(previewAdminFor(local(), { MODE: "demo", VITE_DISABLE_AUTH: "true" })).toBe("admin");
  });
  it("preview on through a tunnel or a public host: refused, even with Host set to localhost", () => {
    expect(previewAdminFor(tunnel(), ON)).toBe("remote");
    expect(previewAdminFor(publicHost(), ON)).toBe("remote");
  });
  it("exports the preview admin id", () => expect(PREVIEW_ADMIN_ID).toMatch(/^0+$|^0{8}-/));
});
