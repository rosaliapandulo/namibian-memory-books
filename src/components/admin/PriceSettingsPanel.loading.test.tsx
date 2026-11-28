import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useSyncExternalStore } from "react";
import { unsavedGuard } from "@/lib/admin/unsaved-guard";
import { EMPTY_PRICE_SETTINGS, type PriceSettings } from "@/lib/pricing/pricing-model";

/** A stand-in for the shop price store whose load we can hold back and release, like a slow server. */
const fake = vi.hoisted(() => {
  type State = { status: "loading" | "ready" | "failed"; settings: unknown };
  let state: State = { status: "loading", settings: null };
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(next: Partial<State>) { state = { ...state, ...next }; listeners.forEach((l) => l()); },
    subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
    retry: vi.fn(),
    update: vi.fn(async () => ({ saved: true })),
  };
});

vi.mock("@/lib/pricing/price-store", async (original) => {
  const actual = await original<typeof import("@/lib/pricing/price-store")>();
  return {
    ...actual,
    priceStore: { ...actual.priceStore, update: fake.update, getSnapshot: () => fake.get().settings },
    usePriceSettings: () => useSyncExternalStore(fake.subscribe, fake.get, fake.get).settings as PriceSettings,
    usePriceLoad: () => ({ status: useSyncExternalStore(fake.subscribe, fake.get, fake.get).status, retry: fake.retry }),
  };
});

import { PriceSettingsPanel } from "./PriceSettingsPanel";

const saved: PriceSettings = { ...EMPTY_PRICE_SETTINGS, sizes: { "square-20": { baseCents: 24900, extraPer10PagesCents: 2500 } } };
const reload = () => { fake.set({ status: "loading", settings: EMPTY_PRICE_SETTINGS }); };

afterEach(() => { cleanup(); unsavedGuard.reset(); fake.update.mockClear(); fake.retry.mockClear(); });

describe("PriceSettingsPanel on a direct load", () => {
  it("shows a loading state, no editable boxes, a disabled Save, and is not dirty while the saved prices load", () => {
    reload();
    render(<PriceSettingsPanel />);
    expect(screen.getByText(/loading saved prices/i)).toBeInTheDocument();
    expect(screen.queryByLabelText("Classic Square base price (N$)")).not.toBeInTheDocument();
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    expect(unsavedGuard.has("prices")).toBe(false);
    expect(screen.getByRole("button", { name: /save prices/i })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /save prices/i }));
    expect(fake.update).not.toHaveBeenCalled();
  });

  it("when the load finishes the form shows the saved price and is not dirty", () => {
    reload();
    render(<PriceSettingsPanel />);
    act(() => fake.set({ status: "ready", settings: saved }));
    expect(screen.queryByText(/loading saved prices/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Classic Square base price (N$)")).toHaveValue("249");
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    expect(unsavedGuard.has("prices")).toBe(false);
    expect(screen.getByRole("button", { name: /save prices/i })).toBeEnabled();
  });

  it("a failed load shows a retry message, no Save button, and no form", () => {
    reload();
    render(<PriceSettingsPanel />);
    act(() => fake.set({ status: "failed" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/could not load the saved prices/i);
    expect(screen.queryByRole("button", { name: /save prices/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Classic Square base price (N$)")).not.toBeInTheDocument();
    expect(unsavedGuard.has("prices")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(fake.retry).toHaveBeenCalledTimes(1);
  });

  it("newer saved prices arriving after the form opened replace untouched boxes, and are not shown as unsaved", () => {
    fake.set({ status: "ready", settings: EMPTY_PRICE_SETTINGS });
    render(<PriceSettingsPanel />);
    act(() => fake.set({ settings: saved }));
    expect(screen.getByLabelText("Classic Square base price (N$)")).toHaveValue("249");
    expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
  });

  it("does not overwrite boxes the admin has already typed in when newer prices arrive", () => {
    fake.set({ status: "ready", settings: EMPTY_PRICE_SETTINGS });
    render(<PriceSettingsPanel />);
    fireEvent.change(screen.getByLabelText("Classic Square base price (N$)"), { target: { value: "500" } });
    act(() => fake.set({ settings: saved }));
    expect(screen.getByLabelText("Classic Square base price (N$)")).toHaveValue("500");
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
  });

  it("Clear all prices asks the store for the explicit allowEmpty write", async () => {
    fake.set({ status: "ready", settings: saved });
    render(<PriceSettingsPanel />);
    fireEvent.click(screen.getByRole("button", { name: /clear all prices/i }));
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /yes, remove every price/i })); });
    expect(fake.update).toHaveBeenCalledWith(expect.any(Function), { allowEmpty: true });
  });
});
