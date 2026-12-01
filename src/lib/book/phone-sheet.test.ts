import { describe, expect, it } from "vitest";
import { sheetAfterToolTap, toggleSheetSize } from "./phone-sheet";

describe("phone tool sheet rules", () => {
  it("a tool tap opens a closed sheet to half height", () => {
    expect(sheetAfterToolTap("closed", false)).toBe("half");
    expect(sheetAfterToolTap("closed", true)).toBe("half");
  });
  it("tapping the tool that is already showing closes the sheet", () => {
    expect(sheetAfterToolTap("half", true)).toBe("closed");
    expect(sheetAfterToolTap("full", true)).toBe("closed");
  });
  it("tapping a different tool while open keeps the size", () => {
    expect(sheetAfterToolTap("half", false)).toBe("half");
    expect(sheetAfterToolTap("full", false)).toBe("full");
  });
  it("the size button swaps half and full and never opens a closed sheet", () => {
    expect(toggleSheetSize("half")).toBe("full");
    expect(toggleSheetSize("full")).toBe("half");
    expect(toggleSheetSize("closed")).toBe("closed");
  });
});
