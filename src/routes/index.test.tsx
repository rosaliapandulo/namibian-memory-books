import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_HOME_SECTIONS, homeSectionsStore } from "@/lib/site/home-sections";

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver === "undefined") {
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  }
  if (typeof globalThis.ResizeObserver === "undefined") {
    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
  }
});

vi.mock("@tanstack/react-router", async () => ({
  ...(await import("@/test/router-mock")).routerMock,
  useNavigate: () => vi.fn(),
}));
import { Route } from "./index";

const Home = (Route as unknown as { options: { component: () => React.ReactElement } }).options
  .component;

describe("Home", () => {
  // The occasion tiles and the template library are optional (hidden until the admin switches them on).
  beforeEach(() => homeSectionsStore.set({ occasions: true, library: true }));
  afterEach(() => homeSectionsStore.reset());

  it("hides the occasion tiles and the template library by default, and drops the link to the tiles", () => {
    homeSectionsStore.set(DEFAULT_HOME_SECTIONS);
    render(<Home />);
    expect(document.getElementById("home-occasions")).toBeNull();
    expect(document.getElementById("template-library")).toBeNull();
    const index = screen.getByRole("navigation", { name: "Explore Goodness Bindery" });
    expect(within(index).queryByRole("link", { name: /Find your occasion/ })).toBeNull();
    expect(screen.getByRole("region", { name: "Find a book for your story" })).toBeTruthy();
  });

  it("shows each section on its own when the admin switches only that one on", () => {
    homeSectionsStore.set({ occasions: true, library: false });
    const first = render(<Home />);
    expect(document.getElementById("home-occasions")).not.toBeNull();
    expect(document.getElementById("template-library")).toBeNull();
    first.unmount();
    homeSectionsStore.set({ occasions: false, library: true });
    render(<Home />);
    expect(document.getElementById("home-occasions")).toBeNull();
    expect(document.getElementById("template-library")).not.toBeNull();
  });

  it("has exactly one H1, a real text node in sentence case", () => {
    render(<Home />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]!.textContent).toBe("Make a book worth keeping.");
    expect(h1s[0]!.className).toContain("font-display");
    expect(h1s[0]!.className).not.toMatch(/uppercase|italic/);
  });

  it("shows the approved linen illustration and links to that product's sample", () => {
    render(<Home />);
    const hero = document.querySelector("[data-hero]") as HTMLElement;
    expect(within(hero).getByText("The linen collection")).toBeTruthy();
    expect(
      within(hero)
        .getByRole("img", { name: /illustrated linen-style hardcover/i })
        .getAttribute("src"),
    ).toBe("/samples/linen-hardcover-concept.webp");
    const sample = within(hero).getByRole("link", { name: "Open the sample" });
    expect(sample.getAttribute("href")).toBe("/product/linen-photo-book");
    expect(sample.getAttribute("hash")).toBe("linen-sample");
    const browse = within(hero).getByRole("link", { name: "Browse books" });
    expect(browse.getAttribute("href")).toBe("#home-formats");
  });

  it("provides direct, visible paths into the sample, covers, and occasions", () => {
    render(<Home />);
    const index = screen.getByRole("navigation", { name: "Explore Goodness Bindery" });
    for (const [label, target] of [
      ["Look inside a book", "sample-book"],
      ["Compare covers", "home-formats"],
      ["Find your occasion", "home-occasions"],
    ] as const) {
      expect(within(index).getByRole("link", { name: label }).getAttribute("href")).toBe(
        "#" + target,
      );
      expect(document.getElementById(target)).not.toBeNull();
    }
  });

  it("preserves the homepage sample anchor and links size and finish to the same book", () => {
    render(<Home />);
    const sample = screen.getByRole("region", { name: "See what your book will look like" });
    expect(sample.id).toBe("sample-book");
    expect(
      within(sample).getByRole("link", { name: "Customise Linen Hardcover" }).getAttribute("href"),
    ).toBe("/product/linen-photo-book");
  });

  it("does not bring back a countdown or the order by line", () => {
    render(<Home />);
    expect(screen.queryByRole("timer")).toBeNull();
    expect(document.body.textContent).not.toMatch(/order by|days left/i);
  });

  it("separates format links from occasion links", () => {
    render(<Home />);
    const formats = screen.getByRole("region", { name: "Find a book for your story" });
    const occasions = screen.getByRole("region", { name: "Browse by occasion" });
    expect(
      screen
        .getByRole("region", { name: "See what your book will look like" })
        .compareDocumentPosition(formats) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      Array.from(formats.querySelectorAll("li a"), (link) => link.getAttribute("href")),
    ).toEqual([
      "/product/linen-photo-book",
      "/product/photo-hardcover-book",
      "/product/softcover-photo-book",
    ]);
    expect(
      Array.from(occasions.querySelectorAll("li a"), (link) => link.getAttribute("href")),
    ).toEqual([
      "/occasions/wedding",
      "/occasions/baby",
      "/occasions/birthday",
      "/occasions/graduation",
      "/occasions/travel",
      "/occasions/family",
    ]);
  });

  it("renders the optional template library at the bottom of the landing page with zero memorial", () => {
    render(<Home />);
    const library = document.getElementById("template-library");
    expect(library).not.toBeNull();
    expect(library?.textContent?.toLowerCase()).not.toContain("memorial");
    expect(document.body.textContent?.toLowerCase()).not.toContain("memorial");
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
