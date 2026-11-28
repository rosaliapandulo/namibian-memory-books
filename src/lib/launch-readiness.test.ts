import { describe, expect, it } from "vitest";
import { launchChecklist, launchRemaining } from "./launch-readiness";

describe("launch checklist", () => {
  it("lists each open item once, with where to fix it", () => {
    const items = launchChecklist();
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    for (const i of items) {
      expect(i.label.length, i.id).toBeGreaterThan(10);
      expect(i.where.length, i.id).toBeGreaterThan(5);
    }
  });

  it("is honest today: prices, bank, legal and print spec are still open, and contact details are done", () => {
    const open = launchChecklist().filter((i) => !i.done).map((i) => i.id);
    expect(open).toEqual(expect.arrayContaining(["prices", "bank", "legal", "print"]));
    expect(open).not.toContain("contact");
    expect(launchRemaining()).toBe(open.length);
  });

  it("counts what is left", () => {
    expect(launchRemaining([{ id: "a", label: "x", done: true, where: "y" }, { id: "b", label: "x", done: false, where: "y" }])).toBe(1);
  });
});
