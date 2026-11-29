import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { StudioDesign } from "@/lib/book/studio";
import type { BookPageData } from "@/lib/book/types";
import { htmlToDoc } from "@/lib/import/docx";
import { WordImportPanel } from "./WordImportPanel";

vi.mock("@/lib/import/docx", async (original) => {
  const real = await original<typeof import("@/lib/import/docx")>();
  return { ...real, readDocx: vi.fn(async () => real.htmlToDoc(`<h1 class="doc-title">My story</h1><h1>Day one</h1><p>${"We drove to the dunes and watched the light change. ".repeat(60)}</p><p><img src="" /></p>`)) };
});

const blank = (i: number): BookPageData => ({ id: `p${i}`, layoutId: "full-caption", slots: [{ imageId: null, crop: { x: 50, y: 50, zoom: 1 } }], text: "" });
const design = () => ({ version: 1, binding: "softcover", pages: Array.from({ length: 20 }, (_, i) => blank(i)) }) as unknown as StudioDesign;

afterEach(cleanup);
// jsdom has no File.arrayBuffer; the browser does.
if (!File.prototype.arrayBuffer) File.prototype.arrayBuffer = async function () { return new ArrayBuffer(8); };

const choose = (name: string) => {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [new File(["x"], name)] } });
};

describe("WordImportPanel", () => {
  it("says plainly when the file is not a Word document", async () => {
    render(<WordImportPanel getDesign={design} commit={vi.fn()} say={vi.fn()} />);
    choose("notes.txt");
    expect(await screen.findByText("This file could not be read. Save it again as a Word document (.docx).")).toBeTruthy();
  });

  it("shows a summary first, changes nothing until Add, and then commits once", async () => {
    const commit = vi.fn(), say = vi.fn();
    render(<WordImportPanel getDesign={design} commit={commit} say={say} />);
    expect(htmlToDoc("<p>x</p>").words).toBe(1);
    choose("story.docx");
    expect(await screen.findByText(/^Add [\d,]+ words as (about \d+ pages|1 page) after your last used page\? You can undo this\.$/)).toBeTruthy();
    expect(screen.getByText("Pictures in the document were not imported; add them from the Photos panel.")).toBeTruthy();
    expect(screen.getByText("Your document never leaves this device.")).toBeTruthy();
    expect(commit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    await waitFor(() => expect(commit).toHaveBeenCalledTimes(1));
    const next = commit.mock.calls[0]![0] as StudioDesign;
    expect(next.pages.some((p) => (p.items ?? []).some((i) => i.frame?.preset === "book-chapter-title"))).toBe(true);
    expect(say.mock.calls[0]![0]).toMatch(/Press Undo at the top to reverse\.$/);
  });

  it("Cancel leaves the book alone", async () => {
    const commit = vi.fn();
    render(<WordImportPanel getDesign={design} commit={commit} say={vi.fn()} />);
    choose("story.docx");
    fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(commit).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Import from Word/ })).toBeTruthy();
  });
});
