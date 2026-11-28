import { describe, expect, it } from "vitest";
import {
  PINS_MAX, RECENTS_SHOWN, RECENTS_STORED,
  dismissHint, isCollapsed, isHintVisible, isPinned, listFor, pushRecent,
  recentsShown, recordsWithPinToggled, recordsWithRecent, togglePin, withCollapsed,
} from "./personal";

describe("recents", () => {
  it("puts the newest first and removes the older copy", () => {
    expect(pushRecent(["a", "b", "c"], "b")).toEqual(["b", "a", "c"]);
    expect(pushRecent([], "x")).toEqual(["x"]);
  });
  it("stores up to 24 and shows 12", () => {
    let l: string[] = [];
    for (let i = 0; i < 40; i++) l = pushRecent(l, `i${i}`);
    expect(l).toHaveLength(RECENTS_STORED);
    expect(l[0]).toBe("i39");
    expect(recentsShown(l)).toHaveLength(RECENTS_SHOWN);
  });
  it("hides items that no longer exist before capping", () => {
    expect(recentsShown(["a", "gone", "b"], (id) => id !== "gone")).toEqual(["a", "b"]);
  });
  it("copes with damaged data", () => {
    for (const bad of [undefined, null, 5, "x", {}, [1, null, ""]]) expect(pushRecent(bad, "a")).toEqual(["a"]);
    expect(pushRecent(["a"], "")).toEqual(["a"]);
    expect(recentsShown("nope")).toEqual([]);
  });
  it("updates one kind and keeps the others", () => {
    const r = recordsWithRecent({ layout: ["l1"], clipart: ["c1"] }, "clipart", "c2");
    expect(r).toEqual({ layout: ["l1"], clipart: ["c2", "c1"] });
    expect(recordsWithRecent(null, "x", "a")).toEqual({ x: ["a"] });
    expect(recordsWithRecent([], "x", "a")).toEqual({ x: ["a"] });
  });
});

describe("pins", () => {
  it("toggles on and off", () => {
    expect(togglePin([], "a")).toEqual(["a"]);
    expect(togglePin(["a", "b"], "a")).toEqual(["b"]);
    expect(togglePin(["a"], "b")).toEqual(["a", "b"]);
    expect(isPinned(["a"], "a")).toBe(true);
    expect(isPinned(undefined, "a")).toBe(false);
  });
  it("keeps at most 60, dropping the oldest", () => {
    let l: string[] = [];
    for (let i = 0; i < PINS_MAX + 5; i++) l = togglePin(l, `p${i}`);
    expect(l).toHaveLength(PINS_MAX);
    expect(l[l.length - 1]).toBe(`p${PINS_MAX + 4}`);
  });
  it("copes with damaged data and updates one kind", () => {
    expect(togglePin("junk", "a")).toEqual(["a"]);
    expect(togglePin(["a"], "")).toEqual(["a"]);
    expect(recordsWithPinToggled({ layout: ["l1"], bad: "x" }, "clipart", "c1")).toEqual({ layout: ["l1"], bad: [], clipart: ["c1"] });
    expect(listFor({ a: ["x"] }, "a")).toEqual(["x"]);
    expect(listFor({ a: ["x"] }, "constructor")).toEqual([]);
    expect(listFor(null, "a")).toEqual([]);
  });
});

describe("collapsed sections", () => {
  it("are open by default", () => {
    expect(isCollapsed({}, "s")).toBe(false);
    expect(isCollapsed(undefined, "s")).toBe(false);
    expect(isCollapsed({ s: "yes" }, "s")).toBe(false);
  });
  it("close, and opening removes the entry", () => {
    const closed = withCollapsed({ other: true }, "s", true);
    expect(closed).toEqual({ other: true, s: true });
    expect(isCollapsed(closed, "s")).toBe(true);
    expect(withCollapsed(closed, "s", false)).toEqual({ other: true });
  });
  it("cope with damaged data", () => {
    expect(withCollapsed(null, "s", true)).toEqual({ s: true });
    expect(withCollapsed([true], "s", false)).toEqual({});
    expect(withCollapsed({ a: 1, b: false }, "s", true)).toEqual({ s: true });
  });
});

describe("hints", () => {
  it("show until dismissed or switched off", () => {
    expect(isHintVisible(false, [], "h")).toBe(true);
    expect(isHintVisible(false, ["h"], "h")).toBe(false);
    expect(isHintVisible(true, [], "h")).toBe(false);
    expect(isHintVisible(false, ["other"], "h")).toBe(true);
  });
  it("dismiss one without duplicates", () => {
    expect(dismissHint([], "h")).toEqual(["h"]);
    expect(dismissHint(["h"], "h")).toEqual(["h"]);
    expect(dismissHint(["a"], "h")).toEqual(["a", "h"]);
  });
  it("cope with damaged data", () => {
    expect(isHintVisible(undefined, "junk", "h")).toBe(true);
    expect(dismissHint(null, "h")).toEqual(["h"]);
    expect(dismissHint(["a"], "")).toEqual(["a"]);
  });
});
