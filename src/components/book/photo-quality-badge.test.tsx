import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";
import { qualityFromDpi } from "@/lib/photos/quality";
import { PhotoQualityBadge, PlacedPhotoBadges } from "./PhotoQualityBadge";

describe("PhotoQualityBadge", () => {
  it("shows an icon, words and an explanation, never colour alone", () => {
    render(<PhotoQualityBadge quality={qualityFromDpi(120)} interactive />);
    const button = screen.getByRole("button", { name: /May be soft/ });
    expect(button.querySelector("svg")).not.toBeNull();
    expect(screen.getByRole("tooltip").textContent).toContain("This photo is small for this size and may print soft.");
    expect(button.getAttribute("aria-describedby")).toBe(screen.getByRole("tooltip").id);
  });
  it("is a plain label when not interactive", () => {
    render(<PhotoQualityBadge quality={qualityFromDpi(60)} />);
    expect(screen.getByText("Too small").closest("[data-quality]")?.getAttribute("title") ?? "").toMatch(/blurry/);
  });
  it("lays badges only over photos that need attention", () => {
    const base = migrateStudio({ title: "T", order: [], layouts: [], studio: undefined } as never);
    const design = { ...base, pages: [newStudioPage("full", ["a"]), newStudioPage("full", ["b"])] };
    const sizes = { a: { width: 1200, height: 1200 }, b: { width: 4000, height: 4000 } };
    const { container, rerender } = render(<PlacedPhotoBadges design={design} page={design.pages[0]!} sizes={sizes} />);
    expect(container.querySelectorAll("[data-quality]")).toHaveLength(1);
    rerender(<PlacedPhotoBadges design={design} page={design.pages[1]!} sizes={sizes} />);
    expect(container.querySelectorAll("[data-quality]")).toHaveLength(0);
  });
});
