import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PhotoFrameActions } from "./PhotoFrameActions";

if (!globalThis.DOMRect?.fromRect) vi.stubGlobal("DOMRect", {
  fromRect: ({ x = 0, y = 0, width = 0, height = 0 }: DOMRectInit = {}) => ({
    x, y, width, height, top: y, left: x, right: x + width, bottom: y + height,
  }),
});
describe("in-place frame actions", () => {
  const position = { x: 5, y: 5, w: 70 };
  it("opens crop directly from a selected photo", () => {
    const onAction = vi.fn();
    render(<PhotoFrameActions {...position} selected filled onAction={onAction}><button>Photo slot</button></PhotoFrameActions>);
    fireEvent.click(screen.getByRole("button", { name: "Crop", exact: true }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(onAction).toHaveBeenCalledWith("crop");
  });
  it("offers Add and Remove, not crop or rotate, for an empty frame", () => {
    const onAction = vi.fn();
    render(<PhotoFrameActions {...position} selected filled={false} onAction={onAction}><button>Empty photo slot</button></PhotoFrameActions>);
    fireEvent.click(screen.getByRole("button", { name: "Add", exact: true }));
    expect(onAction).toHaveBeenCalledWith("pick");
    fireEvent.contextMenu(screen.getByRole("button", { name: "Empty photo slot" }));
    expect(screen.queryByRole("menuitem", { name: "Crop photo" })).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: /Rotate/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove frame" }));
    expect(onAction).toHaveBeenCalledWith("remove");
  });
});
