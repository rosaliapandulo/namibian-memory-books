import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async () => (await import("@/test/router-mock")).routerMock);

import { booksViewState, DraftRow, EmptyState } from "./BooksList";

afterEach(cleanup);

describe("booksViewState", () => {
  it("is loading only while the account list is still loading and nothing is on this device", () => {
    expect(booksViewState({ loading: true, failed: false, projectCount: 0, hasDraft: false })).toBe("loading");
  });
  it("shows the empty state when there is no account book and no draft: this was the blank page", () => {
    expect(booksViewState({ loading: false, failed: false, projectCount: 0, hasDraft: false })).toBe("empty");
  });
  it("shows the list when there is a draft or an account book", () => {
    expect(booksViewState({ loading: false, failed: false, projectCount: 0, hasDraft: true })).toBe("list");
    expect(booksViewState({ loading: false, failed: false, projectCount: 2, hasDraft: false })).toBe("list");
  });
  it("keeps the draft visible when the account list fails to load", () => {
    expect(booksViewState({ loading: false, failed: true, projectCount: 0, hasDraft: true })).toBe("list");
    expect(booksViewState({ loading: false, failed: true, projectCount: 0, hasDraft: false })).toBe("error");
  });
  it("does not hold the page behind the spinner when a draft is already known", () => {
    expect(booksViewState({ loading: true, failed: false, projectCount: 0, hasDraft: true })).toBe("list");
  });
});

describe("EmptyState", () => {
  it("has a heading, one plain line and one button link", () => {
    const { container } = render(<EmptyState title="No books yet" body="Start one and it will be here." action={{ to: "/occasions", label: "Start your book" }} />);
    expect(screen.getByRole("heading", { level: 2, name: "No books yet" })).toBeInTheDocument();
    expect(screen.getByText("Start one and it will be here.")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Start your book" });
    expect(link.getAttribute("href")).toBe("/occasions");
    expect(container.textContent).not.toContain("—");
    expect(container.querySelectorAll("a")).toHaveLength(1);
  });
});

describe("DraftRow", () => {
  it("names the book on this device and links back into the editor", () => {
    render(<DraftRow title="Dune Walk" savedAt="2026-11-28T10:00:00.000Z" />);
    expect(screen.getByText("Dune Walk")).toBeInTheDocument();
    expect(screen.getByText(/on this device/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /continue editing/i }).getAttribute("href")).toBe("/create");
  });
});
