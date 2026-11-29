import { describe, expect, it } from "vitest";
import { isDialogOpen, isTypingTarget, shortcutFor } from "./editor-shortcuts";

const key = (k: string, mods: Partial<{ ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }> = {}) =>
  ({ key: k, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...mods });

describe("shortcutFor", () => {
  it("maps undo and redo for Ctrl and Cmd", () => {
    expect(shortcutFor(key("z", { ctrlKey: true }))).toEqual({ type: "undo" });
    expect(shortcutFor(key("Z", { metaKey: true }))).toEqual({ type: "undo" });
    expect(shortcutFor(key("y", { ctrlKey: true }))).toEqual({ type: "redo" });
    expect(shortcutFor(key("z", { ctrlKey: true, shiftKey: true }))).toEqual({ type: "redo" });
    expect(shortcutFor(key("Z", { metaKey: true, shiftKey: true }))).toEqual({ type: "redo" });
  });
  it("does not treat a bare letter as a shortcut", () => {
    expect(shortcutFor(key("z"))).toBeNull();
    expect(shortcutFor(key("y"))).toBeNull();
  });
  it("maps Delete and Backspace to delete", () => {
    expect(shortcutFor(key("Delete"))).toEqual({ type: "delete" });
    expect(shortcutFor(key("Backspace"))).toEqual({ type: "delete" });
  });
  it("nudges one percent, or five with Shift", () => {
    expect(shortcutFor(key("ArrowLeft"))).toEqual({ type: "nudge", dx: -1, dy: 0 });
    expect(shortcutFor(key("ArrowRight"))).toEqual({ type: "nudge", dx: 1, dy: 0 });
    expect(shortcutFor(key("ArrowUp"))).toEqual({ type: "nudge", dx: 0, dy: -1 });
    expect(shortcutFor(key("ArrowDown", { shiftKey: true }))).toEqual({ type: "nudge", dx: 0, dy: 5 });
  });
  it("leaves browser and system combinations alone", () => {
    expect(shortcutFor(key("ArrowLeft", { altKey: true }))).toBeNull();
    expect(shortcutFor(key("ArrowLeft", { ctrlKey: true }))).toBeNull();
    expect(shortcutFor(key("Delete", { ctrlKey: true }))).toBeNull();
    expect(shortcutFor(key("Backspace", { altKey: true }))).toBeNull();
    expect(shortcutFor(key("z", { ctrlKey: true, altKey: true }))).toBeNull();
  });
});

describe("isTypingTarget", () => {
  const make = (html: string) => { const d = document.createElement("div"); d.innerHTML = html; document.body.append(d); return d.firstElementChild as HTMLElement; };
  it("is true for inputs, textareas, selects and editable regions", () => {
    expect(isTypingTarget(make("<input />"))).toBe(true);
    expect(isTypingTarget(make("<textarea></textarea>"))).toBe(true);
    expect(isTypingTarget(make("<select><option>a</option></select>"))).toBe(true);
    expect(isTypingTarget(make('<div contenteditable="true"><span id="in">x</span></div>').querySelector("#in"))).toBe(true);
    expect(isTypingTarget(make('<div role="textbox"></div>'))).toBe(true);
  });
  it("is false for buttons, the page body and nothing", () => {
    expect(isTypingTarget(make("<button>ok</button>"))).toBe(false);
    expect(isTypingTarget(document.body)).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe("isDialogOpen", () => {
  it("is true while a dialog is on the page", () => {
    document.body.innerHTML = "";
    expect(isDialogOpen(document)).toBe(false);
    document.body.innerHTML = '<div role="dialog"></div>';
    expect(isDialogOpen(document)).toBe(true);
    document.body.innerHTML = '<div role="alertdialog"></div>';
    expect(isDialogOpen(document)).toBe(true);
    document.body.innerHTML = "";
  });
});
