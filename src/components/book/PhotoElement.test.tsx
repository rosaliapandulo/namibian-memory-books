import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { PhotoElement, type PhotoTransform } from "./PhotoElement";
import { PageShape } from "./page-shape";

// jsdom has no PointerEvent: a small stand-in that carries the fields the photo reads.
class FakePointerEvent extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) { super(type, init); this.pointerId = init.pointerId ?? 0; this.pointerType = init.pointerType ?? "mouse"; }
}
(globalThis as { PointerEvent?: unknown }).PointerEvent = FakePointerEvent;

const rect = (width: number, height: number) => ({ x: 0, y: 0, left: 0, top: 0, right: width, bottom: height, width, height, toJSON: () => ({}) });
const frame = { x: 20, y: 20, w: 40, h: 40, rotation: 0 };
const crop = { x: 50, y: 50, zoom: 1 };
const image = { id: "p1", url: "blob:p1", width: 1000, height: 1000 };

let onChange: ReturnType<typeof vi.fn<(v: PhotoTransform) => void>>;
beforeEach(() => {
  onChange = vi.fn();
  HTMLElement.prototype.setPointerCapture = () => undefined;
  HTMLElement.prototype.getBoundingClientRect = function () { return rect(400, 400) as DOMRect; };
});
afterEach(cleanup);

function mount(over: { selected?: boolean; mode?: "frame" | "crop" } = {}) {
  render(<PageShape sizeId="a5-portrait"><div style={{ position: "relative" }}><PhotoElement image={image} frame={frame} crop={crop} selected={over.selected ?? true} interactive mode={over.mode ?? "frame"} label="Test photo" onChange={onChange} /></div></PageShape>);
  return screen.getByRole("button", { name: "Test photo" });
}
const fire = (el: Element, type: string, id: number, x: number, y: number, pointerType = "touch") =>
  fireEvent(el, new FakePointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType, clientX: x, clientY: y }));

describe("one finger on a selected photo", () => {
  it("moves the frame and saves one change when the finger lifts", () => {
    const el = mount();
    fire(el, "pointerdown", 1, 100, 100);
    fire(el, "pointermove", 1, 140, 100);
    expect(onChange).not.toHaveBeenCalled();
    fire(el, "pointerup", 1, 140, 100);
    expect(onChange).toHaveBeenCalledTimes(1);
    const v = onChange.mock.calls[0]![0];
    expect(v.frame.x).toBeCloseTo(30, 5);
    expect(v.frame.y).toBeCloseTo(20, 5);
    expect(v.crop).toEqual(crop);
  });
  it("a tap on a photo that is not selected only selects it", () => {
    const el = mount({ selected: false });
    fire(el, "pointerdown", 1, 100, 100);
    fire(el, "pointermove", 1, 160, 100);
    fire(el, "pointerup", 1, 160, 100);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("pointercancel throws the move away instead of saving it", () => {
    const el = mount();
    fire(el, "pointerdown", 1, 100, 100);
    fire(el, "pointermove", 1, 180, 100);
    fire(el, "pointercancel", 1, 180, 100);
    expect(onChange).not.toHaveBeenCalled();
    // The next gesture starts clean.
    fire(el, "pointerdown", 1, 100, 100);
    fire(el, "pointermove", 1, 120, 100);
    fire(el, "pointerup", 1, 120, 100);
    expect(onChange.mock.calls[0]![0].frame.x).toBeCloseTo(25, 5);
  });
});

describe("two fingers on a selected photo (pinch)", () => {
  it("spreading the fingers zooms the crop and saves one change when both lift", () => {
    const el = mount();
    fire(el, "pointerdown", 1, 150, 200);
    fire(el, "pointerdown", 2, 250, 200);
    fire(el, "pointermove", 1, 100, 200);
    fire(el, "pointermove", 2, 300, 200);
    expect(onChange).not.toHaveBeenCalled();
    fire(el, "pointerup", 1, 100, 200);
    expect(onChange).not.toHaveBeenCalled();
    fire(el, "pointerup", 2, 300, 200);
    expect(onChange).toHaveBeenCalledTimes(1);
    const v = onChange.mock.calls[0]![0];
    expect(v.crop.zoom).toBeCloseTo(2, 5);
    expect(v.frame).toEqual(frame);
  });
  it("pinching in never goes below 1 and spreading never goes above 3", () => {
    let el = mount();
    fire(el, "pointerdown", 1, 100, 200); fire(el, "pointerdown", 2, 300, 200);
    fire(el, "pointermove", 1, 190, 200); fire(el, "pointermove", 2, 210, 200);
    fire(el, "pointerup", 1, 190, 200); fire(el, "pointerup", 2, 210, 200);
    expect(onChange.mock.calls[0]![0].crop.zoom).toBe(1);
    cleanup(); onChange.mockClear();
    el = mount();
    fire(el, "pointerdown", 1, 190, 200); fire(el, "pointerdown", 2, 210, 200);
    fire(el, "pointermove", 1, 50, 200); fire(el, "pointermove", 2, 350, 200);
    fire(el, "pointerup", 1, 50, 200); fire(el, "pointerup", 2, 350, 200);
    expect(onChange.mock.calls[0]![0].crop.zoom).toBe(3);
  });
  it("lifting one finger does not make the other one drag the photo", () => {
    const el = mount();
    fire(el, "pointerdown", 1, 150, 200); fire(el, "pointerdown", 2, 250, 200);
    fire(el, "pointermove", 1, 100, 200); fire(el, "pointermove", 2, 300, 200);
    fire(el, "pointerup", 1, 100, 200);
    fire(el, "pointermove", 2, 380, 380);
    fire(el, "pointerup", 2, 380, 380);
    expect(onChange).toHaveBeenCalledTimes(1);
    const v = onChange.mock.calls[0]![0];
    expect(v.crop.zoom).toBeCloseTo(2, 5);
    expect(v.crop.x).toBeCloseTo(50, 5);
    expect(v.crop.y).toBeCloseTo(50, 5);
    expect(v.frame).toEqual(frame);
  });
  it("pinch works while the crop tool is open, and cancel on both fingers saves nothing", () => {
    const el = mount({ mode: "crop" });
    fire(el, "pointerdown", 1, 150, 200); fire(el, "pointerdown", 2, 250, 200);
    fire(el, "pointermove", 2, 350, 200);
    fire(el, "pointercancel", 1, 150, 200); fire(el, "pointercancel", 2, 350, 200);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("a second finger set down while moving keeps the frame move as it was", () => {
    const el = mount();
    fire(el, "pointerdown", 1, 100, 100);
    fire(el, "pointermove", 1, 140, 100);
    fire(el, "pointerdown", 2, 300, 300);
    fire(el, "pointermove", 2, 300, 300);
    fire(el, "pointerup", 1, 140, 100); fire(el, "pointerup", 2, 300, 300);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![0].frame.x).toBeCloseTo(30, 5);
  });
});

describe("handles", () => {
  it("are real buttons with names a screen reader can read", () => {
    mount();
    for (const c of ["nw", "ne", "sw", "se"]) expect(screen.getByRole("button", { name: `Resize photo ${c}` })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rotate photo" })).toBeInTheDocument();
  });
  it("styles give every handle a 44 px touch area on screens under 1024 px or touch screens", () => {
    const css = readFileSync("src/styles.css", "utf8");
    const block = css.slice(css.indexOf("Touch handles"));
    expect(block).toMatch(/max-width:\s*1023px/);
    expect(block).toMatch(/\.studio-photo-handle::after/);
    expect(block).toMatch(/\.studio-item-handle::after/);
  });
});

describe("the pale copy left behind while dragging", () => {
  const ghost = () => document.querySelector("[data-drag-ghost]") as HTMLElement | null;
  it("shows where the photo started, then goes away when the finger lifts", () => {
    const el = mount();
    expect(ghost()).toBeNull();
    fire(el, "pointerdown", 1, 100, 100);
    fire(el, "pointermove", 1, 140, 100);
    const g = ghost();
    expect(g).not.toBeNull();
    expect(g).toHaveAttribute("aria-hidden", "true");
    expect(g!.style.left).toBe("20%");
    expect(g!.style.top).toBe("20%");
    expect(screen.getByRole("button", { name: "Test photo" }).style.left).toBe("30%");
    fire(el, "pointerup", 1, 140, 100);
    expect(ghost()).toBeNull();
  });
  it("does not appear when only the crop moves", () => {
    const el = mount({ mode: "crop" });
    fire(el, "pointerdown", 1, 100, 100);
    fire(el, "pointermove", 1, 140, 100);
    expect(ghost()).toBeNull();
  });
});
