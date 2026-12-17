import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useConfirm } from "./confirm-dialog";

function Harness({ onResult }: { onResult: (value: boolean) => void }) {
  const { confirm, dialog } = useConfirm();
  const [n] = useState(0);
  return (
    <>
      <button type="button" data-n={n} onClick={async () => onResult(await confirm({ title: "Use Cream for your saved book?", description: "Cover styling will change.", confirmLabel: "Use this design" }))}>
        Open
      </button>
      {dialog}
    </>
  );
}

describe("useConfirm", () => {
  it("opens an in-app alert dialog, focuses the safe choice and does not use window.confirm", async () => {
    const native = window.confirm;
    window.confirm = () => { throw new Error("native confirm used"); };
    const results: boolean[] = [];
    render(<Harness onResult={(v) => results.push(v)} />);
    const opener = screen.getByRole("button", { name: "Open" });
    opener.focus();
    fireEvent.click(opener);
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Use Cream for your saved book?");
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
    window.confirm = native;
  });

  it("closes on Escape as a no, and puts focus back on the opener", async () => {
    const results: boolean[] = [];
    render(<Harness onResult={(v) => results.push(v)} />);
    const opener = screen.getByRole("button", { name: "Open" });
    opener.focus();
    fireEvent.click(opener);
    const dialog = await screen.findByRole("alertdialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(results).toEqual([false]);
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("resolves true only from the confirm button", async () => {
    const results: boolean[] = [];
    render(<Harness onResult={(v) => results.push(v)} />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    await screen.findByRole("alertdialog");
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Use this design" })); });
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(results).toEqual([true]);
  });
});
