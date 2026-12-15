import fs from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { DesignGallery } from "./DesignGallery";

class FakePointerEvent extends MouseEvent {
  pointerId: number;
  pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 0;
    this.pointerType = init.pointerType ?? "mouse";
  }
}

beforeAll(() => {
  if (typeof globalThis.PointerEvent === "undefined") {
    vi.stubGlobal("PointerEvent", FakePointerEvent);
  }
});
import {
  coverEditionsFor,
  getDesignTemplate,
  selectCoverDesign,
  templateLinkId,
} from "@/lib/book/design-templates";
import { migrateStudio } from "@/lib/book/studio";
import { catalogTemplate } from "@/lib/book/template-catalog";

vi.mock("@/lib/book/template-catalog-client", () => ({
  useTemplateCatalog: () => ({ catalog: {}, ready: true }),
}));

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset["motion"];
});

function assertRealisticBook(container: HTMLElement) {
  const book3d = container.querySelector('.studio-book-3d[data-material-binding="hardcover"]');
  expect(book3d).not.toBeNull();
  expect(book3d!.querySelector(".studio-book-backboard")).not.toBeNull();
  expect(book3d!.querySelector(".studio-book-pages")).not.toBeNull();
  expect(book3d!.querySelector(".studio-book-pages-bottom")).not.toBeNull();
  expect(book3d!.querySelector(".studio-book-hinge")).not.toBeNull();
  expect(book3d!.querySelector(".studio-book-sheen")).not.toBeNull();

  const cover = book3d!.querySelector(".studio-cover");
  expect(cover).not.toBeNull();
  expect(cover!.classList.contains("studio-style-minimal")).toBe(false);
  expect(cover!.querySelector(".studio-cover-rule")).toBeNull();
  // CoverItemsLayer flat wc-* replacement must not be present by default
  expect(cover!.querySelector(":scope > .z-10 svg")).toBeNull();

  const img = cover!.querySelector(".studio-cover-photo img") as HTMLImageElement | null;
  expect(img).not.toBeNull();
  expect(img!.getAttribute("src")).toBeTruthy();
  return { book3d: book3d!, cover: cover!, img: img! };
}

describe("DesignGallery unified realistic covers & cover editions", () => {
  it("renders clean storefront occasion previews without CoverArtPicker/PinStar/All themes and keeps CoverArtPicker in-editor with bg-ink", () => {
    // Storefront occasion page (fixedOccasion: true): realistic 3D photo cover, no CoverArtPicker, no PinStar, no All themes, bg-ink
    const storefront = render(
      <DesignGallery initialThemeId="travel" fixedOccasion onUse={vi.fn()} onBack={vi.fn()} />,
    );
    const storefrontCenter = storefront.container.querySelector(
      '.design-carousel-cover[data-position="0"]',
    ) as HTMLElement;
    expect(storefrontCenter).not.toBeNull();
    assertRealisticBook(storefrontCenter);
    expect(screen.queryByRole("group", { name: /cover art/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Pin .* cover/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /All themes/i })).toBeNull();
    const storefrontUseBtn = screen.getByRole("button", { name: "Use Dune red travel book" });
    expect(storefrontUseBtn.className).toContain("bg-ink");

    // Step to Travel magazine (stored-interior) and verify AI-generated placeholder dedication is stripped
    for (let i = 0; i < 4; i++) {
      if (screen.queryByRole("heading", { level: 2, name: /Travel magazine/i })) break;
      fireEvent.click(screen.getByRole("button", { name: "Next design" }));
    }
    const travelMagCenter = storefront.container.querySelector(
      '.design-carousel-cover[data-position="0"]',
    ) as HTMLElement;
    expect(travelMagCenter.textContent).not.toMatch(/AI-generated pictures/i);
    storefront.unmount();

    // In-editor Themes gallery (fixedOccasion: false): CoverArtPicker + pin controls + bg-ink
    const editor = render(
      <DesignGallery
        initialThemeId="travel"
        currentId="dune-red-travel"
        onLook={vi.fn()}
        onUse={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const editorCenter = editor.container.querySelector(
      '.design-carousel-cover[data-position="0"]',
    ) as HTMLElement;
    assertRealisticBook(editorCenter);
    const picker = screen.getByRole("group", { name: "Dune red travel book cover art" });
    expect(within(picker).getByRole("button", { name: "Photo" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: /Pin Dune red travel book cover/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Use Dune red travel book" }).className).toContain(
      "bg-ink",
    );
    editor.unmount();
  });

  it("switches cover editions in CoverArtPicker inside the editor gallery, updates the cover preview, and carries ~ed:<id>", () => {
    const onUse = vi.fn();
    const { container } = render(
      <DesignGallery
        initialThemeId="travel"
        onLook={vi.fn()}
        onUse={onUse}
        onBack={vi.fn()}
      />,
    );

    const centerCard = () =>
      container.querySelector('.design-carousel-cover[data-position="0"]') as HTMLElement;
    const initialSrc = assertRealisticBook(centerCard()).img.getAttribute("src");

    fireEvent.click(screen.getByRole("button", { name: "Rock arch" }));
    expect(screen.getByRole("button", { name: "Rock arch" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const rockCover = assertRealisticBook(centerCard());
    expect(rockCover.img.getAttribute("src")).not.toBe(initialSrc);

    fireEvent.click(screen.getByRole("button", { name: "Use Dune red travel book" }));
    expect(onUse).toHaveBeenCalledTimes(1);
    const chosen = onUse.mock.calls[0]![0];
    expect(chosen.coverEdition).toBe("spitzkoppe");
    expect(chosen.activeArt).toBeUndefined();
    expect(templateLinkId(chosen)).toBe("dune-red-travel~ed:spitzkoppe");
  });

  it("seeds active cover edition in-editor via currentEditionId and supports stored-interior editions", () => {
    const onUse = vi.fn();
    const { container } = render(
      <DesignGallery
        initialThemeId="travel"
        currentId="dune-red-travel"
        currentEditionId="sossusvlei"
        onUse={onUse}
        onLook={vi.fn()}
        onBack={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Dunes" })).toHaveAttribute("aria-pressed", "true");

    // Step to Travel magazine (stored-interior template) and switch to Sand linen edition
    for (let i = 0; i < 4; i++) {
      if (screen.queryByRole("heading", { level: 2, name: /Travel magazine/i })) break;
      fireEvent.click(screen.getByRole("button", { name: "Next design" }));
    }
    expect(screen.getByRole("heading", { level: 2, name: /Travel magazine/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sand linen" }));
    const center = container.querySelector(
      '.design-carousel-cover[data-position="0"]',
    ) as HTMLElement;
    const { cover, img } = assertRealisticBook(center);
    expect(cover.classList.contains("studio-style-linen")).toBe(true);
    expect(img.getAttribute("src")).toContain("spitzkoppe");

    fireEvent.click(screen.getByRole("button", { name: /Use Travel magazine/i }));
    const used = onUse.mock.calls[0]![0];
    expect(used.coverEdition).toBe("sand-linen");
    expect(templateLinkId(used)).toBe("travel-magazine~ed:sand-linen");
  });

  it("carries ~ed:<editionId> through catalogTemplate + selectCoverDesign while preserving interior pages and photos", () => {
    const base = getDesignTemplate("cream-gold-wedding")!;
    const editions = coverEditionsFor(base);
    expect(editions.length).toBeGreaterThanOrEqual(2);

    const existing = selectCoverDesign(
      migrateStudio({ title: "Our Wedding", order: ["p1", "p2"], layouts: [2] }),
      base,
      "wedding",
      ["p1", "p2"],
    );
    existing.pages[0]!.text = "Vows by the sea";
    existing.front.subtitle = "Lukas & Anna";

    const resolved = catalogTemplate("cream-gold-wedding~ed:sunset-editorial", {});
    expect(resolved?.coverEdition).toBe("sunset-editorial");
    expect(resolved?.activeArt).toBeUndefined();

    const applied = selectCoverDesign(existing, resolved!, "wedding", ["p1", "p2"]);
    expect(applied.coverEdition).toBe("sunset-editorial");
    expect(applied.front.style).toBe("editorial");
    expect(applied.front.title).toBe("Our Wedding");
    expect(applied.front.subtitle).toBe("Lukas & Anna");
    expect(applied.front.imageId).toBe("p1");
    expect(applied.pages).toEqual(existing.pages);
    expect(applied.front.items ?? []).toEqual([]);

    // Stored-interior template edition preserves customer title & photos and applies edition style
    const storyResolved = catalogTemplate("childrens-story-book~ed:storybook-linen", {});
    expect(storyResolved?.coverEdition).toBe("storybook-linen");
    const storyDraft = migrateStudio({ title: "Nadia's Day", order: ["p1", "p2"], layouts: [] });
    const storyApplied = selectCoverDesign(storyDraft, storyResolved!, "baby", ["p1", "p2"]);
    expect(storyApplied.coverEdition).toBe("storybook-linen");
    expect(storyApplied.front.style).toBe("linen");
    expect(storyApplied.front.title).toBe("Nadia's Day");
    expect(storyApplied.front.imageId).toBe("p1");

    // Switching back to base clears coverEdition; reselecting base preserves custom edits
    const cleared = selectCoverDesign(applied, base, "wedding", ["p1", "p2"]);
    expect(cleared.coverEdition).toBeUndefined();
    cleared.front.colour = "rose";
    expect(selectCoverDesign(cleared, base, "wedding", ["p1", "p2"])).toEqual(cleared);
  });

  it("supports keyboard arrows, Prev/Next buttons, flanking clicks, pointer drag/swipe, and reduced-motion", () => {
    const { container } = render(
      <DesignGallery initialThemeId="travel" fixedOccasion onUse={vi.fn()} onBack={vi.fn()} />,
    );
    const status = () => container.querySelector('[aria-live="polite"]')!.textContent?.trim();
    expect(status()).toMatch(/^1 \/ 4/);

    fireEvent.click(screen.getByRole("button", { name: "Next design" }));
    expect(status()).toMatch(/^2 \/ 4/);
    fireEvent.click(screen.getByRole("button", { name: "Previous design" }));
    expect(status()).toMatch(/^1 \/ 4/);

    const carousel = screen.getByRole("region", { name: "Cover designs" });
    fireEvent.keyDown(carousel, { key: "ArrowRight" });
    expect(status()).toMatch(/^2 \/ 4/);
    fireEvent.keyDown(carousel, { key: "ArrowLeft" });
    expect(status()).toMatch(/^1 \/ 4/);

    const rightBook = container.querySelector('.design-carousel-cover[data-position="1"]')!;
    fireEvent.click(rightBook);
    expect(status()).toMatch(/^2 \/ 4/);
    const leftBook = container.querySelector('.design-carousel-cover[data-position="-1"]')!;
    fireEvent.click(leftBook);
    expect(status()).toMatch(/^1 \/ 4/);

    // Pointer swipe left advances the carousel
    const stage = container.querySelector(".design-carousel-stage") as HTMLDivElement;
    fireEvent(
      stage,
      new FakePointerEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        button: 0,
        pointerType: "touch",
        clientX: 320,
        clientY: 100,
      }),
    );
    fireEvent(
      stage,
      new FakePointerEvent("pointermove", {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        pointerType: "touch",
        clientX: 60,
        clientY: 102,
      }),
    );
    expect(stage.dataset["dragging"]).toBe("true");
    expect(Number(stage.style.getPropertyValue("--drag-offset"))).toBeLessThan(-0.5);
    fireEvent(
      stage,
      new FakePointerEvent("pointerup", {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        pointerType: "touch",
        clientX: 60,
        clientY: 102,
      }),
    );
    expect(stage.dataset["dragging"]).toBeUndefined();
    expect(status()).toMatch(/^2 \/ 4/);

    // Reduced motion snaps immediately with zero drag offset
    document.documentElement.dataset["motion"] = "reduce";
    fireEvent.click(screen.getByRole("button", { name: "Previous design" }));
    expect(status()).toMatch(/^1 \/ 4/);
    expect(stage.style.getPropertyValue("--drag-offset")).toBe("0");
  });

  it("keeps editor backdrop-filter: none and isolates [data-apple-surface] to storefront/gallery surfaces", () => {
    const root = process.cwd();
    const editorRibbonCss = fs.readFileSync(
      path.join(root, "src/components/book/editor-ribbon.css"),
      "utf8",
    );
    expect(editorRibbonCss).toContain("backdrop-filter: none;");
    expect(editorRibbonCss).not.toMatch(/backdrop-filter:\s*blur/i);

    const galleryCss = fs.readFileSync(
      path.join(root, "src/components/book/design-gallery.css"),
      "utf8",
    );
    expect(galleryCss).not.toMatch(/backdrop-filter/i);

    const bookStudioSrc = fs.readFileSync(
      path.join(root, "src/components/book/BookStudio.tsx"),
      "utf8",
    );
    const studioShellSrc = fs.readFileSync(
      path.join(root, "src/components/book/StudioShell.tsx"),
      "utf8",
    );
    expect(bookStudioSrc).not.toContain("data-apple-surface");
    expect(studioShellSrc).not.toContain("data-apple-surface");

    const { container } = render(
      <DesignGallery initialThemeId="travel" fixedOccasion onUse={vi.fn()} onBack={vi.fn()} />,
    );
    expect(container.querySelector("[data-apple-surface]")).not.toBeNull();
  });
});
