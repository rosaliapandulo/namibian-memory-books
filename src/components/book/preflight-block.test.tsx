import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { runPreflight } from "@/lib/book/preflight";
import { migrateStudio, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { PreflightBlock } from "./PreflightBlock";

const base = migrateStudio({ title: "", order: [], layouts: [], studio: undefined } as never);
const design = (pages: StudioDesign["pages"]): StudioDesign => ({ ...base, front: { ...base.front, style: "photo", title: "", imageId: "ok" }, spine: { text: "" }, pages });
const ok = (i: number) => ({ ...newStudioPage("full-caption", ["ok"]), text: `Day ${i}` });
const sizes = { ok: { width: 4000, height: 3000 } };

describe("PreflightBlock", () => {
  it("says all clear and stays quiet when nothing is wrong", () => {
    render(<PreflightBlock result={runPreflight(design(Array.from({ length: 20 }, (_, i) => ok(i))), sizes)} pending={0} acknowledged={false} onAcknowledge={() => undefined} onGoToPage={() => undefined} />);
    expect(screen.getByTestId("preflight-count").textContent).toBe("All clear");
    expect(screen.getByTestId("preflight-tally").textContent).toMatch(/^All [0-9]+ checks are ready[.]$/);
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
  it("lists problems with Go to page, and asks one tick for a block level problem", () => {
    const pages = Array.from({ length: 20 }, (_, i) => (i === 3 ? newStudioPage("full-caption", ["s1"]) : i === 8 ? { ...newStudioPage("full-caption", []), text: "" } : ok(i)));
    const go = vi.fn(), tick = vi.fn();
    render(<PreflightBlock result={runPreflight(design(pages), sizes)} pending={0} acknowledged={false} onAcknowledge={tick} onGoToPage={go} />);
    expect(screen.getByTestId("preflight-count").textContent).toBe("2 things to look at");
    expect(screen.getByTestId("preflight-tally").textContent).toMatch(/^[0-9]+ of [0-9]+ checks are ready[.] 2 need a look[.]$/);
    expect(screen.getByTestId("preflight-tally").textContent).not.toMatch(/—/);
    expect(screen.getByText("A sample picture is still in your book")).toBeTruthy();
    expect(screen.getByText("Needs attention")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Go to page 4" }));
    expect(go).toHaveBeenCalledWith(pages[3]!.id);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(tick).toHaveBeenCalledWith(true);
  });
  it("asks for no tick when there are only warnings", () => {
    const pages = Array.from({ length: 20 }, (_, i) => (i === 8 ? { ...newStudioPage("full-caption", []), text: "" } : ok(i)));
    render(<PreflightBlock result={runPreflight(design(pages), sizes)} pending={0} acknowledged={false} onAcknowledge={() => undefined} onGoToPage={() => undefined} />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.getByText("Check")).toBeTruthy();
  });
});
