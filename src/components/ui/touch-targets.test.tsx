import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./button";
import { Input } from "./input";
import { Checkbox } from "./checkbox";
import { Switch } from "./switch";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Textarea } from "./textarea";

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

describe("form controls reach 44px on tablet-width screens, not only touch", () => {
  const range = /max-width:1100px/;
  it("Input and Textarea grow", () => {
    render(<><Input aria-label="i" /><Textarea aria-label="t" /></>);
    expect(screen.getByLabelText("i").className).toMatch(/max-width:1100px\)\]:h-11/);
    expect(screen.getByLabelText("t").className).toMatch(range);
  });
  it("Checkbox, Switch and radio get a 44px hit area", () => {
    render(<><Checkbox aria-label="c" /><Switch aria-label="s" /><RadioGroup><RadioGroupItem value="a" aria-label="r" /></RadioGroup></>);
    for (const name of ["c", "s", "r"]) expect(screen.getByLabelText(name).className, name).toMatch(/max-width:1100px\)\]:after:/);
  });
});
