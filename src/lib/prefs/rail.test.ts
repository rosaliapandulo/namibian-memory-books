import { describe, expect, it } from "vitest";
import { applyOrder, edgeMessage, inOrder, moveBy, moveMessage, moveToIndex, nearestSlot, passedThreshold, positionIn, toStored } from "./rail";
import { parsePrefs } from "./prefs";

const D = ["photos", "text", "layouts", "cover", "clipart", "border", "background", "themes", "product"];

describe("applyOrder", () => {
  it("returns the defaults when nothing is saved", () => {
    expect(applyOrder(D, [])).toEqual(D);
    expect(applyOrder(D, undefined)).toEqual(D);
  });
  it("applies a saved order", () => {
    expect(applyOrder(["a", "b", "c"], ["c", "a", "b"])).toEqual(["c", "a", "b"]);
  });
  it("ignores unknown ids and repeats", () => {
    expect(applyOrder(["a", "b", "c"], ["zzz", "c", "c", "a"])).toEqual(["c", "a", "b"]);
  });
  it("appends new tabs and restores missing ones", () => {
    expect(applyOrder(["a", "b", "c", "d"], ["c", "a"])).toEqual(["c", "a", "b", "d"]);
  });
  it("survives damaged data and never loses a tab", () => {
    for (const bad of [null, 5, "x", {}, [1, null, {}], [["a"]], true]) {
      const out = applyOrder(D, bad);
      expect([...out].sort()).toEqual([...D].sort());
    }
  });
  it("is a permutation for a damaged stored value read through parsePrefs", () => {
    const p = parsePrefs({ railOrder: ["text", 7, "ghost", "photos", "text"] });
    const out = applyOrder(D, p.railOrder);
    expect(out.slice(0, 2)).toEqual(["text", "photos"]);
    expect(out).toHaveLength(D.length);
  });
});

describe("moving", () => {
  const main = ["photos", "text", "layouts", "cover"];
  it("moves down and up by one", () => {
    expect(moveBy(D, main, "photos", 1).slice(0, 4)).toEqual(["text", "photos", "layouts", "cover"]);
    expect(moveBy(D, main, "cover", -1).slice(0, 4)).toEqual(["photos", "text", "cover", "layouts"]);
  });
  it("does nothing at the ends", () => {
    expect(moveBy(D, main, "photos", -1)).toEqual(D);
    expect(moveBy(D, main, "cover", 1)).toEqual(D);
  });
  it("keeps other groups where they are", () => {
    const out = moveBy(D, main, "photos", 3);
    expect(out.slice(4)).toEqual(D.slice(4));
    expect(out.slice(0, 4)).toEqual(["text", "layouts", "cover", "photos"]);
  });
  it("works when groups are interleaved", () => {
    const order = ["a", "x", "b", "y", "c"];
    expect(moveToIndex(order, ["a", "b", "c"], "c", 0)).toEqual(["c", "x", "a", "y", "b"]);
  });
  it("clamps the index and ignores unknown ids", () => {
    expect(moveToIndex(D, main, "photos", 99).slice(0, 4)).toEqual(["text", "layouts", "cover", "photos"]);
    expect(moveToIndex(D, main, "nope", 1)).toEqual(D);
    expect(moveToIndex(D, main, "text", Number.NaN)).toEqual(D);
  });
  it("reports position and order inside a group", () => {
    expect(positionIn(D, main, "layouts")).toEqual({ index: 2, total: 4 });
    expect(inOrder(["c", "a"], ["a", "b", "c"])).toEqual(["c", "a", "b"]);
  });
});

describe("reset and storage form", () => {
  it("stores nothing when the order is the default", () => {
    expect(toStored(D, D)).toEqual([]);
    expect(toStored(moveBy(D, D, "photos", 1), D)).toHaveLength(D.length);
  });
});

describe("drag maths and wording", () => {
  it("needs 6 px of movement", () => {
    expect(passedThreshold(3, 3)).toBe(false);
    expect(passedThreshold(0, 5.9)).toBe(false);
    expect(passedThreshold(6, 0)).toBe(true);
  });
  it("finds the nearest slot", () => {
    expect(nearestSlot([10, 70, 130], 80)).toBe(1);
    expect(nearestSlot([10, 70, 130], -50)).toBe(0);
    expect(nearestSlot([10, 70, 130], 500)).toBe(2);
    expect(nearestSlot([], 5)).toBe(0);
  });
  it("words the announcement", () => {
    expect(moveMessage("Photos", 1, 8)).toBe("Moved Photos to position 2 of 8");
    expect(edgeMessage("Photos", 0)).toBe("Photos is already first");
    expect(edgeMessage("Cover", 3)).toBe("Cover is already last");
  });
});
