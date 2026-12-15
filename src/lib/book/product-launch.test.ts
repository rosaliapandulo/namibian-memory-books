import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderEditor } from "@/test/render-editor";
import { buildStudioFromProductChoice } from "./product-launch";
import {
  autofillStudio,
  migrateStudio,
  newStudioPage,
  syncLinenCover,
  syncLinenFromFront,
} from "./studio";
import { getLinenColour, LINEN_COLOURS, LINEN_SAMPLE_PHOTOS } from "./linen";
import { StudioCoverDisplay, StudioCoverView } from "@/components/book/StudioBook";
import { BookStudio } from "@/components/book/BookStudio";
import { OrderBookDialog } from "@/components/book/OrderBookDialog";
import { ClipartPicker } from "@/components/book/ClipartPicker";
import { DesignGallery } from "@/components/book/DesignGallery";

vi.mock("@/lib/book/template-catalog-client", () => ({
  useTemplateCatalog: () => ({ catalog: {}, ready: true }),
}));

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("nmb-editor-tips-done", "1");
});

afterEach(() => {
  cleanup();
});

describe("buildStudioFromProductChoice", () => {
  it.each(LINEN_COLOURS)(
    "builds linen-photo-book photo-window for %s colour without finish",
    (colour) => {
      const sample = LINEN_SAMPLE_PHOTOS[0]!;
      const design = buildStudioFromProductChoice({
        productSlug: "linen-photo-book",
        size: "square-20",
        finish: "gloss",
        linen: {
          colour,
          coverStyle: "photo-window",
          photoId: sample.id,
        },
        coverPhotoId: "photo-1",
      });

      expect(design.binding).toBe("hardcover");
      expect(design.coverStock).toBe("linen");
      expect(design.finish).toBeUndefined();
      expect(design.sizeId).toBe("square-20");
      expect(design.pages).toHaveLength(20);
      expect(design.linen?.colour).toBe(colour);
      expect(design.linen?.coverStyle).toBe("photo-window");
      expect(design.palette?.cover).toBe(getLinenColour(colour).clothBase);
      expect(design.front.style).toBe("linen");
      expect(design.front.imageId).toBe("photo-1");
    },
  );

  it("builds linen-photo-book foil-imprint with Gold/Silver foil, Name, Date and finish === undefined", () => {
    const gold = buildStudioFromProductChoice({
      productSlug: "linen-photo-book",
      size: "square-30",
      finish: "matte",
      linen: {
        colour: "white",
        coverStyle: "foil-imprint",
        foilColour: "gold",
        foilName: "Clara & Lukas",
        foilDate: "14 October 2026",
      },
      coverPhotoId: "ignored-photo",
    });

    expect(gold.coverStock).toBe("linen");
    expect(gold.finish).toBeUndefined();
    expect(gold.sizeId).toBe("square-30");
    expect(gold.front.style).toBe("minimal");
    expect(gold.front.imageId).toBeNull();
    expect(gold.front.title).toBe("Clara & Lukas");
    expect(gold.front.date).toBe("14 October 2026");
    expect(gold.linen?.foilColour).toBe("gold");

    const silver = buildStudioFromProductChoice({
      productSlug: "linen-photo-book",
      linen: {
        colour: "cream",
        coverStyle: "foil-imprint",
        foilColour: "silver",
        foilName: "Anna & Ben",
        foilDate: "2026",
      },
    });
    expect(silver.linen?.foilColour).toBe("silver");
    expect(silver.front.title).toBe("Anna & Ben");
    expect(silver.front.date).toBe("2026");
    expect(silver.finish).toBeUndefined();
  });

  it("builds photo-hardcover-book, softcover-photo-book and childrens-picture-book", () => {
    for (const finish of ["gloss", "matte"] as const) {
      const hardcover = buildStudioFromProductChoice({
        productSlug: "photo-hardcover-book",
        size: "square-30",
        finish,
      });
      expect(hardcover.binding).toBe("hardcover");
      expect(hardcover.coverStock).toBe("hardcover");
      expect(hardcover.finish).toBe(finish);
      expect(hardcover.sizeId).toBe("square-30");

      const softcover = buildStudioFromProductChoice({
        productSlug: "softcover-photo-book",
        size: "square-20",
        finish,
      });
      expect(softcover.binding).toBe("softcover");
      expect(softcover.coverStock).toBe("softcover");
      expect(softcover.finish).toBe(finish);
    }

    const kids = buildStudioFromProductChoice({
      productSlug: "childrens-picture-book",
      size: "a5-landscape",
      pages: 16,
      finish: "matte",
    });
    expect(kids.kind).toBe("children");
    expect(kids.sizeId).toBe("a5-landscape");
    expect(kids.pages).toHaveLength(16);
    expect(kids.finish).toBe("matte");
  });

  it("keeps foil-imprint front.imageId === null during autofillStudio and syncs front title/date", () => {
    const design = buildStudioFromProductChoice({
      productSlug: "linen-photo-book",
      linen: {
        colour: "black",
        coverStyle: "foil-imprint",
        foilColour: "gold",
        foilName: "Clara & Lukas",
        foilDate: "14 October 2026",
      },
    });

    const filled = autofillStudio(design, ["p1", "p2"]).design;
    expect(filled.front.imageId).toBeNull();
    expect(filled.pages[0]?.slots[0]?.imageId).toBe("p1");

    const editedFront = syncLinenFromFront({
      ...filled,
      front: { ...filled.front, title: "Updated Names", date: "15 October 2026" },
    });
    expect(editedFront.linen?.foilName).toBe("Updated Names");
    expect(editedFront.linen?.foilDate).toBe("15 October 2026");

    const syncedBack = syncLinenCover(editedFront, { foilName: "Final Names" });
    expect(syncedBack.front.title).toBe("Final Names");
    expect(syncedBack.finish).toBeUndefined();
  });
});

describe("Studio cover fidelity for Linen Hardcover", () => {
  it.each(LINEN_COLOURS)(
    "renders %s linen colour with foil-imprint on front and plain matching linen on back",
    (colour) => {
      const design = buildStudioFromProductChoice({
        productSlug: "linen-photo-book",
        linen: {
          colour,
          coverStyle: "foil-imprint",
          foilColour: colour === "white" || colour === "cream" ? "silver" : "gold",
          foilName: "Clara & Lukas",
          foilDate: "14 October 2026",
        },
      });

      const frontView = render(
        createElement(StudioCoverDisplay, {
          cover: design.front,
          images: {},
          binding: design.binding,
          coverStock: design.coverStock,
          linen: design.linen,
          palette: design.palette,
        }),
      );
      const frontCover = frontView.container.querySelector(".studio-cover")!;
      expect(frontCover).toHaveAttribute("data-linen-colour", colour);
      expect(frontCover).toHaveAttribute("data-linen-style", "foil-imprint");
      expect(frontCover).toHaveTextContent("Clara & Lukas");
      expect(frontCover).toHaveTextContent("14 October 2026");
      expect(frontCover.querySelector("img")).toBeNull();
      frontView.unmount();

      const backView = render(
        createElement(StudioCoverView, {
          cover: design.back,
          images: {},
          binding: design.binding,
          coverStock: design.coverStock,
          linen: design.linen,
          isBack: true,
          palette: design.palette,
        }),
      );
      const backCover = backView.container.querySelector(".studio-cover")!;
      expect(backCover).toHaveAttribute("data-linen-colour", colour);
      expect(backCover).not.toHaveAttribute("data-linen-style");
      expect(backCover).not.toHaveTextContent("Clara & Lukas");
      expect(backCover).not.toHaveTextContent("14 October 2026");
      expect(backCover.querySelector("img")).toBeNull();
    },
  );

  it("renders framed photo-window on front cover when linen.coverStyle is photo-window", () => {
    const design = buildStudioFromProductChoice({
      productSlug: "linen-photo-book",
      linen: { colour: "baby-blue", coverStyle: "photo-window" },
      coverPhotoId: "p1",
    });
    const { container } = render(
      createElement(StudioCoverView, {
        cover: design.front,
        images: { p1: { id: "p1", url: "/samples/dunes.jpg", width: 800, height: 800 } },
        binding: design.binding,
        coverStock: design.coverStock,
        linen: design.linen,
        palette: design.palette,
      }),
    );
    const cover = container.querySelector(".studio-cover")!;
    expect(cover).toHaveAttribute("data-linen-colour", "baby-blue");
    expect(cover).toHaveAttribute("data-linen-style", "photo-window");
    expect(cover.querySelector("img")).toHaveAttribute("src", "/samples/dunes.jpg");
  });
});

describe("Editor Linen controls, OrderBookDialog, ClipartPicker & DesignGallery", () => {
  it("shows Linen controls in BookStudio without Matte/Gloss finish leaks", () => {
    const design = buildStudioFromProductChoice({
      productSlug: "linen-photo-book",
      linen: {
        colour: "cream",
        coverStyle: "foil-imprint",
        foilColour: "gold",
        foilName: "Clara & Lukas",
        foilDate: "14 October 2026",
      },
    });
    const onChange = vi.fn();
    renderEditor(
      createElement(BookStudio, {
        design,
        photos: [],
        order: [],
        saveStatus: "",
        onChange,
        onOrderChange: () => undefined,
        onSave: async () => undefined,
        onBack: () => undefined,
        onDesigns: () => undefined,
        onOrder: () => undefined,
        shell: "classic",
      }),
    );

    expect(screen.getByText(/Linen hardcover · Cream · Foil imprint/)).toBeInTheDocument();
    expect(screen.queryByText(/Matte|Gloss/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Product" }));
    const colours = within(screen.getByRole("group", { name: "Linen colour" }));
    for (const label of ["Black", "Baby blue", "Baby pink", "White", "Cream", "Brown"]) {
      expect(colours.getByRole("button", { name: label })).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: "gloss" })).toBeNull();
    expect(screen.queryByRole("button", { name: "matte" })).toBeNull();

    fireEvent.click(colours.getByRole("button", { name: "Baby pink" }));
    const next = onChange.mock.calls.at(-1)?.[0];
    expect(next.linen.colour).toBe("baby-pink");
    expect(next.finish).toBeUndefined();

    fireEvent.change(screen.getByLabelText("Foil name"), { target: { value: "Nadia & Sam" } });
    const renamed = onChange.mock.calls.at(-1)?.[0];
    expect(renamed.linen.foilName).toBe("Nadia & Sam");
    expect(renamed.front.title).toBe("Nadia & Sam");
  });

  it("initializes linen and clears finish when switching from hardcover to linen in Product panel", () => {
    const design = {
      ...migrateStudio({ title: "My Trip", order: [], layouts: [] }),
      finish: "gloss" as const,
      pages: [newStudioPage("full"), newStudioPage("full")],
    };
    const onChange = vi.fn();
    renderEditor(
      createElement(BookStudio, {
        design,
        photos: [],
        order: [],
        saveStatus: "",
        onChange,
        onOrderChange: () => undefined,
        onSave: async () => undefined,
        onBack: () => undefined,
        onDesigns: () => undefined,
        shell: "classic",
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Product" }));
    fireEvent.click(screen.getByRole("button", { name: "Linen hardcover" }));
    const next = onChange.mock.calls.at(-1)?.[0];
    expect(next.coverStock).toBe("linen");
    expect(next.finish).toBeUndefined();
    expect(next.linen).toBeDefined();
  });

  it("omits Gloss/Matte finish in OrderBookDialog for linen books", () => {
    const design = buildStudioFromProductChoice({
      productSlug: "linen-photo-book",
      linen: {
        colour: "brown",
        coverStyle: "foil-imprint",
        foilColour: "silver",
        foilName: "Clara & Lukas",
        foilDate: "14 October 2026",
      },
    });
    renderEditor(
      createElement(OrderBookDialog, {
        open: true,
        onOpenChange: () => undefined,
        title: "Clara & Lukas",
        design,
        photos: [],
        onSaved: () => undefined,
      }),
    );
    const summary = screen.getByTestId("order-summary").textContent ?? "";
    expect(summary).toContain("Linen Hardcover");
    expect(summary).toContain("Brown");
    expect(summary).toContain("Silver Foil");
    expect(summary).not.toMatch(/Matte finish|Gloss finish/i);

    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(screen.queryByRole("group", { name: "Finish" })).toBeNull();
    expect(screen.queryByText("Finish")).toBeNull();
  });

  it("hides the memorial category button in ClipartPicker UI", () => {
    render(createElement(ClipartPicker, { onPick: () => undefined }));
    const group = screen.getByRole("group", { name: "Clip art categories" });
    expect(within(group).queryByRole("button", { name: "Memorial" })).toBeNull();
    expect(within(group).getByRole("button", { name: "Wedding" })).toBeInTheDocument();
  });

  it("selects a design in DesignGallery without rules-of-hooks errors", () => {
    const onUse = vi.fn();
    render(
      createElement(DesignGallery, {
        initialThemeId: "wedding",
        onUse,
        onBack: () => undefined,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Use Cream and gold wedding book/i }));
    expect(onUse).toHaveBeenCalledWith(expect.objectContaining({ id: "cream-gold-wedding" }));
  });
});
