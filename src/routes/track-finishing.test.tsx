import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TrackPage } from "./track";

const load = (finishing: boolean) => async () => ({ orderNumber: "PREVIEW-123456", status: "paid", totalCents: 1000, finishing });

describe("tracking page finishing line", () => {
  it("says the finishing service was asked for", async () => {
    render(<TrackPage order="PREVIEW-123456" token="ABCDEFGH2345" load={load(true)} />);
    await waitFor(() => expect(screen.getByTestId("track-finishing").textContent).toBe("Finishing service: yes"));
  });
  it("shows nothing about it otherwise", async () => {
    render(<TrackPage order="PREVIEW-123456" token="ABCDEFGH2345" load={load(false)} />);
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("PREVIEW-123456"));
    expect(screen.queryByTestId("track-finishing")).toBeNull();
  });
});
