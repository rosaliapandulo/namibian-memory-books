import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

import { DeliveryStrip, upcomingDeadlines } from "./DeliveryStrip";

const deadlines = [
  { label: "Christmas", service: "Courier", orderBy: "2026-12-10" },
  { label: "Easter", service: "Courier", orderBy: "2026-03-01" },
];

describe("DeliveryStrip", () => {
  it("shows nothing when there are no order dates", () => {
    const { container } = render(<DeliveryStrip deadlines={[]} today="2026-11-28" />);
    expect(container.innerHTML).toBe("");
  });

  it("shows nothing when every date has passed", () => {
    const { container } = render(<DeliveryStrip deadlines={deadlines} today="2026-12-11" />);
    expect(container.innerHTML).toBe("");
  });

  it("shows the strip and delivery link when a date is still ahead", () => {
    render(<DeliveryStrip deadlines={deadlines} today="2026-11-28" />);
    expect(screen.getByText(/arrives before the big day/i)).toBeTruthy();
    expect(screen.getByRole("link", { name: /view delivery dates/i }).getAttribute("href")).toBe("/delivery");
  });

  it("keeps only upcoming entries", () => {
    expect(upcomingDeadlines(deadlines, "2026-11-28").map((d) => d.label)).toEqual(["Christmas"]);
  });
});
