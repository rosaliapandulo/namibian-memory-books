import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async () => (await import("@/test/router-mock")).routerMock);
const biz = vi.hoisted(() => ({ reviewed: false }));
vi.mock("@/lib/business", () => ({
  CONTACT: { configured: true },
  get LEGAL_REVIEWED() { return biz.reviewed; },
}));

import { LegalPage } from "./LegalPage";

afterEach(cleanup);
const sections = [{ title: "Who we are", body: <p>Text</p> }, { title: "Your photos", body: <p>More</p> }];

describe("LegalPage", () => {
  it("shows the draft notice as one calm line at the top of the content, not a banner", () => {
    biz.reviewed = false;
    const { container } = render(<LegalPage eyebrow="Terms" title="Terms of service" intro="Intro" sections={sections} />);
    const note = screen.getByRole("note");
    expect(note.tagName).toBe("P");
    expect(container.querySelector("article")!.firstElementChild).toBe(note);
    expect(note.className).not.toMatch(/\bborder\b|bg-|rounded|px-4|py-3/);
    expect(note.textContent).toMatch(/draft/i);
    expect(note.textContent).not.toContain("—");
  });
  it("hides the note once the business has reviewed the page", () => {
    biz.reviewed = true;
    render(<LegalPage eyebrow="Terms" title="Terms of service" intro="Intro" sections={sections} />);
    expect(screen.queryByRole("note")).toBeNull();
  });
  it("has one H1 and section headings without a numeral in the heading text", () => {
    biz.reviewed = true;
    render(<LegalPage eyebrow="Terms" title="Terms of service" intro="Intro" sections={sections} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 2, name: "Who we are" })).toBeInTheDocument();
  });
});
