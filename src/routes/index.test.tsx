import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OCCASIONS } from "@/lib/occasions";

vi.mock("@tanstack/react-router", async () => (await import("@/test/router-mock")).routerMock);
vi.mock("@/components/site/SampleBook", () => ({ SampleBook: () => <section id="sample-book"><h2>Flip through a sample</h2></section> }));
vi.mock("@/lib/pricing/price-store", () => ({
  usePriceSettings: () => ({ sizes: {}, covers: {}, delivery: {}, bulkTiers: [], coupons: [], giftCardAmountsCents: [] }),
  usePricesShown: () => false,
}));

import { Route } from "./index";

const Home = (Route as unknown as { options: { component: () => React.ReactElement } }).options.component;

describe("Home", () => {
  it("has exactly one H1, a real text node in sentence case", () => {
    render(<Home />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]!.textContent).toBe("Your photos, in a printed book.");
    expect(h1s[0]!.className).toContain("font-display");
    expect(h1s[0]!.className).not.toMatch(/uppercase|italic/);
  });

  it("colours only the words printed book", () => {
    render(<Home />);
    const h1 = screen.getByRole("heading", { level: 1 });
    const coloured = h1.querySelectorAll("[class*='text-accent-on-ink']");
    expect(coloured).toHaveLength(1);
    expect(coloured[0]!.textContent).toBe("printed book");
    expect(h1.querySelector("em, i")).toBeNull();
  });

  it("sets the hero photo with a size and top priority", () => {
    render(<Home />);
    const img = document.querySelector("[data-hero] img")!;
    expect(img.getAttribute("width")).toBeTruthy();
    expect(img.getAttribute("height")).toBeTruthy();
    expect(img.getAttribute("fetchpriority")).toBe("high");
    expect(img.getAttribute("alt")).toBeTruthy();
  });

  it("offers one button and one text link in the hero, with the eyebrow", () => {
    render(<Home />);
    const hero = document.querySelector("[data-hero]") as HTMLElement;
    expect(within(hero).getByText("Printed in Namibia")).toBeTruthy();
    const buttons = within(hero).getAllByRole("link");
    expect(buttons).toHaveLength(2);
    expect(within(hero).getByRole("link", { name: "Shop photo books" }).className).toContain("bg-primary");
    const sample = within(hero).getByRole("link", { name: /flip through a sample/i });
    expect(sample.getAttribute("href")).toBe("#sample-book");
    expect(sample.className).not.toContain("bg-primary");
  });

  it("does not bring back a countdown or the order by line", () => {
    render(<Home />);
    expect(screen.queryByRole("timer")).toBeNull();
    expect(document.body.textContent).not.toMatch(/order by|days left/i);
  });

  it("shows four occasion tiles, each one link with a sized 4:5 photo and a serif name", () => {
    render(<Home />);
    const tiles = document.querySelectorAll("[data-occasion-tile]");
    expect(tiles).toHaveLength(4);
    tiles.forEach((tile) => {
      expect(tile.tagName).toBe("A");
      expect(tile.getAttribute("href")).toMatch(/^\/occasions\/[a-z]+$/);
      const img = tile.querySelector("img")!;
      expect(img.getAttribute("width")).toBeTruthy();
      expect(img.getAttribute("height")).toBeTruthy();
      expect(img.parentElement!.className).toContain("aspect-[4/5]");
      expect(img.parentElement!.className).toContain("rounded-[4px]");
      expect(img.parentElement!.className).not.toMatch(/shadow|border/);
      const name = tile.querySelector("[data-occasion-name]")!;
      expect(name.className).toContain("font-display");
      expect(OCCASIONS.some((o) => o.name === name.textContent)).toBe(true);
    });
  });

  it("keeps nothing visible only on hover", () => {
    const { container } = render(<Home />);
    expect(container.innerHTML).not.toMatch(/opacity-0/);
  });

  it("shows the steps as plain numbers over hairlines, with no icons", () => {
    render(<Home />);
    const steps = document.querySelectorAll("[data-step]");
    expect(steps.length).toBeGreaterThanOrEqual(3);
    expect(steps.length).toBeLessThanOrEqual(4);
    steps.forEach((s, i) => {
      expect(s.className).toContain("border-t");
      expect(s.className).not.toMatch(/shadow|rounded/);
      expect(s.querySelector("svg")).toBeNull();
      expect(s.textContent).toContain(String(i + 1).padStart(2, "0"));
    });
  });

  it("uses one rhythm: sections 96px apart on desktop and 64px on phones", () => {
    render(<Home />);
    const sections = document.querySelectorAll("[data-section]");
    expect(sections.length).toBeGreaterThanOrEqual(3);
    sections.forEach((s) => expect(s.className).toContain("py-8 md:py-12"));
  });
});
