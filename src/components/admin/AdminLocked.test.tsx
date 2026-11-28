import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
vi.mock("@tanstack/react-router", async () => (await import("@/test/router-mock")).routerMock);
import { AdminLocked, ADMIN_LOCK_MESSAGE } from "./AdminLocked";

describe("AdminLocked", () => {
  it("says the admin is only on the host computer and offers a way home, nothing else", () => {
    render(<AdminLocked />);
    expect(ADMIN_LOCK_MESSAGE).toBe("The admin is available only on the computer that runs the site.");
    expect(screen.getByText(ADMIN_LOCK_MESSAGE)).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/");
    expect(screen.queryByRole("table")).toBeNull();
  });
});
