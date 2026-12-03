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
    expect(h1s[0]!.textContent).toBe("Your photos, beautifully bound.");
    expect(h1s[0]!.className).toContain("font-display");
    expect(h1s[0]!.className).not.toMatch(/uppercase|italic/);
  });

  it("shows the credited photo in a sample cover", () => {
    render(<Home />);
    const hero = document.querySelector("[data-hero]") as HTMLElement;
    const photo = hero.querySelector('[src="/samples/thumb/dunes.webp"]');
    expect(photo).not.toBeNull();
    expect(within(hero).getByText(/sample cover designs/i)).toBeTruthy();
  });

  it("offers one button and one text link in the hero, with the eyebrow", () => {
    render(<Home />);
    const hero = document.querySelector("[data-hero]") as HTMLElement;
    expect(within(hero).getByText("Personalised photo books")).toBeTruthy();
    const buttons = within(hero).getAllByRole("link");
    expect(buttons).toHaveLength(2);
    expect(within(hero).getByRole("link", { name: "Create a book" }).getAttribute("href")).toBe("/themes");
    const sample = within(hero).getByRole("link", { name: /flip through a sample/i });
    expect(sample.getAttribute("href")).toBe("#sample-book");
    expect(sample.className).not.toContain("bg-primary");
  });

  it("does not bring back a countdown or the order by line", () => {
    render(<Home />);
    expect(screen.queryByRole("timer")).toBeNull();
    expect(document.body.textContent).not.toMatch(/order by|days left/i);
  });

  it("keeps the four featured occasion destinations", () => {
    render(<Home />);
    const tiles = document.querySelectorAll("[data-occasion-tile]");
    expect(tiles).toHaveLength(4);
    tiles.forEach((tile) => {
      const occasion = OCCASIONS.find((item) => item.name === tile.querySelector("[data-occasion-name]")?.textContent);
      expect(occasion).toBeDefined();
      expect(tile.getAttribute("href")).toBe(`/occasions/${occasion!.id}`);
    });
  });

  it("keeps nothing visible only on hover", () => {
    const { container } = render(<Home />);
    expect(container.innerHTML).not.toMatch(/opacity-0/);
  });

  it("shows the process as a numbered list with descriptive step headings", () => {
    render(<Home />);
    const process = screen.getByRole("region", { name: "How it works" });
    const steps = within(within(process).getByRole("list")).getAllByRole("listitem");
    expect(steps.length).toBeGreaterThanOrEqual(3);
    expect(steps.length).toBeLessThanOrEqual(4);
    steps.forEach((s, i) => {
      expect(within(s).getByRole("heading", { level: 3 })).toBeTruthy();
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
