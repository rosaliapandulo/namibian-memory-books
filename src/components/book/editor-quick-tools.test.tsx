import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { renderEditor } from "@/test/render-editor";
import { useRef, useState } from "react";
import { BookStudio } from "./BookStudio";
import { getDesignTemplate } from "@/lib/book/design-templates";
import { createHistory, recordChange, type History } from "@/lib/book/design-history";
import { migrateStudio, newCoverItem, newStudioPage, type StudioDesign } from "@/lib/book/studio";

const start = (): StudioDesign => ({ ...migrateStudio({ title: "Dune walk", order: [], layouts: [] }), pages: [newStudioPage("full"), newStudioPage("full")] });
const noop = () => undefined;
let current: StudioDesign;
let setExternal: (next: StudioDesign) => void;
let sharedHistory: History<StudioDesign>;

function Host({ initial }: { initial: StudioDesign }) {
  const [design, setDesign] = useState(initial);
  const history = useRef<History<StudioDesign>>(createHistory());
  sharedHistory = history.current;
  current = design;
  // What the Themes panel does: it records the old book, then replaces it.
  setExternal = (next) => { recordChange(history.current, design); setDesign(next); };
  return <BookStudio history={history.current} design={design} photos={[]} order={[]} saveStatus="" onChange={setDesign} onOrderChange={noop} onSave={async () => undefined} onBack={noop} onDesigns={noop} onOrder={noop} onAddPhotos={() => []} shell="studio" />;
}

beforeEach(() => { localStorage.clear(); localStorage.setItem("nmb-editor-tips-done", "1"); });
afterEach(cleanup);

function openClipArt() {
  fireEvent.click(screen.getByRole("button", { name: "Editing tools" }));
  const tools = within(screen.getByRole("navigation", { name: "Editor tools" }));
  fireEvent.click(tools.getByRole("button", { name: "More" }));
  fireEvent.click(tools.getByRole("button", { name: "Clip art" }));
  return tools;
}

function addDecoration() {
  openClipArt();
  fireEvent.click(screen.getByRole("button", { name: "Decoration" }));
}

describe("progress line", () => {
  it("shows a progress bar with a number and plain words", () => {
    renderEditor(<Host initial={start()} />);
    const bar = screen.getByRole("progressbar", { name: "Book progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "0");
    expect(bar).toHaveAttribute("aria-valuetext", "Cover needs a photo. 0 of 2 pages filled");
    expect(screen.getByTestId("editor-progress")).toHaveTextContent("Cover needs a photo. 0 of 2 pages filled");
  });
});

describe("undo for changes made outside the editor", () => {
  it.each([
    ["PC", { key: "z", ctrlKey: true }, { key: "y", ctrlKey: true }],
    ["Mac", { key: "z", metaKey: true }, { key: "Z", metaKey: true, shiftKey: true }],
  ] as const)("undoes and redoes a theme change with the %s keyboard shortcuts", (_platform, undo, redo) => {
    const before = start();
    renderEditor(<Host initial={before} />);
    const themed = { ...before, templateId: "other-look" } as StudioDesign;
    act(() => setExternal(themed));
    expect(current).toBe(themed);
    expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled();
    fireEvent.keyDown(window, undo);
    expect(current).toBe(before);
    fireEvent.keyDown(window, redo);
    expect(current).toBe(themed);
    expect(sharedHistory.past).toHaveLength(1);
  });
});

describe("clip art on a themed book", () => {
  it("removes one piece of artwork across the fold and keeps the spread photo", () => {
    const initial = start();
    const art = newCoverItem("decoration", { decoration: "kids-sun" });
    const photo = newCoverItem("photo", { imageId: "kept" });
    initial.pages[0]!.spread = { items: [photo, art] };
    renderEditor(<Host initial={initial} />);
    fireEvent.click(screen.getByRole("button", { name: "Pages" }));
    openClipArt();
    const panel = within(screen.getByLabelText("Tool panel"));
    fireEvent.click(panel.getByRole("button", { name: "Edit Happy sun · Pages 1–2" }));
    fireEvent.click(panel.getByRole("button", { name: "Remove Happy sun from pages 1–2" }));
    expect(current.pages[0]!.spread?.items).toEqual([photo]);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(current.pages[0]!.spread?.items).toEqual([photo, art]);
  });
  it.each(["ordinary", "compact"])("keeps template artwork when adding clip art and can remove either piece in the %s studio", async (mode) => {
    vi.stubEnv("VITE_GOODNESS_DESIGN_REVIEW", mode === "compact" ? "1" : "0");
    try {
      const initial = { ...start(), palette: getDesignTemplate("cream-gold-wedding")!.palette };
      const { container } = renderEditor(<Host initial={initial} />);
      const scene = container.querySelector(".studio-workspace")!;
      expect(scene.hasAttribute("data-worktable")).toBe(mode === "compact");
      const canvas = document.getElementById("studio-canvas")!;
      const tools = openClipArt();
      const panel = within(screen.getByLabelText("Tool panel"));
      fireEvent.click(await panel.findByText("Filters", {}, { timeout: 10000 }));
      fireEvent.click(panel.getByRole("button", { name: "Kids" }));
      fireEvent.click(panel.getByRole("button", { name: "Happy sun clip art" }));
      const added = current.front.items![0]!;
      expect(added.decoration).toBe("kids-sun");
      expect(within(canvas).getByRole("button", { name: "Cover decoration: Happy sun" })).toBeInTheDocument();
      expect(canvas.querySelector('[data-kit-art="cover"]')).toBeInTheDocument();

      fireEvent.click(panel.getByRole("button", { name: "Edit Happy sun · Front cover" }));
      fireEvent.click(panel.getByRole("button", { name: "Delete" }));
      expect(current.front.items).toHaveLength(0);
      expect(canvas.querySelector('[data-kit-art="cover"]')).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Undo" }));
      expect(current.front.items).toEqual([added]);

      fireEvent.click(tools.getByRole("button", { name: "Clip art" }));
      fireEvent.click(panel.getByRole("button", { name: "Edit Bouquet watercolour · Front cover (template)" }));
      const selected = current.front.items![1]!;
      expect(selected.decoration).toBe("wc-wed-bouquet");
      fireEvent.click(panel.getByRole("button", { name: "Delete" }));
      expect(current.front.items).toEqual([added]);
      expect(canvas.querySelector('[data-kit-art="cover"]')).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Undo" }));
      expect(current.front.items).toEqual([added, selected]);
      fireEvent.click(screen.getByRole("button", { name: "Undo" }));
      expect(current.front.items).toEqual([added]);
      expect(canvas.querySelector('[data-kit-art="cover"]')).toBeInTheDocument();
    } finally {
      vi.unstubAllEnvs();
    }
  }, 20000);

  it("removes a template piece from the selected interior page and restores it on Undo", () => {
    const initial = start();
    initial.palette = getDesignTemplate("cream-gold-wedding")!.palette;
    initial.pages = initial.pages.map((p) => ({ ...p, kit: "accent" }));
    renderEditor(<Host initial={initial} />);
    const undo = screen.getByRole("button", { name: "Undo" });
    fireEvent.click(screen.getByRole("button", { name: "Pages" }));
    openClipArt();
    const panel = within(screen.getByLabelText("Tool panel"));
    const artwork = within(panel.getByRole("region", { name: "Artwork already on the book" }));
    fireEvent.click(artwork.getByRole("button", { name: "Edit Dove watercolour · Page 2 (template)" }));
    const selected = current.pages[1]!.items![0]!;
    expect(selected.decoration).toBe("wc-wed-dove");
    fireEvent.click(panel.getByRole("button", { name: "Remove" }));
    expect(current.pages[1]!.items).toHaveLength(0);
    expect(current.pages[1]!.kitArtEdited).toEqual(["cream-gold-wedding:accent:0"]);
    expect(current.pages[0]).toBe(initial.pages[0]);
    fireEvent.click(undo);
    expect(current.pages[1]!.items).toEqual([selected]);
    fireEvent.click(undo);
    expect(current.pages).toEqual(initial.pages);
  });
});

describe("quick toolbar on a selected cover item", () => {
  it("is not there until something is selected", () => {
    renderEditor(<Host initial={start()} />);
    expect(screen.queryByTestId("item-toolbar")).toBeNull();
  });

  it("deletes with the same undo as the Delete key, and duplicates and reorders", () => {
    renderEditor(<Host initial={start()} />);
    addDecoration();
    const bar = () => screen.getByTestId("item-toolbar");
    const tool = (name: string) => within(bar()).getByLabelText(name);
    expect(tool("Delete")).toHaveAttribute("title");
    expect(tool("Duplicate")).toHaveAttribute("title");
    expect(tool("Bring forward")).toHaveAttribute("aria-disabled", "true");
    expect(tool("Send backward")).toHaveAttribute("aria-disabled", "true");
    expect(current.front.items).toHaveLength(1);

    fireEvent.click(tool("Duplicate"));
    expect(current.front.items).toHaveLength(2);
    expect(tool("Send backward")).toHaveAttribute("aria-disabled", "false");

    fireEvent.click(tool("Send backward"));
    fireEvent.click(tool("Delete"));
    expect(current.front.items).toHaveLength(1);
    expect(screen.queryByTestId("item-toolbar")).toBeNull();

    fireEvent.keyDown(window, { key: "z", ctrlKey: true });
    expect(current.front.items).toHaveLength(2);
  });

  it("duplicating is one undo step", () => {
    renderEditor(<Host initial={start()} />);
    addDecoration();
    fireEvent.click(within(screen.getByTestId("item-toolbar")).getByLabelText("Duplicate"));
    expect(current.front.items).toHaveLength(2);
    fireEvent.keyDown(window, { key: "z", ctrlKey: true });
    expect(current.front.items).toHaveLength(1);
  });
});
