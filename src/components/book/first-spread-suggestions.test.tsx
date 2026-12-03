import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { assetLibraryKey } from "@/lib/book/asset-library-client";
import type { CreationPhoto } from "@/lib/book/creation-draft";
import { canSuggestFirstSpread, firstSpreadProposals } from "@/lib/book/first-spread-suggestions";
import { migrateStudio, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { BookStudio } from "./BookStudio";

const blank = (): StudioDesign => ({
  ...migrateStudio({ title: "Dune walk", order: [], layouts: [] }),
  pages: [newStudioPage("full"), newStudioPage("full"), newStudioPage("full")],
});
const noop = () => undefined;
const files = [new File(["red"], "dunes.jpg", { type: "image/jpeg" }), new File(["blue"], "sea.png", { type: "image/png" })];

beforeEach(() => { localStorage.clear(); localStorage.setItem("nmb-editor-tips-done", "1"); });
afterEach(cleanup);

function mount() {
  const initial = blank();
  const change = vi.fn();
  const imported = vi.fn();
  const query = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, gcTime: Infinity } } });
  query.setQueryData(assetLibraryKey, []);
  function Host({ override }: { override?: StudioDesign }) {
    const [design, setDesign] = useState(initial);
    const [photos, setPhotos] = useState<CreationPhoto[]>([]);
    return (
      <QueryClientProvider client={query}>
        <BookStudio design={override ?? design} photos={photos} order={photos.map((photo) => photo.id)}
          saveStatus="" shell="studio" onChange={(next) => { change(next); setDesign(next); }} onOrderChange={noop}
          onSave={async () => undefined} onBack={noop} onDesigns={noop}
          onAddPhotos={(batch) => {
            imported(batch);
            const next = batch.map((file, index) => ({ id: `photo-${index}`, name: file.name, url: `/test-${index}.jpg`, file }));
            setPhotos(next);
            return next.map((photo) => photo.id);
          }} />
      </QueryClientProvider>
    );
  }
  const rendered = render(<Host />);
  fireEvent.click(screen.getByRole("button", { name: "Select page 1" }));
  return { ...rendered, Host, initial, change, imported };
}

describe("first spread suggestions", () => {
  it.each([2, 3, 4])("uses all %i pictures once in each of two distinct layouts", (count) => {
    const { pages } = blank();
    const ids = Array.from({ length: count }, (_, index) => String(index));
    const proposals = firstSpreadProposals(pages, ids);
    expect(proposals).toHaveLength(2);
    expect(proposals[0]?.pages.map((page) => page.layoutId)).not.toEqual(proposals[1]?.pages.map((page) => page.layoutId));
    for (const proposal of proposals) {
      expect(proposal.pages.map((page) => page.id)).toEqual(pages.slice(0, 2).map((page) => page.id));
      expect(proposal.pages.flatMap((page) => page.slots.map((slot) => slot.imageId))).toEqual(ids);
    }
    expect(pages.every((page) => page.slots[0]?.imageId === null)).toBe(true);
  });

  it("does not offer to replace existing captions or photos", () => {
    const design = blank();
    expect(canSuggestFirstSpread(design)).toBe(true);
    const [first, ...rest] = design.pages;
    expect(canSuggestFirstSpread({ pages: [{ ...first!, text: "A memory" }, ...rest] })).toBe(false);
    expect(canSuggestFirstSpread({ pages: [{ ...first!, slots: [{ ...first!.slots[0]!, imageId: "saved-photo" }] }, ...rest] })).toBe(false);
  });

  it("drops photos into two real previews, applies once, and keeps files on Undo", () => {
    const { initial, imported, change } = mount();
    const drop = screen.getByTestId("first-spread-drop");
    fireEvent.dragEnter(drop, { dataTransfer: { types: ["Files"], files } });
    expect(screen.getByText("Drop 2 to 4 photos to see two layouts")).toBeVisible();
    fireEvent.drop(drop, { dataTransfer: { types: ["Files"], files } });
    const picker = screen.getByRole("dialog", { name: "Choose a first-spread layout" });
    expect(imported).toHaveBeenCalledExactlyOnceWith(files);
    expect(change).not.toHaveBeenCalled();
    expect(within(picker).getByRole("button", { name: "Apply Balanced" })).toBeVisible();
    expect(picker.querySelectorAll('img[src^="/test-"]')).toHaveLength(4);
    fireEvent.click(within(picker).getByRole("button", { name: "Apply Hero & details" }));
    expect(change).toHaveBeenCalledTimes(1);
    const applied: StudioDesign = change.mock.calls[0]![0];
    expect(applied.pages[0]).toMatchObject({ id: initial.pages[0]!.id, layoutId: "full", slots: [{ imageId: "photo-0" }] });
    expect(applied.pages[1]).toMatchObject({ id: initial.pages[1]!.id, layoutId: "one-whitespace", slots: [{ imageId: "photo-1" }] });
    expect(applied.pages[2]).toBe(initial.pages[2]);
    expect(screen.queryByTestId("first-spread-drop")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(change.mock.calls[1]![0].pages).toEqual(initial.pages);
    expect(imported).toHaveBeenCalledTimes(1);
  });

  it("opens through the chooser and refuses to overwrite the spread after a new edit", () => {
    const { container, change, Host, initial, rerender } = mount();
    const input = container.querySelector<HTMLInputElement>('input[type="file"][multiple][hidden]')!;
    const choose = vi.spyOn(input, "click");
    fireEvent.click(screen.getByRole("button", { name: "Choose 2 to 4 photos" }));
    expect(choose).toHaveBeenCalledTimes(1);
    fireEvent.change(input, { target: { files } });
    expect(screen.getByRole("button", { name: "Apply Balanced" })).toBeEnabled();
    rerender(<Host override={{ ...initial, pages: [{ ...initial.pages[0]!, text: "A newer edit" }, ...initial.pages.slice(1)] }} />);
    expect(screen.queryByRole("button", { name: "Apply Balanced" })).toBeNull();
    expect(screen.getByText("This spread or its photos changed. No layout was applied.")).toBeVisible();
    expect(change).not.toHaveBeenCalled();
  });
});
