import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import AssetsPanel from "./AssetsPanel";

it("manages a built-in image, retains its edits after reopening, and restores it from Removed", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const panel = () => render(<QueryClientProvider client={client}><AssetsPanel demo /></QueryClientProvider>);
  let view = panel();
  const search = () => fireEvent.change(screen.getByRole("searchbox"), { target: { value: "dunes" } });
  search();
  fireEvent.click(screen.getByRole("button", { name: /^dunes Sample photograph/i }));
  let dialog = within(screen.getByRole("dialog"));
  fireEvent.change(dialog.getByLabelText("Asset name"), { target: { value: "TEST DATA dunes" } });
  fireEvent.click(dialog.getByRole("button", { name: "Save name" }));
  await dialog.findByRole("heading", { name: "TEST DATA dunes" });
  fireEvent.click(dialog.getByRole("button", { name: "Crop artwork" }));
  const image = await dialog.findByAltText("Artwork crop preview");
  Object.defineProperties(image, { naturalWidth: { value: 100 }, naturalHeight: { value: 50 } });
  const drawImage = vi.fn();
  const ctx = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ({ drawImage }) as unknown as CanvasRenderingContext2D);
  const encode = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(cb => cb(new Blob(["TEST DATA"], { type: "image/webp" })));
  try {
    fireEvent.change(dialog.getByLabelText("left trim (%)"), { target: { value: "20" } });
    fireEvent.click(dialog.getByRole("button", { name: "Save artwork" }));
    await dialog.findByText("Artwork updated.");
    expect(drawImage).toHaveBeenCalledWith(image, 20, 0, 80, 50, 0, 0, 80, 50);
  } finally { ctx.mockRestore(); encode.mockRestore(); }
  fireEvent.click(dialog.getByRole("button", { name: "Archive" }));
  await dialog.findByRole("button", { name: "Restore" });
  fireEvent.click(dialog.getByRole("button", { name: "Remove from library" }));
  fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
  expect(dialog.getByRole("button", { name: "Remove from library" })).toBeEnabled();
  fireEvent.click(dialog.getByRole("button", { name: "Remove from library" }));
  fireEvent.click(dialog.getByRole("button", { name: "Confirm removal" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  view.unmount();
  view = panel();
  fireEvent.click(screen.getByRole("button", { name: "Removed" }));
  fireEvent.click(await screen.findByRole("button", { name: /^TEST DATA dunes/i }));
  dialog = within(screen.getByRole("dialog"));
  fireEvent.click(dialog.getByRole("button", { name: "Restore to library" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  fireEvent.click(screen.getByRole("button", { name: "Retired artwork" }));
  search();
  fireEvent.click(await screen.findByRole("button", { name: /^TEST DATA dunes/i }));
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Restore" }));
  await within(screen.getByRole("dialog")).findByRole("button", { name: "Archive" });
  view.unmount();
});

it("asset editor dialog buttons stay at least 44px tall on every screen", () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><AssetsPanel demo /></QueryClientProvider>);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "dunes" } });
  fireEvent.click(screen.getAllByRole("button", { name: /dunes/i })[0]!);
  const dialog = within(screen.getByRole("dialog"));
  for (const name of ["Save name", "Archive", "Crop artwork", "Replace image", "Remove from library"]) {
    expect(dialog.getByRole("button", { name }).className, name).toMatch(/min-h-11/);
  }
});
