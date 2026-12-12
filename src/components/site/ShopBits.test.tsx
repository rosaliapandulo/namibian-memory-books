import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { testPriceSettings } from "@/lib/pricing/price-display";
import { EMPTY_PRICE_SETTINGS } from "@/lib/pricing/pricing-model";
import { getShopProduct } from "@/lib/shop";

vi.mock("@tanstack/react-router", async () => (await import("@/test/router-mock")).routerMock);
const prices = vi.hoisted(() => ({ settings: null as unknown }));
vi.mock("@/lib/pricing/price-store", () => ({
  usePriceSettings: () => prices.settings,
  usePricesShown: () =>
    Object.values((prices.settings as { sizes: Record<string, { baseCents?: number }> }).sizes).some((s) => typeof s.baseCents === "number"),
}));

import { ProductCard, PromoBar } from "./ShopBits";

const product = getShopProduct("photo-hardcover-book")!;

describe("ProductCard", () => {
  beforeEach(() => {
    prices.settings = testPriceSettings();
  });

  it("is one link around the whole card", () => {
    const { container } = render(<ProductCard product={product} />);
    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute("href")).toBe(`/product/${product.slug}`);
    expect(links[0]!.querySelector("img")).not.toBeNull();
  });

  it("reserves a 4:5 photo with a size and loads it lazily", () => {
    const { container } = render(<ProductCard product={product} />);
    const img = container.querySelector("img")!;
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(img.getAttribute("width")).toBe("800");
    expect(img.getAttribute("height")).toBe("1000");
    expect(img.parentElement!.className).toContain("aspect-[4/5]");
    expect(img.parentElement!.className).toContain("bg-paper");
    expect(img.parentElement!).toHaveClass("rounded-xl");
  });

  it("sets the title in Cormorant and keeps nothing hidden until hover", () => {
    const { container } = render(<ProductCard product={product} />);
    const title = screen.getByRole("heading", { name: product.name });
    expect(title.className).toContain("font-display");
    expect(title.className).toContain("text-[22px]");
    expect(screen.queryByText(/view book/i)).toBeNull();
    expect(container.innerHTML).not.toMatch(/opacity-0/);
  });

  it("shows the price line only when prices are set", () => {
    const { rerender } = render(<ProductCard product={product} />);
    expect(screen.getByText(/^From /)).toBeTruthy();
    prices.settings = EMPTY_PRICE_SETTINGS;
    rerender(<ProductCard product={product} />);
    expect(screen.queryByText(/^From /)).toBeNull();
  });

  it("sets the price in Jost with tabular figures", () => {
    render(<ProductCard product={product} />);
    expect(screen.getByText(/^From /).className).toContain("tabular-nums");
  });
});

describe("PromoBar", () => {
  it("says only the real message, once", () => {
    render(<PromoBar />);
    expect(screen.getAllByText(/design online for free/i).length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/delivered nationwide/i);
  });
});
