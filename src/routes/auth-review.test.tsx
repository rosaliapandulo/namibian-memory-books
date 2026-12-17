import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { routerMock } from "@/test/router-mock";

const mocks = vi.hoisted(() => ({
  signUp: vi.fn(),
  reset: vi.fn(),
  update: vi.fn(),
  error: vi.fn(),
  success: vi.fn(),
  navigate: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({
  ...routerMock,
  useNavigate: () => mocks.navigate,
  createFileRoute: () => (options: unknown) => ({ options, useSearch: () => ({}) }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: {
    signUp: mocks.signUp, resetPasswordForEmail: mocks.reset, updateUser: mocks.update,
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
  } },
}));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: null, ready: true }), safeRedirect: () => "/" }));
vi.mock("@/components/auth/GoogleSignInButton", () => ({ GoogleSignInButton: () => null }));
vi.mock("sonner", () => ({ toast: { error: mocks.error, success: mocks.success } }));

import { Route as AuthRoute } from "./auth";
import { Route as ResetRoute } from "./reset-password";
const Auth = (AuthRoute as unknown as { options: { component: () => ReactElement } }).options.component;
const Reset = (ResetRoute as unknown as { options: { component: () => ReactElement } }).options.component;

beforeEach(() => { vi.clearAllMocks(); window.history.replaceState(null, "", "/"); });
afterEach(cleanup);

describe("account request failures", () => {
  it("re-enables account creation after a rejected request", async () => {
    mocks.signUp.mockRejectedValueOnce(new Error("offline"));
    render(<Auth />);
    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Test Person" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "person@example.test" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "example123" } });
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form")!);
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining("couldn't create")));
    expect(screen.getByRole("button", { name: "Create account" })).toBeEnabled();
  });

  it("re-enables the reset-link request after a rejected request", async () => {
    mocks.reset.mockRejectedValueOnce(new Error("offline"));
    render(<Auth />);
    fireEvent.click(screen.getByRole("button", { name: "Forgot your password?" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "person@example.test" } });
    fireEvent.submit(screen.getByRole("button", { name: "Send reset link" }).closest("form")!);
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining("couldn't send")));
    expect(screen.getByRole("button", { name: "Send reset link" })).toBeEnabled();
  });

  it("shows the confirmation after account creation succeeds", async () => {
    mocks.signUp.mockResolvedValueOnce({ data: { session: null }, error: null });
    render(<Auth />);
    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Test Person" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "person@example.test" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "example123" } });
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form")!);
    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument();
  });

  it("shows a returned reset-link error and allows retry", async () => {
    mocks.reset.mockResolvedValueOnce({ error: { message: "Try again later" } });
    render(<Auth />);
    fireEvent.click(screen.getByRole("button", { name: "Forgot your password?" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "person@example.test" } });
    fireEvent.submit(screen.getByRole("button", { name: "Send reset link" }).closest("form")!);
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith("Try again later"));
    expect(screen.getByRole("button", { name: "Send reset link" })).toBeEnabled();
  });

  it("re-enables saving after a rejected password update", async () => {
    mocks.update.mockRejectedValueOnce(new Error("offline"));
    window.history.replaceState(null, "", "/reset-password#type=recovery");
    render(<Reset />);
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "example123" } });
    fireEvent.submit(screen.getByRole("button", { name: "Save password" }).closest("form")!);
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining("couldn't update")));
    expect(screen.getByRole("button", { name: "Save password" })).toBeEnabled();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("navigates to books after a successful password update", async () => {
    mocks.update.mockResolvedValueOnce({ error: null });
    window.history.replaceState(null, "", "/reset-password#type=recovery");
    render(<Reset />);
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "example123" } });
    fireEvent.submit(screen.getByRole("button", { name: "Save password" }).closest("form")!);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/books" }));
    expect(mocks.success).toHaveBeenCalledWith("Password updated.");
  });
});
