import { describe, expect, it } from "vitest";
import { BODY_BOTTOM, BUBBLE_SHAPES, BUBBLE_TAILS, bubbleArt, bubblePoints, flipTail, sanitiseBubble } from "./bubble-geometry";
import { bubbleDefaults } from "../typography/kids-ops";
import { newCoverItem } from "./studio";
import { normalizeStudio } from "./template-data";
import { migrateStudio, newStudioPage, type StudioDesign } from "./studio";

describe("bubble shapes", () => {
  it("keeps every point and the tail tip inside the 100 x 100 canvas, for every shape and both tails", () => {
    for (const shape of BUBBLE_SHAPES) for (const tail of BUBBLE_TAILS) {
      const art = bubbleArt(shape, tail);
      for (const [x, y] of bubblePoints(art)) {
        expect(x, `${shape} ${tail} x`).toBeGreaterThanOrEqual(0);
        expect(x, `${shape} ${tail} x`).toBeLessThanOrEqual(100);
        expect(y, `${shape} ${tail} y`).toBeGreaterThanOrEqual(0);
        expect(y, `${shape} ${tail} y`).toBeLessThanOrEqual(100);
      }
      expect(art.tip.y, `${shape} tip below the body`).toBeGreaterThan(BODY_BOTTOM);
    }
  });

  it("puts the tail on the chosen side and mirrors it exactly", () => {
    for (const shape of BUBBLE_SHAPES) {
      const l = bubbleArt(shape, "left"), r = bubbleArt(shape, "right");
      expect(l.tip.x, shape).toBeLessThan(50);
      expect(r.tip.x, shape).toBeGreaterThan(50);
      expect(Math.round((l.tip.x + r.tip.x) * 10) / 10, shape).toBe(100);
      expect(l.tip.y).toBe(r.tip.y);
    }
  });

  it("draws a closed body for every shape, and the thought bubble leads with small circles", () => {
    for (const shape of BUBBLE_SHAPES) expect(bubbleArt(shape, "left").body).toMatch(/Z$/);
    expect(bubbleArt("thought", "left").dots).toHaveLength(3);
    expect(bubbleArt("speech", "right").tail).toBeDefined();
    expect(bubbleArt("shout", "right").body.match(/L/g)!.length).toBeGreaterThan(20);
  });

  it("flips the tail", () => {
    const b = { shape: "speech" as const, tail: "left" as const, fill: "ivory", outline: "ink" };
    expect(flipTail(b).tail).toBe("right");
    expect(flipTail(flipTail(b))).toEqual(b);
  });
});

describe("bubble data", () => {
  it("repairs a stored bubble and never throws", () => {
    expect(sanitiseBubble(undefined)).toBeUndefined();
    expect(sanitiseBubble("speech")).toBeUndefined();
    expect(sanitiseBubble({ shape: "cube" })).toBeUndefined();
    expect(sanitiseBubble({ shape: "thought", tail: "up", fill: "url(javascript:x)", outline: 4 })).toEqual({ shape: "thought", tail: "left", fill: "ivory", outline: "ink" });
    expect(sanitiseBubble({ shape: "shout", tail: "right", fill: "#ffd24a", outline: "ink" })).toEqual({ shape: "shout", tail: "right", fill: "#ffd24a", outline: "ink" });
  });

  it("survives saving and loading as JSON", () => {
    const item = newCoverItem("text", bubbleDefaults("speech", "sage", "ink"));
    const back = JSON.parse(JSON.stringify(item));
    expect(back.bubble).toEqual({ shape: "speech", tail: "left", fill: "sage", outline: "ink" });
    expect(sanitiseBubble(back.bubble)).toEqual(back.bubble);
  });

  it("is repaired by normalizeStudio (bad bubble and bad panel are dropped, the text stays)", () => {
    const base = migrateStudio({ title: "T", order: [], layouts: [], studio: undefined } as never) as StudioDesign;
    const good = newCoverItem("text", bubbleDefaults("speech"));
    const bad = { ...newCoverItem("text", { text: "Hi" }), bubble: { shape: "cube" }, frame: { preset: "kid-story", columns: 1, gap: 2.4, panel: { colour: "url(x)", opacity: 9 } } } as never;
    const withPanel = { ...newCoverItem("text", { text: "Panel" }), frame: { preset: "kid-story", columns: 1, gap: 2.4, panel: { colour: "sage", opacity: 9 } } } as never;
    const page = { ...newStudioPage("full-caption"), items: [good, bad, withPanel] } as never;
    const out = normalizeStudio({ ...base, pages: [page] });
    const items = out.design.pages[0]!.items!;
    expect(items).toHaveLength(3);
    expect(items[0]!.bubble?.shape).toBe("speech");
    expect(items[1]!.bubble).toBeUndefined();
    expect(items[1]!.frame?.panel).toBeUndefined();
    expect(items[1]!.text).toBe("Hi");
    expect(items[2]!.frame?.panel).toEqual({ colour: "sage", opacity: 1, radius: 4 });
    expect(out.issues.join(" ")).toMatch(/bubble/i);
  });
});
