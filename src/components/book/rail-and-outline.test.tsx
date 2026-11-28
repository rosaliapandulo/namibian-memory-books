import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { TaskOutline } from "./TaskOutline";
import { RailGrip, useRailReorder } from "./RailReorder";
import { __resetPrefsCacheForTests, getPrefs, resetPrefs, setPrefs } from "@/lib/prefs/prefs";
import { railGroups, TOOL_LABELS, type RailTool } from "@/lib/book/simple-mode";
import { TASK_OUTLINES } from "@/lib/book/task-outlines";

// jsdom has no PointerEvent: a small stand-in that carries the fields the rail reads.
class FakePointerEvent extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) { super(type, init); this.pointerId = init.pointerId ?? 0; this.pointerType = init.pointerType ?? "mouse"; }
}
(globalThis as { PointerEvent?: unknown }).PointerEvent = FakePointerEvent;

beforeEach(() => {
  localStorage.clear();
  __resetPrefsCacheForTests();
  resetPrefs();
});
afterEach(cleanup);

describe("TaskOutline", () => {
  it("shows the steps with the current one marked, and Close hides it for now only", () => {
    const { unmount } = render(<TaskOutline id="autofill" current={2} />);
    const steps = screen.getAllByRole("listitem");
    expect(steps).toHaveLength(TASK_OUTLINES.autofill.steps.length);
    expect(steps[2]!.getAttribute("aria-current")).toBe("step");
    expect(steps[0]!.getAttribute("aria-current")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("list")).toBeNull();
    expect(getPrefs().dismissedHints).toEqual([]);
    unmount();
    render(<TaskOutline id="autofill" />);
    expect(screen.getByRole("list")).toBeTruthy();
  });

  it("Don't show again stores outline:<id>, and the link always brings it back", () => {
    render(<TaskOutline id="order" />);
    fireEvent.click(screen.getByRole("button", { name: "Don't show again" }));
    expect(getPrefs().dismissedHints).toEqual(["outline:order"]);
    expect(screen.queryByRole("list")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /How this works/ }));
    expect(screen.getByRole("list")).toBeTruthy();
  });

  it("hints off stops the automatic showing but keeps the link", () => {
    setPrefs({ hintsOff: true });
    render(<TaskOutline id="preview" />);
    expect(screen.queryByRole("list")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /How this works/ }));
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(3);
  });

  it("auto={false} starts as a link only", () => {
    render(<TaskOutline id="finishing" auto={false} />);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByRole("button", { name: /How this works/ }).className).toContain("min-h-11");
  });
});

function Rail({ simple = true }: { simple?: boolean }) {
  const [saved, setSaved] = useState<string[]>(getPrefs().railOrder);
  const groups = railGroups(simple, saved);
  const rail = useRailReorder({
    order: [...groups.main, ...groups.more],
    groupOf: (id) => (groups.more.includes(id as RailTool) ? groups.more : groups.main),
    labels: TOOL_LABELS,
    onOrder: (next) => { setSaved(next); setPrefs({ railOrder: next }); },
  });
  return (
    <nav ref={rail.navRef} aria-label="Editor tools">
      {rail.liveRegion}
      {[...groups.main, ...groups.more].map((id) => <button key={id} type="button" {...rail.bind(id)}>{TOOL_LABELS[id]}<RailGrip /></button>)}
    </nav>
  );
}

const names = () => screen.getAllByRole("button").map((b) => b.textContent);

describe("tool rail keyboard reordering", () => {
  it("Alt+ArrowDown moves a tab inside its group, announces it and keeps focus", () => {
    render(<Rail />);
    const photos = screen.getByRole("button", { name: "Photos" });
    photos.focus();
    fireEvent.keyDown(photos, { key: "ArrowDown", altKey: true });
    expect(names().slice(0, 3)).toEqual(["Text", "Photos", "Layouts"]);
    expect(document.querySelector("[data-rail-live]")!.textContent).toBe("Moved Photos to position 2 of 4");
    expect(document.activeElement?.textContent).toBe("Photos");
    expect(getPrefs().railOrder[0]).toBe("text");
  });

  it("Alt+ArrowLeft and Right work too, plain arrows do nothing", () => {
    render(<Rail />);
    const text = screen.getByRole("button", { name: "Text" });
    fireEvent.keyDown(text, { key: "ArrowLeft", altKey: true });
    expect(names().slice(0, 2)).toEqual(["Text", "Photos"]);
    fireEvent.keyDown(screen.getByRole("button", { name: "Text" }), { key: "ArrowDown" });
    expect(names().slice(0, 2)).toEqual(["Text", "Photos"]);
  });

  it("says so at the ends and never leaves its group", () => {
    render(<Rail />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Photos" }), { key: "ArrowUp", altKey: true });
    expect(document.querySelector("[data-rail-live]")!.textContent).toBe("Photos is already first");
    fireEvent.keyDown(screen.getByRole("button", { name: "Cover" }), { key: "ArrowDown", altKey: true });
    expect(document.querySelector("[data-rail-live]")!.textContent).toBe("Cover is already last");
    expect(names().slice(0, 4)).toEqual(["Photos", "Text", "Layouts", "Cover"]);
  });

  it("a damaged saved order still shows every tab", () => {
    setPrefs({ railOrder: ["ghost", "cover", "cover", "photos"] });
    render(<Rail />);
    expect(names()).toHaveLength(9);
    expect(names().slice(0, 2)).toEqual(["Cover", "Photos"]);
  });

  it("gives every tab a grip that is hidden from screen readers, and a shortcut description", () => {
    const { container } = render(<Rail />);
    expect(container.querySelectorAll("[data-rail-grip][aria-hidden='true']")).toHaveLength(9);
    expect(screen.getByRole("button", { name: "Photos" }).getAttribute("aria-describedby")).toBeTruthy();
  });

  it("a mouse press that moves less than 6 px is a plain click (no drag, no transform)", () => {
    render(<Rail />);
    const photos = screen.getByRole("button", { name: "Photos" });
    act(() => {
      fireEvent.pointerDown(photos, { button: 0, pointerId: 1, pointerType: "mouse", clientX: 10, clientY: 10 });
      fireEvent.pointerMove(photos, { pointerId: 1, pointerType: "mouse", clientX: 13, clientY: 12 });
      fireEvent.pointerUp(photos, { pointerId: 1, pointerType: "mouse", clientX: 13, clientY: 12 });
    });
    expect(photos.style.transform).toBe("");
    expect(photos.hasAttribute("data-rail-dragging")).toBe(false);
  });

  it("past 6 px it translates the tab once per move, and Escape puts it back with no change", () => {
    render(<Rail />);
    const photos = screen.getByRole("button", { name: "Photos" });
    photos.setPointerCapture = () => {};
    photos.releasePointerCapture = () => {};
    act(() => {
      fireEvent.pointerDown(photos, { button: 0, pointerId: 2, pointerType: "mouse", clientX: 10, clientY: 10 });
      fireEvent.pointerMove(photos, { pointerId: 2, pointerType: "mouse", clientX: 10, clientY: 40 });
    });
    expect(photos.style.transform).toContain("translate3d");
    expect(photos.getAttribute("data-rail-dragging")).toBe("true");
    act(() => { fireEvent.keyDown(window, { key: "Escape" }); });
    expect(photos.style.transform).toBe("");
    expect(names().slice(0, 2)).toEqual(["Photos", "Text"]);
    expect(getPrefs().railOrder).toEqual([]);
  });

  it("touch outside the grip never starts a drag, so the rail can still scroll", () => {
    render(<Rail />);
    const photos = screen.getByRole("button", { name: "Photos" });
    act(() => {
      fireEvent.pointerDown(photos, { button: 0, pointerId: 3, pointerType: "touch", clientX: 10, clientY: 10 });
      fireEvent.pointerMove(photos, { pointerId: 3, pointerType: "touch", clientX: 10, clientY: 60 });
    });
    expect(photos.style.transform).toBe("");
  });
});
