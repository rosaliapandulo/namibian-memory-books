import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudioPageView } from "./StudioBook";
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
