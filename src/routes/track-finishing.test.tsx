import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TrackPage } from "./track";

const load = (finishing: boolean) => async () => ({ orderNumber: "PREVIEW-123456", status: "paid", totalCents: 1000, finishing });

describe("tracking page finishing line", () => {
  it("ignores an older lookup when a newer refresh completes first", async () => {
    let resolveOld!: (value: null) => void;
    const old = new Promise<null>((resolve) => { resolveOld = resolve; });
    const request = vi.fn().mockReturnValueOnce(old).mockResolvedValueOnce({ orderNumber: "PREVIEW-123456", status: "paid", totalCents: 1000 });
    render(<TrackPage order="PREVIEW-123456" token="ABCDEFGH2345" load={request} />);
    fireEvent.focus(window);
    expect(await screen.findByRole("heading", { name: /PREVIEW-123456/ })).toBeInTheDocument();
    await act(async () => { resolveOld(null); await old; });
    expect(screen.getByRole("heading", { name: /PREVIEW-123456/ })).toBeInTheDocument();
  });

  it("offers a retry when loading fails instead of saying the order is missing", async () => {
    const request = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ orderNumber: "PREVIEW-123456", status: "paid", totalCents: 1000 });
    render(<TrackPage order="PREVIEW-123456" token="ABCDEFGH2345" load={request} />);
    expect(await screen.findByRole("heading", { name: "We could not load your order" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: /PREVIEW-123456/ })).toBeInTheDocument();
    expect(request).toHaveBeenCalledTimes(2);
  });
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
