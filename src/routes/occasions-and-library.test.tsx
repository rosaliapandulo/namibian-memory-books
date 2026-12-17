import type { ReactElement } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { OCCASIONS } from "@/lib/occasions";
import { BOOK_THEMES } from "@/lib/book/themes";
import { routerMock } from "@/test/router-mock";
import { homeSectionsStore } from "@/lib/site/home-sections";

const EXPECTED_OCCASIONS = [
  "Weddings & Anniversaries",
  "Baby’s First Year",
  "Birthdays",
  "Graduation & Achievements",
  "Travel & Adventures",
  "Family & Everyday Moments",
] as const;

const mockState = vi.hoisted(() => ({
  navigate: vi.fn(),
  themesSearch: {} as { occasion?: string; style?: string },
  occasionLoaderData: { occasionId: "travel" },
}));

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

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...routerMock,
    notFound: () => {
      const error = new Error("NOT_FOUND") as Error & { isNotFound?: boolean };
      error.isNotFound = true;
      return error;
    },
    useNavigate: () => mockState.navigate,
    useRouter: () => ({ invalidate: vi.fn(), navigate: mockState.navigate }),
    createFileRoute: () => (options: unknown) => ({
      options,
      useSearch: () => mockState.themesSearch,
      useLoaderData: () => mockState.occasionLoaderData,
    }),
    default: actual,
  };
});

vi.mock("@/lib/book/template-catalog-client", () => ({
  useTemplateCatalog: () => ({ catalog: {}, ready: true }),
}));

vi.mock("@/lib/book/local-draft", () => ({
  loadLocalDraft: vi.fn(async () => null),
  startNewDraft: vi.fn(async () => undefined),
}));

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: null, session: null, ready: true }),
  useIsAdmin: () => ({ isAdmin: false, loading: false }),
  useSignOut: () => vi.fn(),
}));

vi.mock("@/lib/cart", () => ({
  useCart: () => ({ data: [] }),
}));

import { Route as HomeRoute } from "./index";
import { Route as ShopRoute } from "./shop";
import { Route as OccasionsIndexRoute } from "./occasions.index";
import { Route as OccasionDetailRoute } from "./occasions.$slug";
import { Route as ThemesRoute } from "./themes";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

const Home = (HomeRoute as unknown as { options: { component: () => ReactElement } }).options
  .component;
const Shop = (ShopRoute as unknown as { options: { component: () => ReactElement } }).options
  .component;
const OccasionsPage = (
  OccasionsIndexRoute as unknown as { options: { component: () => ReactElement } }
).options.component;
const ThemePicker = (ThemesRoute as unknown as { options: { component: () => ReactElement } })
  .options.component;
const OccasionPage = (
  OccasionDetailRoute as unknown as { options: { component: () => ReactElement } }
).options.component;
const occasionDetailLoader = (
  OccasionDetailRoute as unknown as {
    options: { loader: (ctx: { params: { slug: string } }) => unknown };
  }
).options.loader;

beforeEach(() => {
  homeSectionsStore.set({ occasions: true, library: true }); // optional home sections, switched on for these checks
  localStorage.clear();
  mockState.navigate.mockReset();
  mockState.themesSearch = {};
  mockState.occasionLoaderData = { occasionId: "travel" };
});

afterEach(() => {
  cleanup();
  homeSectionsStore.reset();
});

function assertNoMemorial(container: HTMLElement, label: string) {
  const html = container.innerHTML;
  const text = container.textContent ?? "";
  expect(text, `${label} text should exclude Memorials & Family Heritage`).not.toMatch(
    /Memorials\s*&\s*Family Heritage/i,
  );
  expect(text.toLowerCase(), `${label} text should exclude memorial`).not.toContain("memorial");
  expect(html.toLowerCase(), `${label} html should exclude memorial`).not.toContain("memorial");
}

describe("Occasion standardisation and Memorial removal", () => {
  it("excludes Memorials & Family Heritage and memorial from OCCASIONS and BOOK_THEMES, keeping exact 6 occasions", () => {
    expect(OCCASIONS.map((o) => o.name)).toEqual([...EXPECTED_OCCASIONS]);
    expect(BOOK_THEMES.map((t) => t.name)).toEqual([...EXPECTED_OCCASIONS]);
    expect(JSON.stringify(OCCASIONS).toLowerCase()).not.toContain("memorial");
    expect(JSON.stringify(BOOK_THEMES).toLowerCase()).not.toContain("memorial");
  });

  it("triggers notFound() for /occasions/memorial loader and resolves valid occasions", () => {
    expect(() => occasionDetailLoader({ params: { slug: "memorial" } })).toThrow(/NOT_FOUND/);
    expect(occasionDetailLoader({ params: { slug: "wedding" } })).toEqual({
      occasionId: "wedding",
    });
  });

  it("renders all 6 exact occasion categories without memorial across /, /shop, /occasions, /themes, SiteHeader, and SiteFooter", () => {
    const home = render(<Home />);
    assertNoMemorial(home.container, "/");
    const homeOccasions = document.getElementById("home-occasions")!;
    for (const name of EXPECTED_OCCASIONS) {
      expect(within(homeOccasions).getByText(name)).toBeInTheDocument();
    }
    home.unmount();

    const shop = render(<Shop />);
    assertNoMemorial(shop.container, "/shop");
    const shopOccasions = document.getElementById("shop-occasions")!;
    for (const name of EXPECTED_OCCASIONS) {
      expect(within(shopOccasions).getByText(name)).toBeInTheDocument();
    }
    shop.unmount();

    const occasions = render(<OccasionsPage />);
    assertNoMemorial(occasions.container, "/occasions");
    for (const name of EXPECTED_OCCASIONS) {
      expect(within(occasions.container).getByRole("heading", { name })).toBeInTheDocument();
    }
    occasions.unmount();

    const themes = render(<ThemePicker />);
    assertNoMemorial(themes.container, "/themes");
    const occasionSelect = within(themes.container).getByLabelText("Occasion") as HTMLSelectElement;
    const optionLabels = Array.from(occasionSelect.options).map((o) => o.textContent);
    expect(optionLabels).toEqual(["All occasions", ...EXPECTED_OCCASIONS]);
    themes.unmount();

    const header = render(<SiteHeader />);
    assertNoMemorial(header.container, "SiteHeader");
    header.unmount();

    const footer = render(<SiteFooter />);
    assertNoMemorial(footer.container, "SiteFooter");
    for (const name of EXPECTED_OCCASIONS) {
      expect(within(footer.container).getByRole("link", { name })).toBeInTheDocument();
    }
    footer.unmount();
  });
});

describe("Bottom-of-page Template Library and 3-image ProductImageCarousel", () => {
  it("places Template Library at the bottom of / beneath main shopping content with working Occasion & Style filters and preview dialog", async () => {
    render(<Home />);

    const formats = document.getElementById("home-formats")!;
    const occasions = document.getElementById("home-occasions")!;
    const library = document.getElementById("template-library")!;

    expect(
      formats.compareDocumentPosition(library) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      occasions.compareDocumentPosition(library) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(library.querySelector("h1")).toBeNull();
    expect(within(library).getByRole("heading", { level: 2 })).toHaveTextContent(
      "Give your photos a place to start",
    );

    // Filter by Occasion and Style
    const occasionSelect = within(library).getByLabelText("Occasion") as HTMLSelectElement;
    const styleSelect = within(library).getByLabelText("Style") as HTMLSelectElement;

    expect(within(library).getByText("16 designs")).toBeInTheDocument();

    fireEvent.change(occasionSelect, { target: { value: "wedding" } });
    expect(within(library).getByText("3 designs")).toBeInTheDocument();
    expect(
      within(library).getByRole("button", { name: "Remove occasion: Weddings & Anniversaries" }),
    ).toBeInTheDocument();

    fireEvent.change(styleSelect, { target: { value: "linen" } });
    expect(within(library).getByText("1 design")).toBeInTheDocument();
    expect(
      within(library).getByRole("button", { name: "Remove style: Linen look" }),
    ).toBeInTheDocument();

    // Remove style filter via chip and open TemplateFlipDialog preview
    fireEvent.click(within(library).getByRole("button", { name: "Remove style: Linen look" }));
    expect(within(library).getByText("3 designs")).toBeInTheDocument();

    const previewButton = within(library).getByRole("button", {
      name: /Preview layout: Cream and gold wedding book/i,
    });
    fireEvent.click(previewButton);

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Design preview")).toBeInTheDocument();
    expect(
      within(dialog).getByRole("heading", { name: "Cream and gold wedding book" }),
    ).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: /Use this design/i })).toBeInTheDocument();
  });

  it("switches 3-image ProductImageCarousel slides cleanly in both directions via arrows and pagination dots", () => {
    render(<Home />);

    const formats = screen.getByRole("region", { name: "Find a book for your story" });
    const linenCard = within(formats)
      .getByRole("heading", { name: "Linen Hardcover" })
      .closest("li")!;

    const prevBtn = within(linenCard).getByRole("button", {
      name: "Previous Linen Hardcover image",
    });
    const nextBtn = within(linenCard).getByRole("button", {
      name: "Next Linen Hardcover image",
    });
    const dot1 = within(linenCard).getByRole("button", {
      name: "Show Linen Hardcover image 1: Closed front view",
    });
    const dot2 = within(linenCard).getByRole("button", {
      name: "Show Linen Hardcover image 2: Open spread",
    });
    const dot3 = within(linenCard).getByRole("button", {
      name: "Show Linen Hardcover image 3: Lying flat & spine",
    });

    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();
    expect(dot1).toHaveAttribute("aria-pressed", "true");
    expect(within(linenCard).getByText("Closed front view · 1 of 3")).toBeInTheDocument();

    // Forward via Next arrow
    fireEvent.click(nextBtn);
    expect(dot2).toHaveAttribute("aria-pressed", "true");
    expect(prevBtn).not.toBeDisabled();
    expect(within(linenCard).getByText("Open spread · 2 of 3")).toBeInTheDocument();

    // Jump to slide 3 via pagination dot
    fireEvent.click(dot3);
    expect(dot3).toHaveAttribute("aria-pressed", "true");
    expect(nextBtn).toBeDisabled();
    expect(within(linenCard).getByText("Lying flat & spine · 3 of 3")).toBeInTheDocument();

    // Backward via Previous arrow
    fireEvent.click(prevBtn);
    expect(dot2).toHaveAttribute("aria-pressed", "true");
    expect(nextBtn).not.toBeDisabled();
    expect(within(linenCard).getByText("Open spread · 2 of 3")).toBeInTheDocument();

    // Back to slide 1 via dot
    fireEvent.click(dot1);
    expect(dot1).toHaveAttribute("aria-pressed", "true");
    expect(prevBtn).toBeDisabled();
    expect(within(linenCard).getByText("Closed front view · 1 of 3")).toBeInTheDocument();
  });
});

describe("Unified realistic covers and edition carry-over across Occasion & Template Library", () => {
  const OriginalIO = globalThis.IntersectionObserver;

  beforeEach(() => {
    class ImmediateIO {
      private cb: IntersectionObserverCallback;
      constructor(cb: IntersectionObserverCallback) {
        this.cb = cb;
      }
      observe(target: Element) {
        this.cb(
          [{ isIntersecting: true, target } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    vi.stubGlobal("IntersectionObserver", ImmediateIO);
  });

  afterEach(() => {
    vi.stubGlobal("IntersectionObserver", OriginalIO);
  });

  function expectRealisticCardCover(scope: HTMLElement) {
    const book3d = scope.querySelector('.studio-book-3d[data-material-binding="hardcover"]');
    expect(book3d).not.toBeNull();
    expect(book3d!.querySelector(".studio-book-pages")).not.toBeNull();
    expect(book3d!.querySelector(".studio-book-hinge")).not.toBeNull();
    expect(book3d!.querySelector(".studio-book-sheen")).not.toBeNull();
    const cover = book3d!.querySelector(".studio-cover");
    expect(cover).not.toBeNull();
    expect(cover!.classList.contains("studio-style-minimal")).toBe(false);
    expect(cover!.querySelector(":scope > .z-10 svg")).toBeNull();
    const img = cover!.querySelector(".studio-cover-photo img") as HTMLImageElement | null;
    expect(img).not.toBeNull();
    expect(img!.getAttribute("src")).toBeTruthy();
    return { cover: cover!, img: img! };
  }

  it("renders realistic photography covers without CoverArtPicker and with bg-ink in /themes, opening /create cleanly", () => {
    mockState.themesSearch = { occasion: "wedding" };
    const { container, unmount } = render(<ThemePicker />);
    expect(container.querySelector("[data-apple-surface]")).not.toBeNull();
    expect(screen.queryByRole("group", { name: /cover art/i })).toBeNull();

    const weddingCard = screen
      .getByRole("heading", { name: "Cream and gold wedding book" })
      .closest("article")!;
    expect(weddingCard).toHaveAttribute("data-apple-surface");
    expectRealisticCardCover(weddingCard);

    const useBtn = within(weddingCard).getByRole("button", { name: "Use this design" });
    expect(useBtn.className).toContain("bg-ink");
    fireEvent.click(useBtn);
    expect(mockState.navigate).toHaveBeenCalledWith({
      to: "/create",
      search: {
        occasion: "wedding",
        template: "cream-gold-wedding",
        fresh: true,
      },
    });
    unmount();

    mockState.themesSearch = { occasion: "baby" };
    render(<ThemePicker />);
    const storyCard = screen
      .getByRole("heading", { name: "Children's story book" })
      .closest("article")!;
    expect(screen.queryByRole("group", { name: /cover art/i })).toBeNull();
    expectRealisticCardCover(storyCard);
    expect(storyCard.textContent).not.toMatch(/AI-generated pictures/i);

    const storyUseBtn = within(storyCard).getByRole("button", { name: "Use this design" });
    expect(storyUseBtn.className).toContain("bg-ink");
    fireEvent.click(storyUseBtn);
    expect(mockState.navigate).toHaveBeenCalledWith({
      to: "/create",
      search: {
        occasion: "baby",
        template: "childrens-story-book",
        fresh: true,
      },
    });
  });

  it("renders realistic photography covers with cover choices and without PinStar on /occasions/$slug", () => {
    mockState.occasionLoaderData = { occasionId: "travel" };
    const { container } = render(<OccasionPage />);
    expect(container.querySelector("[data-apple-surface]")).not.toBeNull();
    expect(screen.getByRole("group", { name: /cover art/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Pin .* cover/i })).toBeNull();

    const centerBook = container.querySelector(
      '.design-carousel-cover[data-position="0"]',
    ) as HTMLElement;
    expect(centerBook).not.toBeNull();
    expectRealisticCardCover(centerBook);

    const useButton = screen.getByRole("button", { name: "Use Dune red travel book" });
    expect(useButton.className).toContain("bg-ink");
    fireEvent.click(screen.getByRole("button", { name: "Rock arch" }));
    expect(screen.getByRole("button", { name: "Rock arch" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(useButton);
    expect(mockState.navigate).toHaveBeenCalledWith({
      to: "/create",
      search: {
        occasion: "travel",
        template: "dune-red-travel~ed:spitzkoppe",
      },
    });
  });
});
