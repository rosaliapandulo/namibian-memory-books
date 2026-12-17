import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./button";

const css = readFileSync(path.resolve(__dirname, "../../styles.css"), "utf8");

describe("44px touch targets on tablet", () => {
  it.each(["default", "sm", "icon", "icon-sm"] as const)("Button size %s reaches 44px on touch and on tablet-width screens", (size) => {
    render(<Button size={size}>x</Button>);
    const cls = screen.getByRole("button").className;
    expect(cls).toMatch(/max-width:1100px\)\]:h-11/);
    if (size.startsWith("icon")) expect(cls).toMatch(/max-width:1100px\)\]:w-11/);
  });

  it("the editor shell enlarges raw swatches, thumbnails and toolbar buttons up to 1100px wide", () => {
    expect(css).toMatch(/@media \(max-width: 1100px\), \(pointer: coarse\) \{[^}]*\[data-studio-shell\][^}]*min-height: 44px[^}]*min-width: 44px/s);
    expect(css).toMatch(/\.studio-thumbnail/);
  });
});
