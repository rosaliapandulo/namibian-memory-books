import { describe, expect, it } from "vitest";
import { clearHistory, createHistory, recordChange, redoStep, undoStep, undoTo } from "./design-history";

describe("design history", () => {
  it("records a change as one undo step and clears redo", () => {
    const h = createHistory<string>();
    recordChange(h, "a");
    h.future.push("zzz");
    recordChange(h, "b");
    expect(h.past).toEqual(["a", "b"]);
    expect(h.future).toEqual([]);
  });

  it("keeps at most 40 steps", () => {
    const h = createHistory<number>();
    for (let i = 0; i < 60; i++) recordChange(h, i);
    expect(h.past).toHaveLength(40);
    expect(h.past[0]).toBe(20);
  });

  it("undo and redo walk back and forth", () => {
    const h = createHistory<string>();
    recordChange(h, "one");
    expect(undoStep(h, "two")).toBe("one");
    expect(h.future).toEqual(["two"]);
    expect(redoStep(h, "one")).toBe("two");
    expect(h.past).toEqual(["one"]);
    expect(undoStep(createHistory<string>(), "x")).toBeUndefined();
    expect(redoStep(createHistory<string>(), "x")).toBeUndefined();
  });

  it("a look change recorded from outside is undone by one Ctrl+Z", () => {
    const h = createHistory<string>();
    recordChange(h, "before look");
    expect(undoStep(h, "after look")).toBe("before look");
  });

  it("the toast Undo takes the step back out of the history", () => {
    const h = createHistory<string>();
    recordChange(h, "before");
    undoTo(h, "before", "after");
    expect(h.past).toEqual([]);
    expect(h.future).toEqual(["after"]);
  });

  it("the toast Undo leaves the history alone when more edits followed", () => {
    const h = createHistory<string>();
    recordChange(h, "before");
    recordChange(h, "after look");
    undoTo(h, "before", "later edit");
    expect(h.past).toEqual(["before", "after look"]);
  });

  it("clear forgets everything (a different book was opened)", () => {
    const h = createHistory<string>();
    recordChange(h, "a"); h.future.push("b");
    clearHistory(h);
    expect(h.past).toEqual([]);
    expect(h.future).toEqual([]);
  });
});
