import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { migrateStudio, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import type { PrintFiles } from "@/lib/print/pdf/generate";
import { PrintFilesPanel, type PrintFilesGenerator } from "./PrintFilesPanel";

const base = migrateStudio({ title: "", order: [], layouts: [], studio: undefined } as never);
const design: StudioDesign = { ...base, front: { ...base.front, style: "photo", title: "T", imageId: "ok" }, spine: { text: "" }, pages: Array.from({ length: 20 }, () => ({ ...newStudioPage("full-caption", ["ok"]), text: "Day" })) };
const images = { ok: { width: 4000, height: 3000 } };

const files: PrintFiles = {
  interior: { name: "t-interior.pdf", bytes: new Uint8Array([1, 2, 3]) },
  cover: { name: "t-cover.pdf", bytes: new Uint8Array([4, 5]) },
  ticket: { name: "t-job-ticket.json", json: "{}\n", data: {} as never },
};

describe("PrintFilesPanel", () => {
  it("says the files are a draft, summarises the checks and keeps the downloads off until the files exist", () => {
    render(<PrintFilesPanel design={design} images={images} bleedMm={3} unconfirmed generate={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Files for the printer" })).toBeTruthy();
    expect(screen.getByText(/Draft for the printer/)).toBeTruthy();
    expect(document.querySelector("[data-preflight-summary]")!.textContent).toMatch(/Checks before printing: (.*warning|.*note|No problems)/);
    for (const name of ["Download interior pdf", "Download cover pdf", "Download job ticket"]) expect((screen.getByRole("button", { name }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("hides the draft notice once the printer has confirmed", () => {
    render(<PrintFilesPanel design={design} images={images} bleedMm={3} unconfirmed={false} generate={vi.fn()} />);
    expect(screen.queryByText(/Draft for the printer/)).toBeNull();
  });

  it("shows progress while working, then offers the three downloads", async () => {
    let finish!: (f: PrintFiles) => void;
    let report!: Parameters<PrintFilesGenerator>[0]["onProgress"];
    const generate: PrintFilesGenerator = ({ onProgress }) => { report = onProgress; return new Promise((res) => { finish = res; }); };
    const save = vi.fn();
    render(<PrintFilesPanel design={design} images={images} bleedMm={3} unconfirmed generate={generate} save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "Make the files" }));
    await waitFor(() => expect(screen.getByRole("button", { name: /Make the files/ }).getAttribute("aria-busy")).toBe("true"));
    act(() => report({ part: "interior", done: 5, total: 20, label: "Page 5 of 20" }));
    expect(screen.getByText(/Step 2 of 3: Interior, page 5 of 20/)).toBeTruthy();
    expect((screen.getByLabelText("Progress making the files") as HTMLProgressElement).value).toBe(25);
    await act(async () => { finish(files); });
    await waitFor(() => expect((screen.getByRole("button", { name: "Download cover pdf" }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: "Download cover pdf" }));
    expect(save).toHaveBeenCalledWith("t-cover.pdf", files.cover.bytes, "application/pdf");
    fireEvent.click(screen.getByRole("button", { name: "Download job ticket" }));
    expect(save).toHaveBeenLastCalledWith("t-job-ticket.json", "{}\n", "application/json");
  });

  it("shows a plain error and lets the person try again", async () => {
    const generate = vi.fn<PrintFilesGenerator>().mockRejectedValueOnce(new Error("InvalidStateError: boom")).mockResolvedValueOnce(files);
    render(<PrintFilesPanel design={design} images={images} bleedMm={3} unconfirmed generate={generate} />);
    fireEvent.click(screen.getByRole("button", { name: "Make the files" }));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toMatch(/could not be made/);
    expect(alert.textContent).not.toMatch(/InvalidState/);
    fireEvent.click(screen.getByRole("button", { name: "Make the files" }));
    await waitFor(() => expect((screen.getByRole("button", { name: "Download interior pdf" }) as HTMLButtonElement).disabled).toBe(false));
  });

  it("lists a serious problem but still allows making the files", () => {
    const bad = { ...design, pages: design.pages.map((p, i) => (i === 0 ? { ...p, slots: [{ imageId: "s1", crop: { x: 50, y: 50, zoom: 1 } }] } : p)) } as StudioDesign;
    render(<PrintFilesPanel design={bad} images={images} bleedMm={3} unconfirmed generate={vi.fn()} />);
    expect(screen.getByText(/1 serious problem/)).toBeTruthy();
    expect((screen.getByRole("button", { name: "Make the files" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("cancel stops the work and returns to the start", async () => {
    const generate: PrintFilesGenerator = ({ signal }) => new Promise((_, rej) => signal.addEventListener("abort", () => rej(new Error("The file was cancelled."))));
    render(<PrintFilesPanel design={design} images={images} bleedMm={3} unconfirmed generate={generate} />);
    fireEvent.click(screen.getByRole("button", { name: "Make the files" }));
    fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull());
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
