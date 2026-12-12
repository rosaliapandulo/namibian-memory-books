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
    expect(COACH_TIPS[0].text).toContain("Editing tools");
    expect(COACH_TIPS[2].text).toContain("page thumbnails below the book");
  });
  it("sits bottom right from 768px, clear of the tools panel", () => {
    render(<CoachMarks />);
    // The tools panel and the cover buttons are both on the left.
    expect(screen.getByRole("dialog").className).toContain("md:right-4");
  });
});
