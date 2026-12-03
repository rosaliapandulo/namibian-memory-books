import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { BookStudio } from "./BookStudio";
import { StudioShell } from "./StudioShell";
import { SIMPLE_MODE_KEY } from "@/lib/book/simple-mode";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";

const blank = () => ({ ...migrateStudio({ title: "Dune walk", order: [], layouts: [] }), pages: [newStudioPage("full"), newStudioPage("full")] });
const noop = () => undefined;

function mount(over: Partial<React.ComponentProps<typeof BookStudio>> = {}) {
  return render(<BookStudio design={blank()} photos={[]} order={[]} saveStatus="" onChange={noop} onOrderChange={noop} onSave={async () => undefined} onBack={noop} onDesigns={noop} onOrder={noop} onAddPhotos={() => []} shell="studio" {...over} />);
}
const rail = () => screen.getByRole("navigation", { name: "Editor tools" });
const railNames = () => within(rail()).getAllByRole("button").map((b) => b.textContent);

beforeEach(() => { localStorage.clear(); localStorage.setItem("nmb-editor-tips-done", "1"); });
afterEach(() => cleanup());

describe("full-screen studio, Simple mode", () => {
  it("starts in Simple mode: four tools and a More group", () => {
    mount();
    expect(railNames()).toEqual(["Photos", "Text", "Layouts", "Cover", "More", "Show all tools"]);
  });
  it("More opens Clip art, Borders, Backgrounds, Themes and Product, and closes again", () => {
    mount();
    const more = within(rail()).getByRole("button", { name: "More" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    for (const n of ["Clip art", "Borders", "Backgrounds", "Themes", "Product"]) expect(within(rail()).getByRole("button", { name: n })).toBeInTheDocument();
    fireEvent.click(more);
    expect(within(rail()).queryByRole("button", { name: "Clip art" })).toBeNull();
  });
  it("Show all tools lists every tool, remembers the choice, and can go back", () => {
    const { unmount } = mount();
    fireEvent.click(within(rail()).getByRole("button", { name: "Show all tools" }));
    expect(localStorage.getItem(SIMPLE_MODE_KEY)).toBe("0");
    expect(railNames()).toEqual(["Photos", "Text", "Layouts", "Cover", "Clip art", "Borders", "Backgrounds", "Themes", "Product", "Show fewer tools"]);
    unmount();
    mount();
    expect(within(rail()).getByRole("button", { name: "Show fewer tools" })).toBeInTheDocument();
    fireEvent.click(within(rail()).getByRole("button", { name: "Show fewer tools" }));
    expect(localStorage.getItem(SIMPLE_MODE_KEY)).toBe("1");
  });
  it("opens a tool from More and keeps its group open while it is the active tool", () => {
    mount();
    fireEvent.click(within(rail()).getByRole("button", { name: "More" }));
    fireEvent.click(within(rail()).getByRole("button", { name: "Product" }));
    expect(screen.getByRole("heading", { name: "Your book" })).toBeInTheDocument();
    fireEvent.click(within(rail()).getByRole("button", { name: "More" }));
    expect(within(rail()).getByRole("button", { name: "Product" })).toHaveAttribute("aria-pressed", "true");
  });
  it("Themes in the rail opens the theme gallery", () => {
    const onDesigns = vi.fn();
    mount({ onDesigns });
    fireEvent.click(within(rail()).getByRole("button", { name: "More" }));
    fireEvent.click(within(rail()).getByRole("button", { name: "Themes" }));
    expect(onDesigns).toHaveBeenCalledTimes(1);
  });
  it("the classic shell keeps the old rail", () => {
    mount({ shell: "classic" });
    expect(railNames()).toContain("Clipart");
    expect(railNames()).not.toContain("Show all tools");
  });
});

it("offers ready-to-use photos and imports one without changing the design", async () => {
  const fetchPhoto = vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(new Blob(["image"], { type: "image/jpeg" })),
  );
  try {
    const onAddPhotos = vi.fn<NonNullable<React.ComponentProps<typeof BookStudio>["onAddPhotos"]>>(() => ["sample-id"]);
    const onChange = vi.fn();
    mount({ onAddPhotos, onChange });
    fireEvent.click(within(rail()).getByRole("button", { name: "Photos" }));
    const samples = screen.getByRole("region", { name: "Sample photos" });
    expect(within(samples).getAllByRole("button")).toHaveLength(9);
    expect(onAddPhotos).not.toHaveBeenCalled();
    fireEvent.click(within(samples).getByRole("button", { name: "Add sample photo: Sand dunes" }));
    await vi.waitFor(() => expect(onAddPhotos).toHaveBeenCalledTimes(1));
    expect(fetchPhoto).toHaveBeenCalledWith("/samples/dunes.jpg");
    expect(onAddPhotos.mock.calls[0]?.[0][0]?.name).toBe("Sample - Sand dunes.jpg");
    expect(onChange).not.toHaveBeenCalled();
  } finally {
    fetchPhoto.mockRestore();
  }
});

describe("top bar", () => {
  it("has Back to shop, the book name, the save status, Preview and Add to cart", () => {
    mount({ saveStatus: "Saved on this device at 10:00." });
    expect(screen.getByRole("link", { name: /back to shop/i })).toHaveAttribute("href", "/shop");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Dune walk");
    expect(screen.getByRole("status")).toHaveTextContent("Saved on this device at 10:00.");
    expect(screen.getByRole("button", { name: /^Preview/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add to cart/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toBeDisabled();
  });
  it("Back to shop leaves through onLeave when given", () => {
    const onLeave = vi.fn();
    mount({ onLeave });
    fireEvent.click(screen.getByRole("link", { name: /back to shop/i }));
    expect(onLeave).toHaveBeenCalledTimes(1);
  });
  it("shows a failed-load warning in full, never cut to a bar", () => {
    const msg = "Your saved draft could not be loaded in this browser. Autosave is off so it is not overwritten. Reload the page to try again.";
    mount({ saveStatus: msg });
    expect(screen.getByText(msg)).toBeInTheDocument();
    expect(screen.getByText("Not saved")).toBeInTheDocument();
  });
  it("offers a skip link to the book", () => {
    mount();
    const skip = screen.getByRole("link", { name: "Skip to the book" });
    expect(skip).toHaveAttribute("href", "#studio-canvas");
    expect(document.getElementById("studio-canvas")).not.toBeNull();
  });
});

describe("empty cover", () => {
  it("invites a cover photo beside the canvas, not over it", () => {
    mount();
    const well = screen.getByTestId("cover-invitation");
    expect(within(well).getByRole("button", { name: "Choose a cover photo" })).toBeInTheDocument();
    expect(within(well).getByRole("button", { name: "Try with sample photos" })).toBeInTheDocument();
    expect(well.closest("#studio-canvas")).toBeNull();
    expect(well.className).not.toMatch(/\babsolute\b|\bfixed\b/);
  });
  it("is gone once the cover has a photo", () => {
    const d = blank();
    mount({ design: { ...d, front: { ...d.front, imageId: "p1" } } });
    expect(screen.queryByTestId("cover-invitation")).toBeNull();
  });
  it("is not shown on the pages", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Pages" }));
    expect(screen.queryByTestId("cover-invitation")).toBeNull();
  });
  it("is not part of the classic shell", () => {
    mount({ shell: "classic" });
    expect(screen.queryByTestId("cover-invitation")).toBeNull();
  });
});

describe("StudioShell", () => {
  it("hides and inerts the site chrome while open, and gives it back on close", () => {
    document.body.innerHTML = "";
    const root = document.createElement("div");
    root.innerHTML = `<header id="hd">Site</header><main id="main"><div id="mount"></div></main><footer id="ft">Foot</footer>`;
    document.body.appendChild(root);
    const { unmount } = render(<StudioShell><button>Tool</button></StudioShell>, { container: root.querySelector("#mount")! });
    expect(document.getElementById("hd")).toHaveAttribute("inert");
    expect(document.getElementById("ft")).toHaveAttribute("inert");
    expect(document.getElementById("main")).not.toHaveAttribute("inert");
    expect(document.querySelector("[data-studio-shell]")).not.toBeNull();
    unmount();
    expect(document.getElementById("hd")).not.toHaveAttribute("inert");
    expect(document.getElementById("ft")!.hidden).toBe(false);
    document.body.innerHTML = "";
  });
});

describe("Clip art tool on the cover", () => {
  it("shows the clip art pictures straight away, and a tapped picture lands on the cover", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const onChange = vi.fn();
    mount({ onChange });
    fireEvent.click(within(rail()).getByRole("button", { name: "More" }));
    fireEvent.click(within(rail()).getByRole("button", { name: "Clip art" }));
    // The picker is a lazy chunk: on a busy machine the first load can take longer than the default 1 s wait.
    expect(await screen.findByLabelText("Search clip art", {}, { timeout: 15000 })).toBeInTheDocument();
    const first = (await screen.findAllByRole("button", { name: /clip art$/ }, { timeout: 15000 })).find((b) => b.hasAttribute("aria-pressed") && !/^Pin|^Unpin/.test(b.getAttribute("aria-label") ?? ""))!;
    fireEvent.click(first);
    const next = onChange.mock.calls.at(-1)?.[0];
    expect(next.front.items.some((i: { kind: string }) => i.kind === "decoration")).toBe(true);
  }, 60000);
});

describe("Clip art tool on the cover, adding several pieces", () => {
  it("adds a new piece for every tap, keeps the picker open and says a piece is selected", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    let latest: any;
    function Harness() {
      const [d, setD] = useState(blank());
      return <BookStudio design={d} photos={[]} order={[]} saveStatus="" onChange={(n: any) => { latest = n; setD(n); }} onOrderChange={noop} onSave={async () => undefined} onBack={noop} onDesigns={noop} onOrder={noop} onAddPhotos={() => []} shell="studio" />;
    }
    render(<Harness />);
    fireEvent.click(within(rail()).getByRole("button", { name: "More" }));
    fireEvent.click(within(rail()).getByRole("button", { name: "Clip art" }));
    await screen.findByLabelText("Search clip art", {}, { timeout: 15000 });
    const pieces = (await screen.findAllByRole("button", { name: /clip art$/ }, { timeout: 15000 })).filter((b) => b.hasAttribute("aria-pressed") && !/^Pin|^Unpin/.test(b.getAttribute("aria-label") ?? ""));
    fireEvent.click(pieces[0]!);
    fireEvent.click(pieces[1]!);
    const decos = latest.front.items.filter((i: { kind: string }) => i.kind === "decoration");
    expect(decos.length).toBe(2);
    expect(decos[0].x).not.toBe(decos[1].x);
    expect(await screen.findByText(/piece is selected/i)).toBeInTheDocument();
  }, 60000);
});

describe("Photos panel with no photos", () => {
  it("says why Autofill and Re-arrange are off", () => {
    mount();
    fireEvent.click(within(rail()).getByRole("button", { name: "Photos" }));
    expect(screen.getByRole("button", { name: "Autofill" })).toBeDisabled();
    expect(screen.getAllByText(/Add photos first/i).length).toBeGreaterThan(0);
  });
});

describe("Keyboard shortcuts", () => {
  it("nudges, deletes and undoes the selected cover piece, and stays out of the way while typing", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    let latest: any;
    function Harness() {
      const [d, setD] = useState(blank());
      return <><input aria-label="scratch" /><BookStudio design={d} photos={[]} order={[]} saveStatus="" onChange={(n: any) => { latest = n; setD(n); }} onOrderChange={noop} onSave={async () => undefined} onBack={noop} onDesigns={noop} onOrder={noop} onAddPhotos={() => []} shell="studio" /></>;
    }
    render(<Harness />);
    fireEvent.click(within(rail()).getByRole("button", { name: "More" }));
    fireEvent.click(within(rail()).getByRole("button", { name: "Clip art" }));
    await screen.findByLabelText("Search clip art", {}, { timeout: 15000 });
    const piece = (await screen.findAllByRole("button", { name: /clip art$/ }, { timeout: 15000 })).find((b) => b.hasAttribute("aria-pressed") && !/^Pin|^Unpin/.test(b.getAttribute("aria-label") ?? ""))!;
    fireEvent.click(piece);
    const item = () => latest.front.items[0];
    const x0 = item().x, y0 = item().y;
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(item().x).toBeCloseTo(x0 + 1);
    fireEvent.keyDown(window, { key: "ArrowDown", shiftKey: true });
    expect(item().y).toBeCloseTo(y0 + 5);
    // typing in a box leaves the arrow key to the box
    const before = latest;
    const ev = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true });
    screen.getByLabelText("scratch").dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
    expect(latest).toBe(before);
    // Delete removes it, Ctrl+Z brings it back, Ctrl+Y removes it again
    fireEvent.keyDown(window, { key: "Delete" });
    expect(latest.front.items.length).toBe(0);
    fireEvent.keyDown(window, { key: "z", ctrlKey: true });
    expect(latest.front.items.length).toBe(1);
    fireEvent.keyDown(window, { key: "y", ctrlKey: true });
    expect(latest.front.items.length).toBe(0);
  }, 60000);
});
