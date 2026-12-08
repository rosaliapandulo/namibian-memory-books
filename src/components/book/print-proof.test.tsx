import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { migrateStudio, newStudioPage } from "@/lib/book/studio";
import { PrintProof } from "./PrintProof";

describe("PrintProof", () => {
  it("opens the requested spread with trim guides and shows actual proof warnings", () => {
    const design = {
      ...migrateStudio({ title: "Etosha", order: [], layouts: [] }),
      pages: [{
        ...newStudioPage("full-caption", ["small"]),
        text: "A day at Etosha",
        textRect: { x: 0, y: 80, w: 60, h: 12 },
      }, newStudioPage("full", ["unknown"])],
    };
    const { container } = render(<PrintProof design={design} images={{}} photoSizes={{ small: { width: 160, height: 100 } }} initialTarget={{ kind: "spread", start: 0 }} />);
    expect(screen.getByRole("heading", { name: "Checks · Pages 1–2" })).toBeTruthy();
    expect(screen.getByText("Low-resolution photo")).toBeTruthy();
    expect(screen.getByText("Text is near the trim")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Original resolution is not available for 1 photo");
    expect(container.querySelectorAll(".print-proof-lines").length).toBe(2);
    fireEvent.click(screen.getByRole("checkbox", { name: "Show trim and safe area" }));
    expect(container.querySelector(".print-proof-lines")).toBeNull();
  });

  it("browses front and back covers without changing the draft", () => {
    const design = migrateStudio({ title: "Etosha", order: [], layouts: [] });
    const before = JSON.stringify(design);
    render(<PrintProof design={design} images={{}} />);
    const select = screen.getByRole<HTMLSelectElement>("combobox", { name: "Proof location" });
    const last = within(select).getByRole<HTMLOptionElement>("option", { name: "Back cover" });
    expect(screen.getByRole("button", { name: "Previous proof location" }).getAttribute("aria-disabled")).toBe("true");
    fireEvent.change(select, { target: { value: last.value } });
    expect(screen.getByRole("heading", { name: "Checks · Back cover" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next proof location" }).getAttribute("aria-disabled")).toBe("true");
    expect(JSON.stringify(design)).toBe(before);
  });

  it("jumps from the review list to an unchecked spread without claiming all clear", () => {
    const design = {
      ...migrateStudio({ title: "Etosha", order: [], layouts: [] }),
      pages: [newStudioPage("full", ["unknown"])],
    };
    render(<PrintProof design={design} images={{}} />);
    fireEvent.click(screen.getByText("Review locations (1)"));
    fireEvent.click(screen.getByRole("button", { name: "Page 1 1 resolution unknown" }));
    expect(screen.getByRole("status").textContent).toContain("Review incomplete.");
    expect(screen.queryByText("No issues found in the available checks.")).toBeNull();
    expect(screen.getByRole("button", { name: "Page 1 1 resolution unknown" }).getAttribute("aria-current")).toBe("location");
  });
});
