import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePrompt } from "./prompt-dialog";

function Harness({ onResult }: { onResult: (value: string | null) => void }) {
  const { prompt, dialog } = usePrompt();
  return (
    <>
      <button type="button" onClick={async () => onResult(await prompt({ title: "Rename this book", defaultValue: "Our trip", confirmLabel: "Rename" }))}>Open</button>
      {dialog}
    </>
  );
}

const open = async (results: Array<string | null>) => {
  render(<Harness onResult={(v) => results.push(v)} />);
  const opener = screen.getByRole("button", { name: "Open" });
  opener.focus();
  fireEvent.click(opener);
  const dialog = await screen.findByRole("alertdialog");
  return { opener, dialog, input: screen.getByRole("textbox") as HTMLInputElement };
};

describe("usePrompt", () => {
  it("opens an in-app dialog with the current value, focuses the input, no native prompt", async () => {
    const native = window.prompt;
    window.prompt = () => { throw new Error("native prompt used"); };
    const { dialog, input } = await open([]);
    expect(dialog).toHaveTextContent("Rename this book");
    expect(input.value).toBe("Our trip");
    await waitFor(() => expect(input).toHaveFocus());
    window.prompt = native;
  });

  it("Enter submits the trimmed value", async () => {
    const results: Array<string | null> = [];
    const { input } = await open(results);
    fireEvent.change(input, { target: { value: "  Etosha 2026  " } });
    await act(async () => { fireEvent.submit(input.closest("form")!); });
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(results).toEqual(["Etosha 2026"]);
  });

  it("rejects empty input and stays open", async () => {
    const results: Array<string | null> = [];
    const { input } = await open(results);
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(results).toEqual([]);
  });

  it("Escape cancels with null and returns focus to the opener", async () => {
    const results: Array<string | null> = [];
    const { opener, dialog } = await open(results);
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(results).toEqual([null]);
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("buttons are at least 44px tall on touch", async () => {
    await open([]);
    for (const name of ["Cancel", "Rename"]) expect(screen.getByRole("button", { name }).className).toMatch(/min-h-11/);
    expect((screen.getByRole("textbox") as HTMLElement).className).toMatch(/h-11|min-h-11/);
  });
});
