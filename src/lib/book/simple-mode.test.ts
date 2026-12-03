import { describe, expect, it } from "vitest";
import { MORE_TOOLS, SIMPLE_MAIN_TOOLS, SIMPLE_MODE_KEY, TOOL_LABELS, activeRailTool, railGroups, readSimpleMode, saveStatusLine, writeSimpleMode, type KeyValueStore } from "./simple-mode";

const memory = (initial: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } => {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
};

describe("rail grouping", () => {
  it("simple mode shows Photos, Text, Layouts, Cover and a More group", () => {
    const g = railGroups(true);
    expect(g.main).toEqual(["photos", "text", "layouts", "cover"]);
    expect(g.more).toEqual(["clipart", "border", "background", "themes", "product"]);
    expect(g.main).toEqual([...SIMPLE_MAIN_TOOLS]);
    expect(g.more).toEqual([...MORE_TOOLS]);
  });
  it("the full rail lists every tool and has no More group", () => {
    const g = railGroups(false);
    expect(g.more).toEqual([]);
    expect(g.main).toEqual(["photos", "text", "layouts", "cover", "clipart", "border", "background", "themes", "product"]);
  });
  it("every tool appears exactly once in either mode", () => {
    for (const simple of [true, false]) {
      const g = railGroups(simple);
      const all = [...g.main, ...g.more];
      expect(new Set(all).size).toBe(all.length);
      expect(all).toHaveLength(9);
      for (const t of all) expect(TOOL_LABELS[t].length).toBeGreaterThan(0);
    }
  });
  it("labels are sentence case, never upper case", () => {
    for (const label of Object.values(TOOL_LABELS)) { expect(label).toBe(label[0]!.toUpperCase() + label.slice(1)); expect(label).not.toBe(label.toUpperCase()); }
    expect(TOOL_LABELS.background).toBe("Backgrounds");
    expect(TOOL_LABELS.clipart).toBe("Clip art");
  });
});

describe("remembering simple mode", () => {
  it("is on by default", () => { expect(readSimpleMode(memory())).toBe(true); });
  it("remembers the choice under one key", () => {
    const s = memory();
    writeSimpleMode(false, s);
    expect(s.data[SIMPLE_MODE_KEY]).toBe("0");
    expect(readSimpleMode(s)).toBe(false);
    writeSimpleMode(true, s);
    expect(readSimpleMode(s)).toBe(true);
  });
  it("treats an unknown stored value as the default", () => { expect(readSimpleMode(memory({ [SIMPLE_MODE_KEY]: "maybe" }))).toBe(true); });
  it("survives storage that throws", () => {
    const broken: KeyValueStore = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    expect(readSimpleMode(broken)).toBe(true);
    expect(() => writeSimpleMode(false, broken)).not.toThrow();
  });
  it("survives no storage at all", () => { expect(readSimpleMode(null)).toBe(true); expect(() => writeSimpleMode(false, null)).not.toThrow(); });
});

describe("which rail button is lit", () => {
  it("maps direct tools to themselves", () => {
    for (const [tool, rail] of [["photos", "photos"], ["layouts", "layouts"], ["clipart", "clipart"], ["border", "border"], ["background", "background"], ["product", "product"]] as const) {
      expect(activeRailTool(tool, "pages", null)).toBe(rail);
    }
  });
  it("the default panel is Text on a page and Cover on a cover", () => {
    expect(activeRailTool("design", "pages", null)).toBe("text");
    expect(activeRailTool("design", "front", null)).toBe("cover");
    expect(activeRailTool("design", "back", null)).toBe("cover");
  });
  it("editing cover words lights Text", () => {
    for (const el of ["title", "subtitle", "date", "dedication"] as const) expect(activeRailTool("design", "front", el)).toBe("text");
  });
});

describe("save status line", () => {
  it("says where the book is kept when nothing was reported", () => { expect(saveStatusLine("")).toEqual({ bar: "Autosaves on this device", notice: "" }); });
  it("keeps a short message in the bar", () => { expect(saveStatusLine("Saved on this device at 10:00.")).toEqual({ bar: "Saved on this device at 10:00.", notice: "" }); });
  it("shows the first sentence in the bar and the whole message in a notice", () => {
    const msg = "Saved to your account at 10:00. Open it from My books on any device.";
    expect(saveStatusLine(msg)).toEqual({ bar: "Saved to your account at 10:00.", notice: msg });
    const half = "Saved on this device only. Account save failed: network error";
    expect(saveStatusLine(half).bar).toBe("Saved on this device only.");
  });
  it("keeps upload progress instead of pretending the save is finished", () => {
    const msg = "Uploading photos to your account: 2 of 8";
    expect(saveStatusLine(msg)).toEqual({ bar: "Uploading photos: 2 of 8", notice: "" });
  });
  it("does not mistake a partial save or a book title for a complete failure", () => {
    for (const msg of [
      "Saved on this device only. Could not save to your account.",
      "Saved to your account at 10:00. Could not save on this device.",
      'Opened "We could not stop laughing".',
    ]) {
      expect(saveStatusLine(msg).bar).toBe(msg.split(".")[0] + ".");
    }
  });
  it("turns the failed-load and out-of-space warnings into Not saved, with the full text kept visible", () => {
    for (const msg of ["Your saved draft could not be loaded in this browser. Autosave is off so it is not overwritten. Reload the page to try again.", "Could not save your draft. Your browser may be out of space or in private mode."]) {
      expect(saveStatusLine(msg)).toEqual({ bar: "Not saved", notice: msg });
    }
  });
});
