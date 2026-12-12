import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { renderEditor } from "@/test/render-editor";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { BookStudio } from "./BookStudio";
import { StudioShell } from "./StudioShell";
import { SIMPLE_MODE_KEY } from "@/lib/book/simple-mode";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";

const blank = () => ({ ...migrateStudio({ title: "Dune walk", order: [], layouts: [] }), pages: [newStudioPage("full"), newStudioPage("full")] });
const noop = () => undefined;

function mount(over: Partial<React.ComponentProps<typeof BookStudio>> = {}) {
  return renderEditor(<BookStudio design={blank()} photos={[]} order={[]} saveStatus="" onChange={noop} onOrderChange={noop} onSave={async () => undefined} onBack={noop} onDesigns={noop} onOrder={noop} onAddPhotos={() => []} shell="studio" {...over} />);
}
const rail = () => {
  const dock = screen.queryByRole("button", { name: "Editing tools" });
  if (dock?.getAttribute("aria-expanded") === "false") fireEvent.click(dock);
  return screen.getByRole("navigation", { name: "Editor tools" });
};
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
    const tools = within(rail());
    const more = tools.getByRole("button", { name: "More" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    for (const n of ["Clip art", "Borders", "Backgrounds", "Themes", "Product"]) expect(tools.getByRole("button", { name: n })).toBeInTheDocument();
    fireEvent.click(more);
    expect(tools.queryByRole("button", { name: "Clip art" })).toBeNull();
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
    expect(screen.getByRole("heading", { name: "Book settings" })).toBeInTheDocument();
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
  const fetchPhoto = vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
    new Response(new Uint8Array([1, 2, 3]), { headers: { "Content-Type": "image/jpeg" } }),
  );
  try {
    const onAddPhotos = vi.fn<NonNullable<React.ComponentProps<typeof BookStudio>["onAddPhotos"]>>(() => ["sample-id"]);
    const onChange = vi.fn();
    mount({ onAddPhotos, onChange });
    fireEvent.click(within(rail()).getByRole("button", { name: "Photos" }));
    const summary = screen.getByText("Sample photos", { selector: "summary" });
    const samples = summary.closest("details")!;
    fireEvent.click(summary);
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

it("shows the front and back independently in Whole cover and can open the spine", () => {
  const d = blank();
  mount({ design: { ...d, front: { ...d.front, title: "Front test cover" }, back: { ...d.back, title: "Back test cover" } } });
  fireEvent.click(screen.getByRole("button", { name: "Whole cover" }));
  expect(within(screen.getByRole("button", { name: "Edit front cover" })).getByText("Front test cover")).toBeInTheDocument();
  expect(within(screen.getByRole("button", { name: "Edit back cover" })).getByText("Back test cover")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Edit spine" }));
  expect(screen.getByRole("heading", { name: "Spine" })).toBeInTheDocument();
});

it("keeps page selection, the book and the section tabs in sync", () => {
  const design = blank();
  const onChange = vi.fn();
  mount({ design, onChange });
  const sections = within(screen.getByRole("group", { name: "Book sections" }));
  expect(sections.getByRole("button", { name: "Front cover" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Page thumbnails" }));
  const thumbnails = within(screen.getByRole("navigation", { name: "Book page thumbnails" }));
  const pageOne = thumbnails.getByRole("button", { name: "Select page 1" });
  fireEvent.click(pageOne);
  expect(pageOne).toHaveAttribute("aria-pressed", "true");
  expect(sections.getByRole("button", { name: "Pages" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(thumbnails.getByRole("button", { name: "Next page" }));
  expect(thumbnails.getByRole("button", { name: "Select page 2" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByLabelText("Page 2")).toHaveAttribute("aria-current", "page");
  expect(thumbnails.getByRole("button", { name: "Next page" })).toBeDisabled();
  fireEvent.click(thumbnails.getByRole("button", { name: "Select page 1" }));
  expect(screen.getByLabelText("Page 1")).toHaveAttribute("aria-current", "page");
  for (const name of ["Back cover", "Front cover"]) {
    const cover = sections.getByRole("button", { name });
    fireEvent.click(cover);
    expect(cover).toHaveAttribute("aria-pressed", "true");
    expect(thumbnails.queryByRole("button", { pressed: true })).toBeNull();
  }
  expect(onChange).not.toHaveBeenCalled();
});

it.each(["background", "photo"] as const)("opens the first spread from the right cover edge over the %s", (surface) => {
  const design = blank();
  design.front.style = "photo";
  const photos = surface === "photo" ? [{ id: "cover", name: "Cover.jpg", url: "/samples/cover.jpg", file: new File([], "Cover.jpg") }] : [];
  if (surface === "photo") design.front.imageId = "cover";
  const onChange = vi.fn();
  mount({ design, photos, onChange });
  const canvas = screen.getByRole("region", { name: /Book canvas/ });
  const photo = within(canvas).getByRole("button", { name: "Edit cover photograph" });
  const cover = photo.closest<HTMLElement>(".studio-cover")!;
  vi.spyOn(cover, "getBoundingClientRect").mockReturnValue({
    x: 0, y: 0, left: 0, top: 0, right: 300, bottom: 400, width: 300, height: 400, toJSON: noop,
  });
  const target = surface === "photo" ? photo : cover;
  function pointer(type: string, x: number, y: number, element = target) {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
    fireEvent(element, Object.assign(event, { pointerId: 1, pointerType: "touch", isPrimary: true }));
  }

  // Starting in the middle, scrolling down, tapping and cancelling all keep the cover open for edits.
  pointer("pointerdown", 170, 100, cover);
  pointer("pointerup", 80, 100, cover);
  expect(cover).toBeInTheDocument();
  for (const [toX, toY] of [[245, 200], [289, 100]] as const) {
    pointer("pointerdown", 290, 100);
    pointer("pointerup", toX, toY);
    expect(cover).toBeInTheDocument();
  }
  pointer("pointerdown", 290, 100);
  pointer("pointercancel", 280, 100);
  pointer("pointerup", 165, 100);
  expect(cover).toBeInTheDocument();

  pointer("pointerdown", 290, 100);
  pointer("pointerup", 165, 105);
  expect(within(canvas).getByLabelText("Page 1")).toHaveAttribute("aria-current", "page");
  expect(onChange).not.toHaveBeenCalled();
});

it("jumps to a distant page by number and returns focus when the jump is cancelled", () => {
  const design = { ...blank(), pages: Array.from({ length: 12 }, () => newStudioPage("full")) };
  const onLocationChange = vi.fn();
  mount({ design, onLocationChange });
  fireEvent.click(screen.getByRole("button", { name: "Page thumbnails" }));
  const nav = within(screen.getByRole("navigation", { name: "Book page thumbnails" }));
  const trigger = nav.getByRole("button", { name: "Go to page, current page 1" });
  fireEvent.click(trigger);
  const field = nav.getByRole("spinbutton");
  expect(field).toHaveFocus();
  fireEvent.change(field, { target: { value: "13" } });
  expect(field).toBeInvalid();
  fireEvent.keyDown(field, { key: "Escape" });
  expect(trigger).toHaveFocus();
  fireEvent.click(trigger);
  fireEvent.change(nav.getByRole("spinbutton"), { target: { value: "12" } });
  fireEvent.click(nav.getByRole("button", { name: "Go" }));
  expect(onLocationChange).toHaveBeenLastCalledWith({ section: "pages", pageIndex: 11, pageId: design.pages[11]!.id });
  expect(nav.getByRole("button", { name: "Select page 12" })).toHaveAttribute("aria-pressed", "true");
});

it.each([390, 768, 820, 1024, 1440])("opens a used photo's page from the library at a %i px viewport", async (width) => {
  const original = window.matchMedia;
  const media = vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
    ...original(query), matches: width <= Number(query.match(/^\(max-width: ([\d.]+)px\)$/)?.[1]),
  }));
  try {
    const design = blank();
    const name = "Dunes.jpg";
    design.front = { ...design.front, style: "editorial", imageId: "dunes" };
    design.pages[1]!.slots[0]!.imageId = "dunes";
    const onLocationChange = vi.fn();
    const onChange = vi.fn();
    mount({ design, photos: [{ id: "dunes", name, url: "/samples/dunes.jpg", file: new File([], name) }], order: ["dunes"], onLocationChange, onChange });
    fireEvent.click(within(rail()).getByRole("button", { name: "Photos" }));
    const panel = screen.getByLabelText("Tool panel");
    if (width >= 768) {
      expect(panel.closest('[data-position="left"][data-open]')).toBeInTheDocument();
      expect(panel).not.toHaveAttribute("data-sheet");
    }
    const tools = within(panel);
    const filters = within(tools.getByRole("group", { name: "Show photos" }));
    fireEvent.click(filters.getByRole("button", { name: "unused" }));
    expect(tools.getByText("All your photos are in the book.")).toBeInTheDocument();
    fireEvent.click(filters.getByRole("button", { name: "used" }));
    expect(filters.getByRole("button", { name: "used" })).toHaveAttribute("aria-pressed", "true");
    const uses = tools.getByRole("combobox", { name: "Where Dunes.jpg is used" });
    expect(within(uses).getByRole("option", { name: "Front cover" })).toBeInTheDocument();
    fireEvent.change(uses, { target: { value: "Page 2" } });
    expect(onLocationChange).toHaveBeenLastCalledWith({ section: "pages", pageIndex: 1, pageId: design.pages[1]!.id });
    if (width < 768) expect(panel).toHaveAttribute("inert");
    const canvas = screen.getByRole("region", { name: "Book canvas, page 2" });
    await waitFor(() => expect(canvas).toHaveFocus());
    expect(onChange).not.toHaveBeenCalled();
  } finally {
    media.mockRestore();
  }
});

it("adds to a full page, then replaces only the newly selected photo", () => {
  const design = blank();
  design.pages[0]!.slots[0]!.imageId = "first";
  design.pages[1]!.slots[0]!.imageId = "other";
  const order = ["first", "other", "new"];
  const photos = order.map(id => ({ id, name: id + ".jpg", url: "/samples/dunes.jpg", file: new File([], id + ".jpg") }));
  const props = { photos, order, saveStatus: "", onOrderChange: noop, onSave: async () => undefined, onBack: noop, onDesigns: noop, onOrder: noop };
  const onChange = vi.fn();
  function Editor() {
    const [book, setBook] = useState(design);
    return <BookStudio {...props} design={book} onChange={next => { onChange(next); setBook(next); }}
      initialLocation={{ section: "pages", pageId: design.pages[0]!.id, pageIndex: 0 }} shell="studio" />;
  }
  renderEditor(<Editor />);
  fireEvent.click(within(rail()).getByRole("button", { name: "Photos" }));
  const panel = within(screen.getByLabelText("Tool panel"));
  expect(panel.getByRole("button", { name: "Go to Page 2 for other.jpg" })).toBeInTheDocument();
  fireEvent.click(panel.getByRole("button", { name: "Add photo to page 1: new.jpg" }));
  expect(onChange.mock.lastCall?.[0].pages[0].slots).toMatchObject([{ imageId: "first" }, { imageId: "new", free: true }]);
  fireEvent.click(panel.getByRole("button", { name: "Replace photo on page 1: other.jpg" }));
  expect(onChange.mock.lastCall?.[0].pages[0].slots).toMatchObject([{ imageId: "first" }, { imageId: "other", free: true }]);
  expect(onChange.mock.lastCall?.[0].pages[1]).toEqual(design.pages[1]);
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

it("starts thumbnails retracted and lets users show, pin and hide them", () => {
  mount();
  const dock = screen.getByRole("button", { name: "Page thumbnails" });
  expect(dock).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("navigation", { name: "Book page thumbnails" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Choose page" })).toBeNull();
  fireEvent.click(dock);
  expect(screen.getByRole("navigation", { name: "Book page thumbnails" })).toBeInTheDocument();
  const pin = screen.getByRole("button", { name: "Pin page thumbnails" });
  fireEvent.click(pin);
  expect(pin).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(dock);
  expect(dock).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("button", { name: "Pin page thumbnails" })).toBeNull();
  fireEvent.click(dock);
  expect(screen.getByRole("button", { name: "Pin page thumbnails" })).toHaveAttribute("aria-pressed", "false");
});

describe("first spread invitation", () => {
  it("takes the user from a ready cover to the first spread and opens its photo picker without editing", async () => {
    const d = blank();
    const onChange = vi.fn();
    mount({ design: { ...d, front: { ...d.front, imageId: "cover-photo" } }, onChange });
    fireEvent.click(screen.getByRole("button", { name: "Edit first spread" }));
    expect(screen.getByRole("button", { name: "Page thumbnails" })).toHaveTextContent("Page 1 of 2");
    fireEvent.click(screen.getByRole("button", { name: "Add a photo to the first spread" }));
    expect(await screen.findByRole("dialog", { name: "Add photo" })).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("does not add another prompt once a first-spread frame already contains a photo", () => {
    const d = blank();
    const pages = [newStudioPage("full", ["first-photo"]), d.pages[1]!];
    mount({ design: { ...d, pages, front: { ...d.front, imageId: "cover-photo" } } });
    expect(screen.queryByRole("button", { name: "Edit first spread" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Pages" }));
    expect(screen.queryByRole("button", { name: "Add a photo to the first spread" })).toBeNull();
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
    renderEditor(<Harness />);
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
  it("asks for photos before offering arrangement controls", () => {
    mount();
    fireEvent.click(within(rail()).getByRole("button", { name: "Photos" }));
    expect(screen.queryByRole("button", { name: "Autofill" })).not.toBeInTheDocument();
    expect(screen.queryByText("Arrangement options")).not.toBeInTheDocument();
    expect(screen.getByText(/Upload photos from this device/i)).toBeInTheDocument();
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
    renderEditor(<Harness />);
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

it("opens the editing sidebar on demand and collapses it even when pinned", () => {
  mount();
  const trigger = screen.getByRole("button", { name: "Editing tools" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("navigation", { name: "Editor tools" })).toBeNull();
  fireEvent.click(trigger);
  expect(rail()).toBeInTheDocument();
  const pin = screen.getByRole("button", { name: "Pin editing tools" });
  fireEvent.click(pin);
  expect(pin).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(trigger);
  expect(pin).toHaveAttribute("aria-pressed", "false");
  fireEvent.keyDown(rail(), { key: "Escape" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(trigger).toHaveFocus();
});
it("dismisses the thumbnail tray on an outside tap unless it is pinned", () => {
  mount();
  const tray = screen.getByRole("button", { name: "Page thumbnails" });
  fireEvent.click(tray);
  expect(tray).toHaveAttribute("aria-expanded", "true");
  fireEvent.pointerDown(document.getElementById("studio-canvas")!);
  expect(tray).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(tray);
  fireEvent.click(screen.getByRole("button", { name: "Pin page thumbnails" }));
  fireEvent.pointerDown(document.getElementById("studio-canvas")!);
  expect(tray).toHaveAttribute("aria-expanded", "true");
});

it("shrinks the tool list when scrolling its properties and can show labels again", () => {
  mount();
  const tools = rail();
  fireEvent.scroll(screen.getByRole("complementary", { name: "Tool panel" }), { target: { scrollTop: 40 } });
  expect(tools).toHaveAttribute("data-compact-tools", "true");
  expect(within(tools).getByRole("button", { name: "Photos" })).toBeInTheDocument();
  fireEvent.click(within(tools).getByRole("button", { name: "Expand tool labels" }));
  expect(tools).not.toHaveAttribute("data-compact-tools");
});
