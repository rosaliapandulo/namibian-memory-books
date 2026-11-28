import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import DiagnosePanel from "./DiagnosePanel";
import { priceStore } from "@/lib/pricing/price-store";
import { EMPTY_PRICE_SETTINGS } from "@/lib/pricing/pricing-model";

const h = vi.hoisted(() => ({ bypass: false, user: { email: "boss@example.com" } as { email: string } | null, isAdmin: true, hostIsLocal: true }));
vi.mock("@/lib/dev-auth", () => ({ get AUTH_BYPASS() { return h.bypass; }, PREVIEW_USER: {} }));
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: h.user, session: null, ready: true }),
  useIsAdmin: () => ({ isAdmin: h.isAdmin, loading: false }),
  useHostIsLocal: () => h.hostIsLocal,
}));

describe("DiagnosePanel", () => {
  beforeEach(async () => {
    h.bypass = false; h.user = { email: "boss@example.com" }; h.isAdmin = true; h.hostIsLocal = true;
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
  });

  it("shows the account, its role and the sign-in mode", () => {
    render(<DiagnosePanel />);
    expect(screen.getByText("boss@example.com")).toBeInTheDocument();
    expect(screen.getByTestId("diagnose-roles")).toHaveTextContent(/admin/i);
    expect(screen.getByTestId("diagnose-signin-mode")).toHaveTextContent(/sign-in is on/i);
  });
  it("lists routes as Open or Blocked with reasons", () => {
    h.isAdmin = false;
    render(<DiagnosePanel />);
    const row = screen.getByRole("row", { name: /administration/i });
    expect(within(row).getByText("Blocked")).toBeInTheDocument();
    expect(within(row).getByText(/needs the admin role/i)).toBeInTheDocument();
    expect(within(screen.getByRole("row", { name: /my books/i })).getByText("Open")).toBeInTheDocument();
  });
  it("explains preview mode", () => {
    h.bypass = true; h.isAdmin = false;
    render(<DiagnosePanel />);
    expect(screen.getByTestId("diagnose-signin-mode")).toHaveTextContent(/preview mode is on/i);
    expect(screen.getByText(/open in preview mode only/i)).toBeInTheDocument();
  });
  it("preview mode on a public link: the admin row is blocked with the host-computer reason", () => {
    h.bypass = true; h.isAdmin = false; h.hostIsLocal = false;
    render(<DiagnosePanel />);
    const row = screen.getByRole("row", { name: /administration/i });
    expect(within(row).getByText("Blocked")).toBeInTheDocument();
    expect(within(row).getByText("Preview mode: admin only on the host computer")).toBeInTheDocument();
  });
  it("says when no prices are set", () => {
    render(<DiagnosePanel />);
    expect(screen.getByText(/no prices set, so no prices show anywhere/i)).toBeInTheDocument();
  });
  it("shows the launch list, build mode and the roles note, without secrets", () => {
    render(<DiagnosePanel />);
    expect(screen.getByText(/bank details for eft entered/i)).toBeInTheDocument();
    expect(screen.getByTestId("diagnose-build")).toBeInTheDocument();
    expect(screen.getByText(/roles are set in the database\. ask the developer to add or remove the admin role\./i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/token|secret|api[_ ]?key|service[_ ]role/i);
  });
  it("reports storage in plain words", async () => {
    Object.defineProperty(navigator, "storage", {
      configurable: true,
      value: { persisted: async () => true, estimate: async () => ({ usage: 1048576, quota: 104857600 }) },
    });
    render(<DiagnosePanel />);
    expect(await screen.findByText(/kept safe from automatic clean-up/i)).toBeInTheDocument();
  });
});
