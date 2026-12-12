import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { renderEditor } from "@/test/render-editor";
import { BookStudio } from "./BookStudio";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";

const blank = () => ({ ...migrateStudio({ title: "Dune walk", order: [], layouts: [] }), pages: [newStudioPage("full"), newStudioPage("full")] });
const noop = () => undefined;
const realMatchMedia = window.matchMedia;

function setPhone(phone: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({ matches: phone && query === "(max-width: 767.98px)", media: query, onchange: null, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false }),
  });
}
function mount() {
  return renderEditor(<BookStudio design={blank()} photos={[]} order={[]} saveStatus="" onChange={noop} onOrderChange={noop} onSave={async () => undefined} onBack={noop} onDesigns={noop} onOrder={noop} onAddPhotos={() => []} shell="studio" />);
}
const rail = () => {
  const toggle = screen.getByRole("button", { name: "Editing tools" });
  if (toggle.getAttribute("aria-expanded") === "false") fireEvent.click(toggle);
  return screen.getByRole("navigation", { name: "Editor tools" });
};
const panel = () => screen.getByLabelText("Tool panel");

beforeEach(() => { localStorage.clear(); localStorage.setItem("nmb-editor-tips-done", "1"); });
afterEach(() => { cleanup(); Object.defineProperty(window, "matchMedia", { writable: true, value: realMatchMedia }); });

describe("tool panel as a bottom sheet on phones", () => {
  it("starts closed and hidden from keyboard and screen readers", () => {
    setPhone(true);
    mount();
    expect(panel()).toHaveAttribute("data-sheet", "closed");
    expect(panel()).toHaveAttribute("inert");
  });
  it("a tool tab opens it to half height, with a close button and a taller button", () => {
    setPhone(true);
    mount();
    fireEvent.click(within(rail()).getByRole("button", { name: "Photos" }));
    expect(panel()).toHaveAttribute("data-sheet", "half");
    expect(panel()).not.toHaveAttribute("inert");
    expect(within(panel()).getByRole("button", { name: "Close panel" })).toBeInTheDocument();
    fireEvent.click(within(panel()).getByRole("button", { name: "Make the panel taller" }));
    expect(panel()).toHaveAttribute("data-sheet", "full");
    fireEvent.click(within(panel()).getByRole("button", { name: "Make the panel shorter" }));
    expect(panel()).toHaveAttribute("data-sheet", "half");
  });
  it("tapping the same tab again closes it, a different tab keeps it open", () => {
    setPhone(true);
    mount();
    fireEvent.click(within(rail()).getByRole("button", { name: "Photos" }));
    fireEvent.click(within(rail()).getByRole("button", { name: "Layouts" }));
    expect(panel()).toHaveAttribute("data-sheet", "half");
    fireEvent.click(within(rail()).getByRole("button", { name: "Layouts" }));
    expect(panel()).toHaveAttribute("data-sheet", "closed");
  });
  it("Escape closes it and puts focus back on the tab that opened it", () => {
    setPhone(true);
    mount();
    const photos = within(rail()).getByRole("button", { name: "Photos" });
    act(() => photos.focus());
    fireEvent.click(photos);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(panel()).toHaveAttribute("data-sheet", "closed");
    expect(document.activeElement).toBe(photos);
  });
  it("the close button closes it too", () => {
    setPhone(true);
    mount();
    const photos = within(rail()).getByRole("button", { name: "Photos" });
    fireEvent.click(photos);
    fireEvent.click(within(panel()).getByRole("button", { name: "Close panel" }));
    expect(panel()).toHaveAttribute("data-sheet", "closed");
    expect(document.activeElement).toBe(photos);
  });
  it("Escape does nothing while the sheet is already closed", () => {
    setPhone(true);
    mount();
    act(() => { fireEvent.keyDown(window, { key: "Escape" }); });
    expect(panel()).toHaveAttribute("data-sheet", "closed");
  });
});

describe("wide screens keep the side panel", () => {
  it("has no sheet bar, is never inert and ignores tab taps for the sheet", () => {
    setPhone(false);
    mount();
    fireEvent.click(within(rail()).getByRole("button", { name: "Layouts" }));
    expect(within(panel()).queryByRole("button", { name: "Close panel" })).toBeNull();
    expect(panel()).not.toHaveAttribute("inert");
  });
});
