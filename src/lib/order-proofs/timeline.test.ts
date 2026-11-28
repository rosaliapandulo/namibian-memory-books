import { describe, expect, it } from "vitest";
import { ORDER_STATUSES } from "@/lib/order-status";
import { TIMELINE, headline, nextStepLine, timelineFor } from "./timeline";

describe("timeline", () => {
  it("covers every order status except cancelled, in order", () => {
    expect(TIMELINE.map((s) => s.status)).toEqual(ORDER_STATUSES.filter((s) => s !== "cancelled"));
    expect(TIMELINE.map((s) => s.label)).toEqual(["Awaiting payment", "Proof received", "Paid", "In print", "On its way", "Delivered"]);
  });
  it("marks done, current and to come", () => {
    expect(timelineFor("paid").steps.map((s) => s.state)).toEqual(["done", "done", "current", "todo", "todo", "todo"]);
    expect(timelineFor("delivered").steps.at(-1)?.state).toBe("current");
  });
  it("has no current step when cancelled or unknown", () => {
    expect(timelineFor("cancelled")).toMatchObject({ cancelled: true });
    expect(timelineFor("cancelled").steps.every((s) => s.state === "todo")).toBe(true);
    expect(timelineFor("odd").steps.every((s) => s.state === "todo")).toBe(true);
  });
  it("writes a plain line for every status and a headline", () => {
    for (const s of ORDER_STATUSES) { expect(nextStepLine(s, true)).not.toBe(""); expect(headline(s)).not.toBe(s); }
    expect(nextStepLine("awaiting_payment", false)).toMatch(/quote/);
  });
});
