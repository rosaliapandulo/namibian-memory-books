import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PinStar } from "./PinStar";
import { QuickRow } from "./QuickRow";
import { CollapsibleSection } from "./CollapsibleSection";
import { Hint } from "./Hint";
import { __resetPrefsCacheForTests, getPrefs, resetPrefs, setPrefs } from "@/lib/prefs/prefs";

beforeEach(() => {
  localStorage.clear();
  __resetPrefsCacheForTests();
  resetPrefs();
});
afterEach(cleanup);

describe("PinStar", () => {
  it("is a labelled toggle", () => {
    const onToggle = vi.fn();
    render(<PinStar name="Oryx" pressed={false} onToggle={onToggle} />);
    const b = screen.getByRole("button", { name: "Pin Oryx" });
    expect(b.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(b);
    expect(onToggle).toHaveBeenCalledOnce();
    expect(b.className).toContain("pointer:coarse");
  });
});

describe("QuickRow", () => {
  it("renders nothing when both rows are empty", () => {
    const { container } = render(<QuickRow pinned={[]} recent={[]} />);
    expect(container.firstChild).toBeNull();
  });
  it("shows only the rows that have items and runs the item action", () => {
    const onUse = vi.fn();
    render(<QuickRow pinned={[]} recent={[{ id: "a", label: "Oryx clip art", content: "o", onUse }]} />);
    expect(screen.queryByText("Pinned")).toBeNull();
    expect(screen.getByText("Recent")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Oryx clip art/ }));
    expect(onUse).toHaveBeenCalledOnce();
  });
});

describe("CollapsibleSection", () => {
  it("is open by default, closes, and remembers", () => {
    const { unmount } = render(<CollapsibleSection id="t1" title="Options"><p>body</p></CollapsibleSection>);
    const b = screen.getByRole("button", { name: /Options/ });
    expect(b.getAttribute("aria-expanded")).toBe("true");
    expect(b.getAttribute("aria-controls")).toBeTruthy();
    fireEvent.click(b);
    expect(b.getAttribute("aria-expanded")).toBe("false");
    expect(getPrefs().collapsed).toEqual({ t1: true });
    unmount();
    render(<CollapsibleSection id="t1" title="Options"><p>body</p></CollapsibleSection>);
    expect(screen.getByRole("button", { name: /Options/ }).getAttribute("aria-expanded")).toBe("false");
  });
});

describe("Hint", () => {
  it("shows after mount, can be closed for good, and obeys hints off", () => {
    const { unmount } = render(<Hint id="h1">Try this.</Hint>);
    expect(screen.getByRole("note").textContent).toContain("Try this.");
    fireEvent.click(screen.getByRole("button", { name: "Close hint" }));
    expect(screen.queryByRole("note")).toBeNull();
    expect(getPrefs().dismissedHints).toEqual(["h1"]);
    unmount();
    render(<Hint id="h1">Try this.</Hint>);
    expect(screen.queryByRole("note")).toBeNull();
  });
  it("Don't show hints again turns every hint off, and the switch brings them back", () => {
    render(<><Hint id="a">One</Hint><Hint id="b">Two</Hint></>);
    fireEvent.click(screen.getAllByRole("button", { name: "Don't show hints again" })[0]!);
    expect(getPrefs().hintsOff).toBe(true);
    expect(screen.queryAllByRole("note")).toHaveLength(0);
    act(() => setPrefs({ hintsOff: false }));
    expect(screen.queryAllByRole("note")).toHaveLength(2);
  });
});

describe("ClipartPicker filters", () => {
  const pieces = () => screen.queryAllByRole("button").filter((b) => b.hasAttribute("aria-pressed") && /clip art$/.test(b.getAttribute("aria-label") ?? "") && !/^(Pin|Unpin) /.test(b.getAttribute("aria-label") ?? ""));
  it("choosing a category clears a leftover art style so the list is not blank", async () => {
    const { ClipartPicker } = await import("./ClipartPicker");
    const onPick = vi.fn();
    render(<ClipartPicker onPick={onPick} />);
    fireEvent.click(screen.getByRole("button", { name: "Watercolour" }));
    fireEvent.click(screen.getByRole("button", { name: "Kids" }));
    expect(screen.getByRole("button", { name: "All styles" }).getAttribute("aria-pressed")).toBe("true");
    expect(pieces()).toHaveLength(24);
    fireEvent.click(screen.getByRole("button", { name: "Happy sun clip art" }));
    expect(onPick).toHaveBeenCalledWith("kids-sun");
  }, 20000);
  it("a category and style with nothing in it says so, never 'Nothing matches' an empty search", async () => {
    const { ClipartPicker } = await import("./ClipartPicker");
    render(<ClipartPicker onPick={() => undefined} />);
    fireEvent.click(screen.getByRole("button", { name: "Kids" }));
    fireEvent.click(screen.getByRole("button", { name: "Watercolour" }));
    expect(pieces()).toHaveLength(0);
    expect(document.body.textContent).not.toContain("Nothing matches “”");
    expect(screen.getByText(/No Kids pictures in this art style/)).toBeTruthy();
  });
  it("shows what the collapsed sections hold, so the active filter is never hidden", async () => {
    const { ClipartPicker } = await import("./ClipartPicker");
    render(<ClipartPicker onPick={() => undefined} themeId="baby" />);
    expect(screen.queryByText(/^Showing:/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Categories/ }));
    fireEvent.click(screen.getByRole("button", { name: "Watercolour" }));
    expect(screen.getAllByText(/^Showing: Baby, Watercolour$/).length).toBeGreaterThan(0);
  }, 20000);
  it("keeps captions at 12px or more and gives chips and search a 44px touch size", async () => {
    const { ClipartPicker } = await import("./ClipartPicker");
    render(<ClipartPicker onPick={() => undefined} />);
    expect(document.body.innerHTML).not.toMatch(/text-\[(?:9|10|11)px\]/);
    for (const name of ["Watercolour", "Kids"]) expect(screen.getByRole("button", { name }).className).toContain("touch-target");
    expect(screen.getByLabelText("Search clip art").className).toContain("touch-target");
  }, 20000);
});
