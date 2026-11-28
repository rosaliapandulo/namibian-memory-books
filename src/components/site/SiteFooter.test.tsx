import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async () => (await import("@/test/router-mock")).routerMock);
vi.mock("./ThemeToggle", () => ({ ThemeToggle: () => <button type="button">Theme switch</button> }));
const biz = vi.hoisted(() => ({
  contact: { configured: true, email: "hello@example.com", phone: "+264 81 000 0000", whatsapp: "", hours: "Mon to Fri, 8 to 5" },
}));
vi.mock("@/lib/business", () => ({ get CONTACT() { return biz.contact; }, ORDER_DEADLINES: [], LEGAL_REVIEWED: false }));

import { SiteFooter } from "./SiteFooter";

describe("SiteFooter", () => {
  beforeEach(() => {
    biz.contact = { configured: true, email: "hello@example.com", phone: "+264 81 000 0000", whatsapp: "", hours: "Mon to Fri, 8 to 5" };
  });

  it("has four calm columns", () => {
    render(<SiteFooter />);
    for (const name of ["Occasions", "Help", "Contact", "Legal"]) {
      expect(screen.getByRole("heading", { name })).toBeTruthy();
    }
  });

  it("shows the real contact details when configured", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "hello@example.com" }).getAttribute("href")).toBe("mailto:hello@example.com");
    expect(screen.getByRole("link", { name: "+264 81 000 0000" }).getAttribute("href")).toBe("tel:+264810000000");
    expect(screen.getByText("Mon to Fri, 8 to 5")).toBeTruthy();
  });

  it("shows no details when not configured, only the link to the contact page", () => {
    biz.contact = { configured: false, email: "hello@example.com", phone: "+264 81 000 0000", whatsapp: "", hours: "Mon to Fri" };
    render(<SiteFooter />);
    expect(document.body.textContent).not.toMatch(/hello@example\.com|\+264|Mon to Fri/);
    expect(screen.getByRole("heading", { name: "Contact" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Contact us" }).getAttribute("href")).toBe("/contact");
  });

  it("holds the dark and light switch", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("button", { name: "Theme switch" })).toBeTruthy();
  });

  it("ends with a closing line and does not repeat delivery claims", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("contentinfo").textContent).toMatch(/Namibian Memory Books/);
    expect(screen.getByRole("contentinfo").textContent).not.toMatch(/delivered nationwide/i);
    expect(screen.getByRole("contentinfo").textContent).not.toMatch(/—/);
  });
});
