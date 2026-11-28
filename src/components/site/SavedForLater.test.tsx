import { describe, expect, it } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import { SavedForLater } from "./SavedForLater";
import { priceStore } from "@/lib/pricing/price-store";
import { EMPTY_PRICE_SETTINGS } from "@/lib/pricing/pricing-model";
import { testPriceSettings } from "@/lib/pricing/price-display";

const item = { projectId: "p1", title: "Trip", size: "square-20", cover: "softcover", pages: 20, quantity: 2 } as never;

describe("SavedForLater prices", () => {
  it("shows no price until the admin sets one, then the line total", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    const { container } = render(<SavedForLater items={[item]} busyId={null} onMove={() => {}} onDrop={() => {}} />);
    await act(async () => { await Promise.resolve(); });
    expect(container.textContent).not.toMatch(/N\$/);
    await act(async () => { await priceStore.update(() => testPriceSettings()); });
    await waitFor(() => expect(screen.getByText("N$ 900")).toBeInTheDocument());
  });
});
