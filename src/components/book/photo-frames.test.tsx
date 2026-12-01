import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StudioPageView } from "./StudioBook";
import { PhotoBorderChoices, PhotoBorderSelectOptions } from "./PhotoBorderChoices";
import { newStudioPage } from "@/lib/book/studio";
import type { PhotoBorderId } from "@/lib/book/photo-borders";

const OLD = ["thin", "thick", "polaroid", "rounded", "circle", "arch", "diamond", "hexagon", "heart"] as const;

describe("frames render through the shared page renderer", () => {
  it.each<PhotoBorderId>(["mat", "instant", "line", "soft", ...OLD])("page frame %s adds its class to every photo", (id) => {
    const page = { ...newStudioPage("two-rows"), photoBorder: id };
    const { container } = render(<StudioPageView page={page} images={{}} />);
    expect(container.querySelectorAll(`.studio-item-border-${id}`)).toHaveLength(2);
  });
});

describe("frame picker", () => {
  it("lists the four presets first and keeps older shapes under a collapsed More shapes group", () => {
    const onPick = vi.fn();
    const { container } = render(<PhotoBorderChoices value={undefined} onPick={onPick} />);
    const buttons = [...container.querySelectorAll("button")].map((b) => b.textContent);
    expect(buttons.slice(0, 4)).toEqual(expect.arrayContaining([expect.stringContaining("Gallery mat"), expect.stringContaining("Instant print"), expect.stringContaining("Minimal line"), expect.stringContaining("Soft rounded")]));
    expect(buttons[0]).toContain("Gallery mat");
    const more = container.querySelector("details[data-frame-group='more']") as HTMLDetailsElement;
    expect(more).not.toBeNull();
    expect(more.open).toBe(false);
    expect(more.querySelector("summary")?.textContent).toBe("More shapes");
    expect(more.textContent).toContain("Heart");
    fireEvent.click(screen.getByRole("button", { name: /Instant print/ }));
    expect(onPick).toHaveBeenCalledWith("instant");
  });

  it("opens More shapes when the chosen frame is an older shape", () => {
    const { container } = render(<PhotoBorderChoices value="hexagon" onPick={() => {}} />);
    expect((container.querySelector("details[data-frame-group='more']") as HTMLDetailsElement).open).toBe(true);
  });

  it("dropdown options start with the four presets and still include every older id", () => {
    const { container } = render(<select><PhotoBorderSelectOptions /></select>);
    const values = [...container.querySelectorAll("option")].map((o) => o.getAttribute("value"));
    expect(values.slice(0, 4)).toEqual(["mat", "instant", "line", "soft"]);
    for (const id of ["none", ...OLD]) expect(values).toContain(id);
  });
});
