import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ReorganizePages } from "./ReorganizePages";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";

const design = () => ({ ...migrateStudio({ title: "Dune walk", order: [], layouts: [] }), pages: [newStudioPage("full"), newStudioPage("full"), newStudioPage("full")] });

afterEach(cleanup);

function mount(onChange = vi.fn()) {
  const d = design();
  render(<ReorganizePages design={d} images={{}} onChange={onChange} onOpenPage={() => undefined} onClose={() => undefined} />);
  return { onChange, d };
}

it("finds a distant move target in a long book without moving a page", () => {
  const d = { ...design(), pages: Array.from({ length: 17 }, () => newStudioPage("full")) };
  const onChange = vi.fn();
  render(<ReorganizePages design={d} images={{}} onChange={onChange} onOpenPage={() => undefined} onClose={() => undefined} />);
  fireEvent.click(screen.getByRole("button", { name: "Pick up page 1" }));
  fireEvent.change(screen.getByRole("combobox", { name: "Find page" }), { target: { value: "17" } });
  fireEvent.click(screen.getByRole("button", { name: "Go" }));
  const target = screen.getByRole("button", { name: "Move page 1 here, to page 17" });
  expect(target).toHaveFocus();
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.click(target);
  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange.mock.calls[0]![0].at(-1)).toBe(d.pages[0]);
});

describe("Reorganize pages: dragging", () => {
  const pointer = (element: HTMLElement, type: string, init: PointerEventInit) => {
    const event = new MouseEvent(type, { ...init, bubbles: true, cancelable: true });
    Object.defineProperties(event, {
      pointerId: { value: init.pointerId },
      pointerType: { value: init.pointerType },
    });
    fireEvent(element, event);
  };
  const makeTarget = (source: number, destination: number) => {
    const tile = (n: number) => screen.getByRole("button", { name: `Pick up page ${n}` }).closest<HTMLElement>("[data-reorder-page]")!;
    const grip = tile(source).querySelector<HTMLElement>("[data-page-grip]")!;
    const target = tile(destination);
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue({ x: 100, y: 100, left: 100, top: 100, right: 200, bottom: 200, width: 100, height: 100, toJSON: () => ({}) });
    const descriptor = Object.getOwnPropertyDescriptor(document, "elementFromPoint");
    Object.defineProperty(document, "elementFromPoint", { configurable: true, value: () => target });
    return {
      grip,
      restore: () => {
        if (descriptor) Object.defineProperty(document, "elementFromPoint", descriptor);
        else Reflect.deleteProperty(document, "elementFromPoint");
      },
    };
  };

  it("shows a single insertion edge and commits the page order once on drop", () => {
    const { d, onChange } = mount();
    const { grip, restore } = makeTarget(1, 3);
    try {
      pointer(grip, "pointerdown", { button: 0, pointerId: 1, pointerType: "mouse", clientX: 25, clientY: 125 });
      pointer(grip, "pointermove", { pointerId: 1, pointerType: "mouse", clientX: 180, clientY: 125 });
      expect(document.querySelectorAll("[data-reorder-drop]")).toHaveLength(1);
      expect(document.querySelector("[data-reorder-drop]")).toHaveAttribute("data-reorder-drop", "after");
      expect(onChange).not.toHaveBeenCalled();
      pointer(grip, "pointerup", { pointerId: 1, pointerType: "mouse", clientX: 180, clientY: 125 });
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith([d.pages[1], d.pages[2], d.pages[0]]);
      expect(document.querySelector("[data-reorder-drop]")).toBeNull();
    } finally { restore(); }
  });

  it("cancels a touch drag without changing the book", () => {
    const { onChange } = mount();
    const { grip, restore } = makeTarget(3, 1);
    try {
      pointer(grip, "pointerdown", { button: 0, pointerId: 2, pointerType: "touch", clientX: 280, clientY: 125 });
      pointer(grip, "pointermove", { pointerId: 2, pointerType: "touch", clientX: 110, clientY: 125 });
      expect(document.querySelector("[data-reorder-drop]")).toHaveAttribute("data-reorder-drop", "before");
      pointer(grip, "pointercancel", { pointerId: 2, pointerType: "touch" });
      expect(document.querySelector("[data-reorder-drop]")).toBeNull();
      expect(onChange).not.toHaveBeenCalled();
    } finally { restore(); }
  });
});

describe("Reorganize pages: deleting", () => {
  it("closes only the delete confirmation when Escape is pressed", async () => {
    const onClose = vi.fn();
    const onChange = vi.fn();
    render(<ReorganizePages design={design()} images={{}} onChange={onChange} onOpenPage={() => undefined} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete page 2" }));
    const dialog = await screen.findByRole("alertdialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
  it("asks before deleting and says what is lost", async () => {
    const { onChange } = mount();
    fireEvent.click(screen.getByRole("button", { name: "Delete page 2" }));
    const ask = await screen.findByRole("alertdialog");
    expect(ask.textContent).toMatch(/page 2/i);
    expect(ask.textContent).toMatch(/words, and clip art/i);
    expect(ask.textContent).toMatch(/photos stay/i);
    expect(ask.textContent).not.toMatch(/—/);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("keeps the page when the owner says no", async () => {
    const { onChange } = mount();
    fireEvent.click(screen.getByRole("button", { name: "Delete page 2" }));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Keep the page" }));
    expect(onChange).not.toHaveBeenCalled();
  });
  it("deletes in one change after confirming, so one Undo brings it back", async () => {
    const { onChange, d } = mount();
    fireEvent.click(screen.getByRole("button", { name: "Delete page 2" }));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Delete page 2" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0]).toEqual([d.pages[0], d.pages[2]]);
  });
});
