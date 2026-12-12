import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReorganizePages } from "./ReorganizePages";
import { StudioPageView } from "./StudioBook";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";

const design = () => ({ ...migrateStudio({ title: "", order: [], layouts: [] }), pages: [newStudioPage("full"), newStudioPage("full"), newStudioPage("full")] });

describe("Reorganize pages view", () => {
  it("picks up a page with one tap and drops it with a second tap", () => {
    const d = design();
    const onChange = vi.fn();
    render(<ReorganizePages design={d} images={{}} onChange={onChange} onOpenPage={() => {}} onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pick up page 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Move page 1 here, to page 2" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0].map((p: { id: string }) => p.id)).toEqual([d.pages[1]!.id, d.pages[0]!.id, d.pages[2]!.id]);
  });
  it("copies and deletes pages, but never deletes the last one", () => {
    const d = design();
    const onChange = vi.fn();
    const { rerender } = render(<ReorganizePages design={d} images={{}} onChange={onChange} onOpenPage={() => {}} onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Duplicate page 2" }));
    expect(onChange.mock.calls[0]![0]).toHaveLength(4);
    // Deleting now asks first (see reorganize-pages.test.tsx); confirming removes the page.
    fireEvent.click(screen.getByRole("button", { name: "Delete page 3" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    // The open dialog hides the page behind it, so this is the dialog's own confirm button.
    fireEvent.click(screen.getByRole("button", { name: "Delete page 3" }));
    expect(onChange.mock.calls[1]![0]).toHaveLength(2);
    rerender(<ReorganizePages design={{ ...d, pages: [d.pages[0]!] }} images={{}} onChange={onChange} onOpenPage={() => {}} onClose={() => {}} />);
    expect(screen.getByRole("button", { name: "Delete page 1" })).toBeDisabled();
  });
});

describe("Photo borders", () => {
  it("applies the page border to every photo unless a photo has its own", () => {
    const page = { ...newStudioPage("two-rows"), photoBorder: "thick" as const };
    const { container } = render(<StudioPageView page={page} images={{}} />);
    expect(container.querySelectorAll(".studio-item-border-thick")).toHaveLength(2);
  });
});

describe("Cover placeholders", () => {
  it("shows only the title prompt while editing, and none in previews", async () => {
    const { StudioCoverDisplay } = await import("./StudioBook");
    const cover = { ...migrateStudio({ title: "", order: [], layouts: [] }).front, title: "", subtitle: "", date: "", dedication: "" };
    const editing = { selected: null, onSelect: () => {}, onText: () => {} };
    const { container, rerender } = render(<StudioCoverDisplay cover={cover} images={{}} binding="hardcover" editing={editing} />);
    expect(container.textContent).toContain("Add a title");
    expect(container.textContent).not.toContain("Add a date");
    expect(container.textContent).not.toContain("Add a dedication");
    rerender(<StudioCoverDisplay cover={cover} images={{}} binding="hardcover" />);
    expect(container.textContent).not.toContain("Add a");
  });
});

describe("Editor first-run tips", () => {
  it("walks through four tips once and remembers they were seen", async () => {
    const { CoachMarks, COACH_KEY } = await import("./CoachMarks");
    localStorage.removeItem(COACH_KEY);
    const { unmount } = render(<CoachMarks />);
    for (const n of [1, 2, 3]) {
      expect(screen.getByText(`Tip ${n} of 4`)).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(localStorage.getItem(COACH_KEY)).toBe("1");
    unmount();
    render(<CoachMarks />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
