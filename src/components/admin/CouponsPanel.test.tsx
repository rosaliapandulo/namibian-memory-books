import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { CouponsPanel } from "./CouponsPanel";
import { priceStore } from "@/lib/pricing/price-store";
import { EMPTY_PRICE_SETTINGS } from "@/lib/pricing/pricing-model";

describe("CouponsPanel", () => {
  it("shows friendly empty states and the saved-here note", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<CouponsPanel />);
    expect(screen.getByText("No coupons yet. Add one below.")).toBeInTheDocument();
    expect(screen.getByText("No gift cards yet. Add one below.")).toBeInTheDocument();
    expect(screen.getByText(/saved in this browser only for now/i)).toBeInTheDocument();
    expect(screen.getByText(/redemption will be checked on the server/i)).toBeInTheDocument();
  });
  it("explains a bad coupon in plain words and adds a good one with a status pill", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<CouponsPanel />);
    fireEvent.click(screen.getByRole("button", { name: /add coupon/i }));
    expect(screen.getAllByRole("alert").map((a) => a.textContent).join(" ")).toMatch(/Type a code/);
    fireEvent.change(screen.getByLabelText("New coupon code"), { target: { value: "spring" } });
    fireEvent.change(screen.getByLabelText("New coupon value"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: /add coupon/i }));
    await waitFor(() => expect(priceStore.getSnapshot().coupons[0]).toMatchObject({ code: "SPRING", kind: "percent", value: 10 }));
    expect(await screen.findByText("Active")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /turn off spring/i }));
    expect(await screen.findByText("Off")).toBeInTheDocument();
  });
  it("generates a gift card and copies its code", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<CouponsPanel />);
    fireEvent.change(screen.getByLabelText("Gift card amount (N$)"), { target: { value: "200" } });
    fireEvent.click(screen.getByRole("button", { name: /generate gift card/i }));
    await waitFor(() => expect(priceStore.getSnapshot().giftCards?.[0]).toMatchObject({ balanceCents: 20000 }));
    expect(priceStore.getSnapshot().giftCards?.[0]?.code).toMatch(/^NMB-/);
    fireEvent.click(await screen.findByRole("button", { name: /^copy nmb-/i }));
    expect(await screen.findByText("Copied")).toBeInTheDocument();
    expect(writeText).toHaveBeenCalled();
  });
});
