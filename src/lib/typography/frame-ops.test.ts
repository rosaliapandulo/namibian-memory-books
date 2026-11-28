import { describe, expect, it } from "vitest";
import { clampCoverItem, newCoverItem } from "@/lib/book/studio";
import { columnsPatch, frameDefaults, frameFromText, linkPatch, presetPatch, spreadFrameDefaults } from "./frame-ops";
import { STYLE_IDS, getTextStyle } from "./styles";

describe("frame helpers", () => {
  it("makes a frame of every style that sits inside the safe area as it is", () => {
    for (const id of STYLE_IDS) {
      const item = newCoverItem("text", frameDefaults(id));
      const d = frameDefaults(id);
      expect(item.frame?.preset).toBe(id);
      expect(item.size).toBe(getTextStyle(id).size);
      // Clamping must not move or shrink a new frame: it already fits.
      expect(clampCoverItem(item)).toMatchObject({ x: d.x, y: d.y, w: d.w, h: d.h });
    }
  });

  it("starts body text in two columns", () => {
    expect(frameDefaults("body").frame?.columns).toBe(2);
    expect(frameDefaults("headline").frame?.columns).toBe(1);
  });

  it("makes a frame across both pages inside the 0 to 200 rule", () => {
    const d = spreadFrameDefaults();
    expect(d.x! + d.w!).toBeLessThanOrEqual(200);
    expect(d.w!).toBeGreaterThan(100);
    expect(d.frame?.columns).toBe(3);
  });

  it("changes the style and clears hand-made looks", () => {
    const item = newCoverItem("text", { ...frameDefaults("body"), weight: 700, italic: true, letterSpacing: 0.2, lineHeight: 2 });
    const patch = presetPatch(item, "kicker");
    expect(patch).toMatchObject({ size: getTextStyle("kicker").size, weight: undefined, italic: undefined, letterSpacing: undefined, lineHeight: undefined });
    expect(patch.frame).toMatchObject({ preset: "kicker", columns: 2 });
  });

  it("keeps the link when the style changes", () => {
    const item = newCoverItem("text", frameDefaults("body"));
    const linked = { ...item, ...linkPatch(item, "other") } as typeof item;
    expect(presetPatch(linked, "caption").frame?.next).toBe("other");
  });

  it("turns a plain text box into a frame and keeps its words", () => {
    const plain = newCoverItem("text", { text: "My words" });
    const patch = frameFromText(plain, "headline");
    expect(patch.frame).toMatchObject({ preset: "headline", columns: 1 });
    expect(patch.text).toBeUndefined();
  });

  it("sets columns and the link without losing the rest of the frame", () => {
    const item = newCoverItem("text", frameDefaults("body"));
    expect(columnsPatch(item, 3).frame).toMatchObject({ preset: "body", columns: 3 });
    expect(linkPatch(item, "x").frame).toMatchObject({ next: "x", columns: 2 });
    expect(linkPatch(item, undefined).frame?.next).toBeUndefined();
  });
});
