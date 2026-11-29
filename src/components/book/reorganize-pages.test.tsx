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

describe("Reorganize pages: deleting", () => {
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
