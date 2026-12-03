import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DesignGallery } from "./DesignGallery";

vi.mock("@/lib/book/template-catalog-client", () => ({ useTemplateCatalog: () => ({ catalog: {}, ready: true }) }));

describe("Change look only in the design gallery", () => {
  it("offers the button for templates with a look kit when the editor gives a handler, and calls it", () => {
    const onLook = vi.fn();
    render(<DesignGallery initialThemeId="wedding" onUse={() => {}} onLook={onLook} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Change the look to Cream and gold wedding book" }));
    expect(onLook).toHaveBeenCalledWith(expect.objectContaining({ id: "cream-gold-wedding" }));
    expect(screen.queryByRole("button", { name: /Change the look to Charcoal/ })).toBeNull();
  });
  it("shows no such button outside the editor", () => {
    render(<DesignGallery initialThemeId="wedding" onUse={() => {}} onBack={() => {}} />);
    expect(screen.queryByText("Change look only")).toBeNull();
  });
});
