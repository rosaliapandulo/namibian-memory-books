import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CouponsPanel } from "./CouponsPanel";
import { PriceSettingsPanel } from "./PriceSettingsPanel";
import { priceStore } from "@/lib/pricing/price-store";
import { EMPTY_PRICE_SETTINGS } from "@/lib/pricing/pricing-model";

describe("admin action hierarchy: only the main action of a view is blue", () => {
  it("Coupons: Add coupon is blue, the other actions stay neutral", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<CouponsPanel />);
    expect(screen.getByRole("button", { name: /add coupon/i }).className).toMatch(/bg-cta/);
    expect(screen.getByRole("button", { name: /generate gift card/i }).className).not.toMatch(/bg-cta/);
  });
  it("Prices: Save prices is blue", async () => {
    await priceStore.update(() => EMPTY_PRICE_SETTINGS);
    render(<PriceSettingsPanel />);
    const save = screen.getAllByRole("button", { name: "Save prices" }).find((b) => !b.hasAttribute("disabled"));
    expect(save?.className).toMatch(/bg-cta/);
  });
  it("Order drawer: moving the order on is blue", () => {
    const src = readFileSync(path.resolve(__dirname, "OrderDrawer.tsx"), "utf8");
    expect(src).toMatch(/className=\{`\$\{ctaBtn\} w-full/);
  });
});
