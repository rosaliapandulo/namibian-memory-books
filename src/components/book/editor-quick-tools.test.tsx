import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useRef, useState } from "react";
import { BookStudio } from "./BookStudio";
import { createHistory, recordChange, type History } from "@/lib/book/design-history";
import { migrateStudio, newStudioPage, type StudioDesign } from "@/lib/book/studio";

const start = (): StudioDesign => ({ ...migrateStudio({ title: "Dune walk", order: [], layouts: [] }), pages: [newStudioPage("full"), newStudioPage("full")] });
const noop = () => undefined;
let current: StudioDesign;
let setExternal: (next: StudioDesign) => void;
let sharedHistory: History<StudioDesign>;

function Host({ initial }: { initial: StudioDesign }) {
  const [design, setDesign] = useState(initial);
  const history = useRef<History<StudioDesign>>(createHistory());
  sharedHistory = history.current;
  current = design;
  // What the Themes panel does: it records the old book, then replaces it.
  setExternal = (next) => { recordChange(history.current, design); setDesign(next); };
  return <BookStudio history={history.current} design={design} photos={[]} order={[]} saveStatus="" onChange={setDesign} onOrderChange={noop} onSave={async () => undefined} onBack={noop} onDesigns={noop} onOrder={noop} onAddPhotos={() => []} shell="studio" />;
}

beforeEach(() => { localStorage.clear(); localStorage.setItem("nmb-editor-tips-done", "1"); });
afterEach(cleanup);

describe("progress line", () => {
  it("shows a progress bar with a number and plain words", () => {
    render(<Host initial={start()} />);
    const bar = screen.getByRole("progressbar", { name: "Book progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "0");
    expect(bar).toHaveAttribute("aria-valuetext", "Cover needs a photo. 0 of 2 pages filled");
    expect(screen.getByTestId("editor-progress")).toHaveTextContent("Cover needs a photo. 0 of 2 pages filled");
  });
});

describe("undo for changes made outside the editor", () => {
  it("Ctrl+Z takes back a theme or look change in one step, and Ctrl+Y brings it back", () => {
    const before = start();
    render(<Host initial={before} />);
    const themed = { ...before, templateId: "other-look" } as StudioDesign;
    act(() => setExternal(themed));
    expect(current).toBe(themed);
    expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled();
    fireEvent.keyDown(window, { key: "z", ctrlKey: true });
    expect(current).toBe(before);
    fireEvent.keyDown(window, { key: "y", ctrlKey: true });
    expect(current).toBe(themed);
    expect(sharedHistory.past).toHaveLength(1);
  });
});

describe("quick toolbar on a selected cover item", () => {
  it("is not there until something is selected", () => {
    render(<Host initial={start()} />);
    expect(screen.queryByTestId("item-toolbar")).toBeNull();
  });

  it("deletes with the same undo as the Delete key, and duplicates and reorders", () => {
    render(<Host initial={start()} />);
    fireEvent.click(screen.getAllByRole("button", { name: /^Decoration$/ })[0]!);
    const bar = () => screen.getByTestId("item-toolbar");
    const tool = (name: string) => within(bar()).getByLabelText(name);
    expect(tool("Delete")).toHaveAttribute("title");
    expect(tool("Duplicate")).toHaveAttribute("title");
    expect(tool("Bring forward")).toHaveAttribute("aria-disabled", "true");
    expect(tool("Send backward")).toHaveAttribute("aria-disabled", "true");
    expect(current.front.items).toHaveLength(1);

    fireEvent.click(tool("Duplicate"));
    expect(current.front.items).toHaveLength(2);
    expect(tool("Send backward")).toHaveAttribute("aria-disabled", "false");

    fireEvent.click(tool("Send backward"));
    fireEvent.click(tool("Delete"));
    expect(current.front.items).toHaveLength(1);
    expect(screen.queryByTestId("item-toolbar")).toBeNull();

    fireEvent.keyDown(window, { key: "z", ctrlKey: true });
    expect(current.front.items).toHaveLength(2);
  });

  it("duplicating is one undo step", () => {
    render(<Host initial={start()} />);
    fireEvent.click(screen.getAllByRole("button", { name: /^Decoration$/ })[0]!);
    fireEvent.click(within(screen.getByTestId("item-toolbar")).getByLabelText("Duplicate"));
    expect(current.front.items).toHaveLength(2);
    fireEvent.keyDown(window, { key: "z", ctrlKey: true });
    expect(current.front.items).toHaveLength(1);
  });
});
