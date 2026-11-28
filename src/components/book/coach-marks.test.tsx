import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { COACH_KEY, COACH_TIPS, CoachMarks } from "./CoachMarks";

describe("first-run tips", () => {
  beforeEach(() => localStorage.removeItem(COACH_KEY));

  it("never takes keyboard focus on its own, so typing and Tab order are not hijacked", () => {
    render(<CoachMarks />);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "false");
    expect(dialog.contains(document.activeElement)).toBe(false);
  });
  it("describes the Simple mode rail and where the other tools are", () => {
    expect(COACH_TIPS[0].text).toContain("More");
    expect(COACH_TIPS[0].text).toContain("clip art");
  });
  it("sits beside the rail on wide screens, not over it", () => {
    render(<CoachMarks />);
    // The rail is 88px wide; the tip starts at 96px from the left edge from 901px up.
    expect(screen.getByRole("dialog").className).toContain("min-[901px]:left-24");
  });
});
