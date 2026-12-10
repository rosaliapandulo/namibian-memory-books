import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import TemplatesPanel from "./TemplatesPanel";
import { applyTemplateFrames, constrainTemplateFrame, readTemplateFrames, templateFrameId, templatePageId } from "./template-frames";
import type { BookPageData } from "@/lib/book/types";

const page: BookPageData = { id: "authored", layoutId: "full", slots: [{ imageId: "photo", crop: { x: 50, y: 50, zoom: 1 } }], text: "" };

describe("template frame drafts", () => {
  beforeEach(() => localStorage.clear());

  it("keys the overrides to one page and one layout, without changing the source", () => {
    const first = { ...page, id: templatePageId("base", 0) };
    const other = { ...page, id: templatePageId("base", 1) };
    const changed = { x: 10, y: 15, w: 45, h: 50, rotation: 0 };
    const frames = readTemplateFrames({ [templateFrameId(first, 0)]: changed, "[bad]": { x: Infinity } });
    expect(templatePageId("base", 0)).toEqual(first.id);
    expect(templatePageId("another-template", 0)).not.toEqual(first.id);
    expect(Object.keys(frames)).toHaveLength(1);
    expect(applyTemplateFrames(first, frames).slots[0]?.frame).toEqual(changed);
    expect(applyTemplateFrames(other, frames).slots[0]?.frame).toBeUndefined();
    expect(applyTemplateFrames({ ...first, layoutId: "full-caption" }, frames).slots[0]?.frame).toBeUndefined();
    expect(first.slots[0]?.frame).toBeUndefined();
    expect(constrainTemplateFrame({ x: 80, y: -5, w: 40, h: 40, rotation: 0 })).toEqual({ x: 60, y: 0, w: 40, h: 40, rotation: 0 });
  });

  it("displays matching read-only geometry after save and remount, and undoes one edit", async () => {
    const open = async () => {
      const view = render(<TemplatesPanel demo />);
      fireEvent.click(await screen.findByRole("button", { name: "New template" }));
      return view;
    };
    const view = await open();
    const pageOne = screen.getByLabelText("Page 1");
    const pageTwo = screen.getByLabelText("Page 2");
    const slot = (node: HTMLElement) => within(node).getAllByRole("button", { name: /photo slot/i })[0]!;
    const otherBefore = slot(pageTwo).style.cssText;
    fireEvent.click(slot(pageOne));
    const editWidth = (value: string) => {
      const width = screen.getByRole("spinbutton", { name: "Width (%)" });
      fireEvent.change(width, { target: { value } });
      fireEvent.blur(width);
    };
    editWidth("32");
    expect(slot(pageOne).style.width).toBe("32%");
    expect(slot(pageTwo).style.cssText).toBe(otherBefore);
    editWidth("54");
    fireEvent.click(screen.getByRole("button", { name: "Undo frame edit" }));
    expect(slot(pageOne).style.width).toBe("32%");
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    view.unmount();

    await open();
    expect(slot(screen.getByLabelText("Page 1")).style.width).toBe("32%");
    fireEvent.click(screen.getByRole("button", { name: "Customer preview" }));
    const displayed = screen.getByLabelText("Page 1");
    expect(within(displayed).queryByRole("button", { name: /photo slot/i })).not.toBeInTheDocument();
    expect(displayed.querySelector<HTMLElement>(".studio-photo-element")?.style.width).toBe("32%");
  }, 15000);
});
