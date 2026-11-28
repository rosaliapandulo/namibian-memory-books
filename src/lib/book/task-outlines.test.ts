import { describe, expect, it } from "vitest";
import { MAX_STEP_CHARS, outlineHintId, TASK_OUTLINE_IDS, TASK_OUTLINES } from "./task-outlines";
import { dismissHint, isHintVisible } from "@/lib/prefs/personal";

describe("task outlines", () => {
  it("covers the twelve pipeline tasks", () => {
    expect(TASK_OUTLINE_IDS).toHaveLength(12);
  });
  it.each(TASK_OUTLINE_IDS)("%s has 3 to 5 plain steps", (id) => {
    const o = TASK_OUTLINES[id];
    expect(o.id).toBe(id);
    expect(o.title.length).toBeGreaterThan(3);
    expect(o.steps.length).toBeGreaterThanOrEqual(3);
    expect(o.steps.length).toBeLessThanOrEqual(5);
    for (const step of [o.title, ...o.steps]) {
      expect(step.length).toBeLessThanOrEqual(MAX_STEP_CHARS);
      expect(step).not.toMatch(/[—–]/);
      expect(step.trim()).toBe(step);
      expect(step).toMatch(/[a-z]/i);
    }
  });
  it("has no repeated step inside one outline", () => {
    for (const id of TASK_OUTLINE_IDS) expect(new Set(TASK_OUTLINES[id].steps).size).toBe(TASK_OUTLINES[id].steps.length);
  });
  it("stores dismissals with the outline: prefix so they never clash with hints", () => {
    expect(outlineHintId("autofill")).toBe("outline:autofill");
    const stored = dismissHint(["arrange-photos"], outlineHintId("autofill"));
    expect(isHintVisible(false, stored, outlineHintId("autofill"))).toBe(false);
    expect(isHintVisible(false, stored, outlineHintId("order"))).toBe(true);
    expect(isHintVisible(true, [], outlineHintId("order"))).toBe(false);
  });
});
