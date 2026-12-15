import type { ReactElement } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PRODUCT_CHOICE_KEY, getShopProduct } from "@/lib/shop";
import { routerMock } from "@/test/router-mock";

const mockState = vi.hoisted(() => ({
  slug: "linen-photo-book",
  search: {} as { size?: string; finish?: string; sample?: true },
  navigate: vi.fn(),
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
    notFound: () => new Error("NOT_FOUND"),
    useNavigate: () => mockState.navigate,
    createFileRoute: () => (options: unknown) => ({
      options,
      useLoaderData: () => {
        const product = getShopProduct(mockState.slug);
        if (!product) throw new Error(`Missing test product: ${mockState.slug}`);
        return { product };
      },
      useSearch: () => mockState.search,
    }),
    default: actual,
  };
});

vi.mock("@/lib/book/local-draft", () => ({
  loadPendingProductPhoto: vi.fn(async () => null),
  savePendingProductPhoto: vi.fn(async () => undefined),
  clearPendingProductPhoto: vi.fn(async () => undefined),
}));

import { Route } from "./product.$slug";

const ProductPage = (Route as unknown as { options: { component: () => ReactElement } }).options
  .component;

function renderProduct(slug: string, search: { size?: string; finish?: string } = {}) {
  mockState.slug = slug;
  mockState.search = search;
  return render(<ProductPage />);
}

beforeEach(() => {
  localStorage.clear();
  mockState.navigate.mockReset();
  mockState.slug = "linen-photo-book";
  mockState.search = {};
});

afterEach(() => {
  cleanup();
});

describe("Linen Hardcover product customisation (/product/linen-photo-book)", () => {
  it("omits Gloss/Matte finish controls and finish text from Your selection", () => {
    renderProduct("linen-photo-book");

    expect(screen.queryByRole("radiogroup", { name: "Finish" })).toBeNull();
    expect(screen.queryByRole("radio", { name: "Gloss" })).toBeNull();
    expect(screen.queryByRole("radio", { name: "Matte" })).toBeNull();

    const selectionHeading = screen.getByText("Your selection");
    const selectionBox = selectionHeading.parentElement!;
    expect(selectionBox.textContent).toContain("Linen Hardcover");
    expect(selectionBox.textContent).not.toMatch(/gloss|matte/i);
  });

  it("offers both Classic Square and Grand Square sizes", () => {
    renderProduct("linen-photo-book");

    const sizeGroup = screen.getByRole("radiogroup", { name: "Size" });
    const classic = within(sizeGroup).getByRole("radio", { name: /Classic Square/i });
    const grand = within(sizeGroup).getByRole("radio", { name: /Grand Square/i });
    expect(classic).toHaveAttribute("aria-checked", "true");
    expect(grand).toHaveAttribute("aria-checked", "false");

    fireEvent.click(grand);
    expect(grand).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Your selection").parentElement!.textContent).toContain("Grand Square");
  });

  it("offers exact 6 linen colours without ordinary blue and updates the live LinenHardcoverPreview immediately", () => {
    renderProduct("linen-photo-book");

    const colourGroup = screen.getByRole("radiogroup", { name: "Linen colour" });
    const radios = within(colourGroup).getAllByRole("radio");
    expect(radios).toHaveLength(6);

    const expectedNames = ["Black", "Baby blue", "Baby pink", "White", "Cream", "Brown"];
    for (const name of expectedNames) {
      expect(within(colourGroup).getByRole("radio", { name })).toBeInTheDocument();
    }
    expect(within(colourGroup).queryByRole("radio", { name: "Blue" })).toBeNull();

    const preview = document.querySelector("[data-linen-preview]")!;
    const expectedIds = [
      ["Black", "black"],
      ["Baby blue", "baby-blue"],
      ["Baby pink", "baby-pink"],
      ["White", "white"],
      ["Cream", "cream"],
      ["Brown", "brown"],
    ] as const;

    for (const [label, id] of expectedIds) {
      const radio = within(colourGroup).getByRole("radio", { name: label });
      fireEvent.click(radio);
      expect(radio).toHaveAttribute("aria-checked", "true");
      expect(preview).toHaveAttribute("data-linen-colour", id);
      expect(preview.getAttribute("aria-label")).toContain(`${label} linen hardcover`);
      expect(screen.getByText("Your selection").parentElement!.textContent).toContain(
        `${label} linen`,
      );
    }
  });

  it("supports mutually exclusive Photo window vs Foil imprint with live Gold/Silver foil preview and required Name/Date validation", () => {
    renderProduct("linen-photo-book");

    expect(screen.getByRole("group", { name: "Sample window photographs" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Upload your own photo/i)).toBeInTheDocument();

    const styleGroup = screen.getByRole("radiogroup", { name: "Cover style" });
    const foilRadio = within(styleGroup).getByRole("radio", { name: /Foil imprint/i });
    const photoRadio = within(styleGroup).getByRole("radio", { name: /Photo window/i });

    fireEvent.click(foilRadio);
    expect(foilRadio).toHaveAttribute("aria-checked", "true");
    expect(photoRadio).toHaveAttribute("aria-checked", "false");

    // Photo-window controls are hidden/replaced in Foil imprint mode
    expect(screen.queryByRole("group", { name: "Sample window photographs" })).toBeNull();
    expect(screen.queryByLabelText(/Upload your own photo/i)).toBeNull();

    // Default Gold Foil example with Name & Date
    const foilGroup = screen.getByRole("radiogroup", { name: "Foil colour" });
    const goldRadio = within(foilGroup).getByRole("radio", { name: "Gold Foil" });
    const silverRadio = within(foilGroup).getByRole("radio", { name: "Silver Foil" });
    expect(goldRadio).toHaveAttribute("aria-checked", "true");

    const nameInput = screen.getByLabelText(/Name/i) as HTMLInputElement;
    const dateInput = screen.getByLabelText(/Date/i) as HTMLInputElement;
    expect(nameInput.value).toBe("Clara & Lukas");
    expect(dateInput.value).toBe("14 October 2026");

    const preview = document.querySelector("[data-linen-preview]")!;
    expect(preview).toHaveAttribute("data-cover-style", "foil-imprint");
    expect(preview).toHaveAttribute("data-foil-colour", "gold");
    expect(preview.textContent).toContain("Clara & Lukas");
    expect(preview.textContent).toContain("14 October 2026");

    // Switch to Silver Foil & update Name/Date
    fireEvent.click(silverRadio);
    expect(silverRadio).toHaveAttribute("aria-checked", "true");
    expect(preview).toHaveAttribute("data-foil-colour", "silver");
    expect(preview.getAttribute("aria-label")).toContain("Silver Foil");

    fireEvent.change(nameInput, { target: { value: "Nadia & Sam" } });
    fireEvent.change(dateInput, { target: { value: "22 August 2026" } });
    expect(preview.textContent).toContain("Nadia & Sam");
    expect(preview.textContent).toContain("22 August 2026");

    // Clearing Name prevents navigation and surfaces accessible alert
    fireEvent.change(nameInput, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Start this book" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      /Enter both a name and a date for your foil imprint/i,
    );
    expect(mockState.navigate).not.toHaveBeenCalled();

    // Clearing Date also triggers validation alert
    fireEvent.change(nameInput, { target: { value: "Nadia & Sam" } });
    fireEvent.change(dateInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Start this book" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      /Enter both a name and a date for your foil imprint/i,
    );
    expect(mockState.navigate).not.toHaveBeenCalled();

    // Valid Foil imprint submits directly to /create without finish
    fireEvent.change(dateInput, { target: { value: "22 August 2026" } });
    fireEvent.click(within(colourGroup()).getByRole("radio", { name: "Baby blue" }));
    fireEvent.click(screen.getByRole("button", { name: "Start this book" }));

    const stored = JSON.parse(localStorage.getItem(PRODUCT_CHOICE_KEY) ?? "{}") as Record<
      string,
      unknown
    >;
    expect(stored["product"]).toBe("linen-photo-book");
    expect(stored["cover"]).toBe("linen");
    expect("finish" in stored).toBe(false);
    expect(stored["linen"]).toMatchObject({
      colour: "baby-blue",
      coverStyle: "foil-imprint",
      foilColour: "silver",
      foilName: "Nadia & Sam",
      foilDate: "22 August 2026",
      photoId: null,
    });

    expect(mockState.navigate).toHaveBeenCalledTimes(1);
    const navArg = mockState.navigate.mock.calls[0]![0] as {
      to: string;
      search: Record<string, unknown>;
    };
    expect(navArg.to).toBe("/create");
    expect(navArg.to).not.toBe("/themes");
    expect(navArg.search["product"]).toBe("linen-photo-book");
    expect(navArg.search["fresh"]).toBe(true);
    expect("finish" in navArg.search).toBe(false);
  });

  it("ignores stale stored finish on Linen Hardcover and navigates directly to /create in Photo window mode", () => {
    localStorage.setItem(
      PRODUCT_CHOICE_KEY,
      JSON.stringify({
        product: "photo-hardcover-book",
        cover: "hardcover",
        size: "square-30",
        finish: "gloss",
      }),
    );

    renderProduct("linen-photo-book");
    expect(screen.getByText("Your selection").parentElement!.textContent).not.toMatch(
      /gloss|matte/i,
    );

    fireEvent.click(screen.getByRole("button", { name: "Start this book" }));
    const stored = JSON.parse(localStorage.getItem(PRODUCT_CHOICE_KEY) ?? "{}") as Record<
      string,
      unknown
    >;
    expect("finish" in stored).toBe(false);
    expect(mockState.navigate).toHaveBeenCalledWith({
      to: "/create",
      search: {
        product: "linen-photo-book",
        fresh: true,
        size: "square-30",
      },
    });
  });
});

function colourGroup() {
  return screen.getByRole("radiogroup", { name: "Linen colour" });
}

describe.each([
  {
    slug: "photo-hardcover-book",
    coverAttr: "hardcover",
    coverLabel: "Photo Hardcover",
  },
  {
    slug: "softcover-photo-book",
    coverAttr: "softcover",
    coverLabel: "Softcover",
  },
])("Gloss vs Matte customisation ($slug)", ({ slug, coverAttr, coverLabel }) => {
  it("updates live CoverFinishPreview, Your selection, and side-by-side comparison, then navigates directly to /create with finish", () => {
    renderProduct(slug);

    const finishGroup = screen.getByRole("radiogroup", { name: "Finish" });
    const matteRadio = within(finishGroup).getByRole("radio", { name: "Matte" });
    const glossRadio = within(finishGroup).getByRole("radio", { name: "Gloss" });
    expect(matteRadio).toHaveAttribute("aria-checked", "true");
    expect(glossRadio).toHaveAttribute("aria-checked", "false");

    const liveSection = screen.getByRole("region", { name: "Live cover finish preview" });
    const livePreview = liveSection.querySelector("[data-cover-finish-preview]")!;
    expect(livePreview).toHaveAttribute("data-cover", coverAttr);
    expect(livePreview).toHaveAttribute("data-finish", "matte");
    expect(livePreview).toHaveAttribute("aria-label", `${coverLabel} in Matte finish`);

    const comparison = screen.getByRole("region", { name: "Compare Gloss and Matte finishes" });
    const comparedPreviews = comparison.querySelectorAll("[data-cover-finish-preview]");
    expect(comparedPreviews).toHaveLength(2);
    expect(comparedPreviews[0]).toHaveAttribute("data-cover", coverAttr);
    expect(comparedPreviews[0]).toHaveAttribute("data-finish", "gloss");
    expect(comparedPreviews[1]).toHaveAttribute("data-cover", coverAttr);
    expect(comparedPreviews[1]).toHaveAttribute("data-finish", "matte");

    fireEvent.click(glossRadio);
    expect(glossRadio).toHaveAttribute("aria-checked", "true");
    expect(livePreview).toHaveAttribute("data-finish", "gloss");
    expect(livePreview).toHaveAttribute("aria-label", `${coverLabel} in Gloss finish`);
    expect(screen.getByText("Your selection").parentElement!.textContent).toContain("Gloss");

    fireEvent.click(screen.getByRole("button", { name: "Start this book" }));
    const stored = JSON.parse(localStorage.getItem(PRODUCT_CHOICE_KEY) ?? "{}") as Record<
      string,
      unknown
    >;
    expect(stored["product"]).toBe(slug);
    expect(stored["finish"]).toBe("gloss");

    expect(mockState.navigate).toHaveBeenCalledTimes(1);
    const navArg = mockState.navigate.mock.calls[0]![0] as {
      to: string;
      search: Record<string, unknown>;
    };
    expect(navArg.to).toBe("/create");
    expect(navArg.to).not.toBe("/themes");
    expect(navArg.search).toMatchObject({
      product: slug,
      fresh: true,
      finish: "gloss",
    });
  });
});
