import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async () => (await import("@/test/router-mock")).routerMock);
vi.mock("./ThemeToggle", () => ({ ThemeToggle: () => <button type="button">Theme switch</button> }));
vi.mock("./DisplayMenu", () => ({ DisplayMenu: () => <button type="button" aria-label="Display and accessibility" /> }));
vi.mock("./ShopBits", () => ({ PromoBar: () => <div>Promo</div> }));
const state = vi.hoisted(() => ({ user: null as null | { email: string }, count: 0 }));
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: state.user, ready: true }),
  useIsAdmin: () => ({ isAdmin: false }),
  useSignOut: () => () => {},
}));
vi.mock("@/lib/cart", () => ({
  useCart: () => ({ data: state.count ? [{ quantity: state.count }] : [] }),
}));

import { NAV_LINKS, SiteHeader } from "./SiteHeader";
import { DEFAULT_HOME_SECTIONS, homeSectionsStore } from "@/lib/site/home-sections";

describe("SiteHeader", () => {
  beforeEach(() => {
    state.user = null;
    state.count = 0;
    homeSectionsStore.set({ ...DEFAULT_HOME_SECTIONS, occasions: true });
  });

  it("hides the Occasions link by default, and shows it when the admin switch is on", () => {
    homeSectionsStore.set(DEFAULT_HOME_SECTIONS);
    const { unmount } = render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).queryByRole("link", { name: "Occasions" })).toBeNull();
    expect(within(nav).getByRole("link", { name: "Shop" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(within(screen.getByRole("dialog", { name: "Site menu" })).queryByRole("link", { name: "Occasions" })).toBeNull();
    unmount();
    homeSectionsStore.set({ ...DEFAULT_HOME_SECTIONS, occasions: true });
    render(<SiteHeader />);
    expect(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Occasions" })).toBeTruthy();
  });

  it("is a solid 72px bar with a hairline and no blur", () => {
    render(<SiteHeader />);
    const header = screen.getByRole("banner");
    expect(header.className).toContain("bg-background");
    expect(header.className).not.toMatch(/backdrop-blur|bg-background\//);
    expect(header.className).toContain("border-b");
    const bar = header.querySelector("[data-header-bar]")!;
    expect(bar.className).toContain("h-[72px]");
  });

  it("lists the nav in sentence case, in Jost 15px", () => {
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    for (const n of NAV_LINKS) {
      const link = within(nav).getByRole("link", { name: n.label });
      if (n.label !== "FAQ") expect(n.label).not.toBe(n.label.toUpperCase());
      expect(link.className).toContain("text-[15px]");
      expect(link.className).not.toContain("uppercase");
    }
  });

  it("gives the active link a 1px terracotta underline offset 6px", () => {
    render(<SiteHeader />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getAllByRole("link")[0]!.className).toMatch(/underline-offset-\[6px\]/);
  });

  it("has an outline Create a book button and the Goodness Bindery logo linking home", () => {
    render(<SiteHeader />);
    const create = screen.getAllByRole("link", { name: "Create a book" })[0]!;
    expect(create.className).toContain("border-input");
    expect(screen.getAllByRole("link", { name: /goodness bindery home/i })[0]!.querySelector("svg path")).not.toBeNull();
  });

  it("has the Display menu button next to Cart and keeps the footer theme switch out of the header", () => {
    render(<SiteHeader />);
    expect(screen.queryByRole("button", { name: "Theme switch" })).toBeNull();
    const menu = screen.getByRole("button", { name: "Display and accessibility" });
    const cart = screen.getByRole("link", { name: "Cart" });
    expect(menu.parentElement).toBe(cart.parentElement);
  });

  it("shows Cart with a count badge", () => {
    state.user = { email: "a@b.c" };
    state.count = 3;
    render(<SiteHeader />);
    const cart = screen.getByRole("link", { name: /cart, 3 items/i });
    expect(cart.getAttribute("href")).toBe("/cart");
    expect(within(cart).getByText("3")).toBeTruthy();
  });

  it("shows Cart without a badge when empty", () => {
    render(<SiteHeader />);
    const cart = screen.getByRole("link", { name: /cart/i });
    expect(cart.textContent).not.toMatch(/[0-9]/);
  });

  it("offers a 44px menu button on phones and Sign in when signed out", () => {
    render(<SiteHeader />);
    const menu = screen.getByRole("button", { name: "Open menu" });
    expect(menu.className).toContain("lg:hidden");
    expect(menu.className).toContain("h-[44px]");
    expect(menu.className).toContain("w-[44px]");
    expect(screen.getByRole("link", { name: "Sign in" })).toBeTruthy();
  });

  it("shows the account menu when signed in", () => {
    state.user = { email: "a@b.c" };
    render(<SiteHeader />);
    expect(screen.getByRole("button", { name: "Account menu" })).toBeTruthy();
  });

  it("names the tablet menu and closes it when a destination is activated", () => {
    render(<SiteHeader />);
    const trigger = screen.getByRole("button", { name: "Open menu" });
    for (const name of ["Goodness Bindery home", "Occasions"]) {
      fireEvent.click(trigger);
      const dialog = screen.getByRole("dialog", { name: "Site menu" });
      fireEvent.click(within(dialog).getByRole("navigation", { name: "Menu" }));
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      const link = within(dialog).getByRole("link", { name });
      link.addEventListener("click", event => event.preventDefault(), { once: true });
      fireEvent.click(link);
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    }
  });
});
