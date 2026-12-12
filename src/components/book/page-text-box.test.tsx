import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CoverItemsLayer, StudioPageView, type CoverElement } from "./StudioBook";
import { addCoverItem, duplicateCoverItem, newCoverItem, newStudioPage, removeCoverItem, updateCoverItem } from "@/lib/book/studio";

describe("text boxes on interior pages", () => {
  it("adds, edits, duplicates and removes a text box with the same helpers as the cover", () => {
    const page = newStudioPage("full-caption");
    const box = newCoverItem("text", { text: "Our first day", x: 15, y: 72, w: 70, h: 14 });
    let next = addCoverItem(page, box);
    expect(next.items).toHaveLength(1);
    next = updateCoverItem(next, box.id, { text: "Our first morning", rotation: -6, size: 8 });
    expect(next.items?.[0]).toMatchObject({ kind: "text", text: "Our first morning", rotation: -6, size: 8 });
    const copy = duplicateCoverItem(next, box.id);
    expect(copy.cover.items).toHaveLength(2);
    expect(copy.id).not.toBe(box.id);
    expect(removeCoverItem(copy.cover, box.id).items).toHaveLength(1);
  });

  it("shows the text on the page when it is not being edited (preview, flip book and print file)", () => {
    const page = addCoverItem(newStudioPage("full-caption"), newCoverItem("text", { text: "Etosha, summer 2026" }));
    render(<StudioPageView page={page} images={{}} />);
    expect(screen.getByText("Etosha, summer 2026")).toBeTruthy();
  });

  it("labels the editable box as a page text box, not a cover one", () => {
    const page = addCoverItem(newStudioPage("full-caption"), newCoverItem("text", { text: "Hello" }));
    render(<StudioPageView page={page} images={{}} itemEditing={{ selected: null, onSelect: () => undefined, onText: () => undefined }} />);
    expect(screen.getByRole("button", { name: "Page text: Hello" })).toBeTruthy();
  });
});

function editableBox() {
  const item = newCoverItem("text", { text: "Our trip", x: 10, y: 20, w: 30, h: 20 });
  const change = vi.fn();
  function Editor() {
    const [selected, onSelect] = useState<CoverElement | null>(null);
    return <CoverItemsLayer items={[item]} scope="Page" images={{}} editing={{ selected, onSelect, onItemChange: change, onText: () => {} }} />;
  }
  render(<Editor />);
  return { box: screen.getByRole("button", { name: "Page text: Our trip" }), change };
}

describe("editing text boxes on the canvas", () => {
  it.each(["Enter", " "])("selects with %j and opens the editor on the second activation", (key) => {
    const { box, change } = editableBox();
    fireEvent.keyDown(box, { key });
    expect(box).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.keyDown(box, { key, repeat: true });
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.keyDown(box, { key });
    const editor = screen.getByRole("textbox", { name: "Page text box" });
    expect(editor).toHaveFocus();
    expect(fireEvent.keyDown(editor, { key })).toBe(true);
    fireEvent.change(editor, { target: { value: "Our second day" } });
    expect(change).toHaveBeenCalledWith(expect.objectContaining({ text: "Our second day" }));
  });

  it("supports assistive clicks without a preceding pointer gesture", () => {
    const { box } = editableBox();
    fireEvent.click(box);
    expect(box).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(box);
    expect(screen.getByRole("textbox", { name: "Page text box" })).toHaveFocus();
  });

  it("discards cancelled touch gestures and commits the next completed drag once", () => {
    const { box, change } = editableBox();
    vi.spyOn(box.parentElement!, "getBoundingClientRect").mockReturnValue({
      x: 0, y: 0, left: 0, top: 0, right: 400, bottom: 400, width: 400, height: 400, toJSON: () => ({}),
    });
    const touch = (type: string, x: number, pointerId = 1) => {
      const event = new MouseEvent(type, { clientX: x, clientY: 100, bubbles: true, cancelable: true });
      fireEvent(box, Object.assign(event, { pointerId, pointerType: "touch" }));
    };
    touch("pointerdown", 100);
    touch("pointerup", 100);
    fireEvent.click(box, { detail: 1 });
    expect(screen.queryByRole("textbox")).toBeNull();
    touch("pointerdown", 100);
    touch("pointercancel", 100);
    expect(screen.queryByRole("textbox")).toBeNull();
    touch("pointerdown", 100);
    touch("pointermove", 180);
    expect(box.style.left).toBe("30%");
    touch("pointercancel", 180);
    expect(box.style.left).toBe("10%");
    expect(change).not.toHaveBeenCalled();
    touch("pointerdown", 100);
    touch("pointerdown", 240, 2);
    touch("pointermove", 140);
    touch("pointercancel", 240, 2);
    touch("pointerup", 140);
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith(expect.objectContaining({ x: 20, y: 20 }));
  });
});
