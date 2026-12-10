import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StudioPageCarousel } from "./StudioPageCarousel";

const fixture = vi.hoisted(() => ({
  listeners: new Map<string, () => void>(),
  index: 0,
}));
vi.mock("embla-carousel-react", () => {
  const api = {
    on(name: string, listener: () => void) { fixture.listeners.set(name, listener); return api; },
    off(name: string) { fixture.listeners.delete(name); return api; },
    scrollTo(index: number) { fixture.index = index; },
    selectedScrollSnap() { return fixture.index; },
  };
  return { default: () => [() => undefined, api] };
});

function setup() {
  fixture.index = 0;
  const onSelect = vi.fn();
  render(<StudioPageCarousel labels={["Front cover", "Page 1", "Page 2"]} activeIndex={0} onSelect={onSelect}>
    {[<button key="front">Front cover</button>, <button key="one">Page 1</button>, <button key="two">Page 2</button>]}
  </StudioPageCarousel>);
  return onSelect;
}

describe("editor thumbnail tray", () => {
  it("moves selection and keyboard focus across the artwork cards", () => {
    const onSelect = setup();
    const front = screen.getByRole("button", { name: "Front cover" });
    front.focus();
    fireEvent.keyDown(front, { key: "ArrowRight" });
    expect(onSelect).toHaveBeenLastCalledWith(1);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 1" }));
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(onSelect).toHaveBeenLastCalledWith(2);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Page 2" }));
  });

  it("opens the book page when a drag settles on a different snap", () => {
    const onSelect = setup();
    fixture.listeners.get("pointerDown")?.();
    fixture.index = 2;
    fixture.listeners.get("settle")?.();
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(2);
  });
});
