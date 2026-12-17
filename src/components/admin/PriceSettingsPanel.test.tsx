import { describe, expect, it } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { PriceSettingsPanel } from "./PriceSettingsPanel";
import { priceStore } from "@/lib/pricing/price-store";
import { EMPTY_PRICE_SETTINGS } from "@/lib/pricing/pricing-model";
import { unsavedGuard } from "@/lib/admin/unsaved-guard";

describe("PriceSettingsPanel", () => {
  it("focuses the safe choice and restores focus when clearing is cancelled", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<PriceSettingsPanel />);
    const clear = screen.getByRole("button", { name: /clear all prices/i });
    clear.focus();
    fireEvent.click(clear);
    const keep = screen.getByRole("button", { name: "Keep prices" });
    await waitFor(() => expect(keep).toHaveFocus());
    fireEvent.click(keep);
    await waitFor(() => expect(clear).toHaveFocus());
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
  it("says prices are saved in this browser only", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<PriceSettingsPanel />);
    expect(screen.getByText(/saved in this browser only for now/i)).toBeInTheDocument();
  });
  it("loads test prices, then clears them only after a confirm step", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<PriceSettingsPanel />);
    fireEvent.click(screen.getByRole("button", { name: /load the current test prices/i }));
    await waitFor(() => expect(priceStore.getSnapshot().sizes["square-20"]?.baseCents).toBe(45000));
    fireEvent.click(screen.getByRole("button", { name: /clear all prices/i }));
    expect(priceStore.getSnapshot().sizes["square-20"]?.baseCents).toBe(45000);
    fireEvent.click(screen.getByRole("button", { name: /yes, remove every price/i }));
    await waitFor(() => expect(priceStore.getSnapshot().sizes).toEqual({}));
  });
  it("saves a typed size price", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<PriceSettingsPanel />);
    fireEvent.change(screen.getByLabelText("Classic Square base price (N$)"), { target: { value: "500" } });
    fireEvent.click(screen.getByRole("button", { name: /save prices/i }));
    await waitFor(() => expect(priceStore.getSnapshot().sizes["square-20"]?.baseCents).toBe(50000));
  });
  it("uses real row headers, flags unsaved changes, warns, and undoes", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<PriceSettingsPanel />);
    expect(screen.getByRole("rowheader", { name: /^classic square 20 × 20 cm/i })).toBeInTheDocument();
    // the new page shapes and a children's book on the older sizes each have their own row, empty until the admin prices them
    for (const name of ["A5 Portrait, children's book", "A5 Landscape, children's book", "Small Square, children's book", "Classic Square, children's book", "Grand Square, children's book"]) {
      expect(screen.getByLabelText(`${name} base price (N$)`)).toHaveValue("");
      expect(screen.getByLabelText(`${name} extra per 10 pages (N$)`)).toHaveValue("");
    }
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Classic Square extra per 10 pages (N$)"), { target: { value: "60" } });
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
    expect(unsavedGuard.has("prices")).toBe(true);
    expect(screen.getByText(/does not count until a base price is set/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /undo last change/i }));
    expect(screen.getByLabelText("Classic Square extra per 10 pages (N$)")).toHaveValue("");
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
  });
  it("previews what a customer sees, using the typed numbers", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<PriceSettingsPanel />);
    const preview = screen.getByRole("complementary", { name: /what a customer sees/i });
    expect(within(preview).getByText(/no price shown to customers yet/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Classic Square base price (N$)"), { target: { value: "450" } });
    fireEvent.change(screen.getByLabelText("Softcover extra charge (N$)"), { target: { value: "0" } });
    fireEvent.change(screen.getByLabelText(/Courier delivery .* price/), { target: { value: "0" } });
    expect(within(preview).getByText("Sample total")).toBeInTheDocument();
    expect(within(preview).queryByText(/no price shown/i)).not.toBeInTheDocument();
  });
  it("saves the finishing service price, guards it as an unsaved change, and clears it when emptied", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<PriceSettingsPanel />);
    const box = screen.getByLabelText("Finishing service per book (N$)");
    expect(box).toHaveValue("");
    fireEvent.change(box, { target: { value: "250" } });
    expect(unsavedGuard.has("prices")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /save prices/i }));
    await waitFor(() => expect(priceStore.getSnapshot().finishingCents).toBe(25000));
    fireEvent.change(screen.getByLabelText("Finishing service per book (N$)"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /save prices/i }));
    await waitFor(() => expect(priceStore.getSnapshot().finishingCents).toBeUndefined());
  });
});
