import { describe, expect, it } from "vitest";
import { orderProgressLine, printProgressLine } from "./progress-steps";

describe("orderProgressLine", () => {
  it("names the step and how many there are", () => {
    expect(orderProgressLine(1)).toBe("Step 1 of 3: Sending your order.");
    expect(orderProgressLine(2)).toBe("Step 2 of 3: Checking the amounts.");
    expect(orderProgressLine(3)).toBe("Step 3 of 3: Finishing up.");
  });
  it("stays inside the list", () => {
    expect(orderProgressLine(0)).toBe("Step 1 of 3: Sending your order.");
    expect(orderProgressLine(9)).toBe("Step 3 of 3: Finishing up.");
  });
});

describe("printProgressLine", () => {
  it("says it is starting before any page is done", () => {
    expect(printProgressLine(null)).toBe("Step 1 of 3: Getting ready. Keep this page open.");
  });
  it("shows the interior pages as step 2", () => {
    expect(printProgressLine({ part: "interior", done: 3, total: 24, label: "Page 3 of 24" })).toBe("Step 2 of 3: Interior, page 3 of 24. Keep this page open.");
  });
  it("shows the cover as step 3", () => {
    expect(printProgressLine({ part: "cover", done: 1, total: 4, label: "Front cover" })).toBe("Step 3 of 3: Cover, front cover. Keep this page open.");
  });
});
