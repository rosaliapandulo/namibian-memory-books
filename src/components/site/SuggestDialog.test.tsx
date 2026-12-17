import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SuggestDialog, type SuggestContext } from "./SuggestDialog";
import { SuggestButton } from "./SuggestButton";
import { readOutbox } from "@/lib/suggestions/outbox";

beforeEach(() => localStorage.clear());
afterEach(cleanup);

const reply = (status: number, body: unknown = {}) => vi.fn().mockImplementation(async () => new Response(JSON.stringify(body), { status }));
const sentBody = (f: ReturnType<typeof vi.fn>) => JSON.parse((f.mock.calls[0]![1] as RequestInit).body as string) as Record<string, string>;

function open(fetchImpl: typeof fetch, context: SuggestContext = { panel: "Clip art panel", query: "springbok", kind: "clipart" }) {
  return render(<SuggestDialog open onOpenChange={() => {}} context={context} fetchImpl={fetchImpl} />);
}

describe("SuggestDialog", () => {
  it("asks one question, shows six kinds and an optional email with one plain sentence", () => {
    open(reply(201));
    expect(screen.getByLabelText("What were you looking for?")).toHaveValue("springbok");
    expect(screen.getAllByRole("radio")).toHaveLength(6);
    expect(screen.getByRole("radio", { name: "Clip art" })).toBeChecked();
    expect(screen.getByLabelText(/Email/)).not.toBeRequired();
    expect(screen.getByText(/So we can tell you when it is added/)).toBeInTheDocument();
  });

  it("sends the answer with the context it captured by itself and then says thank you", async () => {
    const f = reply(201, { ok: true });
    open(f, { panel: "Clip art panel", query: "springbok", kind: "clipart" });
    fireEvent.change(screen.getByLabelText("What were you looking for?"), { target: { value: "A springbok standing on a dune" } });
    fireEvent.click(screen.getByRole("radio", { name: "Layout" }));
    fireEvent.click(screen.getByRole("button", { name: "Send suggestion" }));
    expect(await screen.findByText("Thank you")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Thank you" })).toHaveFocus());
    expect(sentBody(f)).toMatchObject({ kind: "layout", text: "A springbok standing on a dune", query: "springbok", panel: "Clip art panel", website: "" });
    expect(sentBody(f)["page"]).toMatch(/^\//);
  });

  it("explains a missing answer in plain words and sends nothing", () => {
    const f = reply(201);
    open(f, { panel: "Footer" });
    fireEvent.click(screen.getByRole("button", { name: "Send suggestion" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/at least 3 characters/);
    expect(f).not.toHaveBeenCalled();
  });

  it("explains a wrong email and allows leaving it empty", async () => {
    const f = reply(201);
    open(f, { panel: "Footer" });
    fireEvent.change(screen.getByLabelText("What were you looking for?"), { target: { value: "More fonts" } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "nope" } });
    fireEvent.click(screen.getByRole("button", { name: "Send suggestion" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/does not look right/);
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Send suggestion" }));
    expect(await screen.findByText("Thank you")).toBeInTheDocument();
  });

  it("says plainly that it kept the suggestion when the server is down", async () => {
    open(vi.fn().mockRejectedValue(new TypeError("offline")), { panel: "Footer" });
    fireEvent.change(screen.getByLabelText("What were you looking for?"), { target: { value: "More fonts" } });
    fireEvent.click(screen.getByRole("button", { name: "Send suggestion" }));
    expect(await screen.findByText(/saved on this device and will be sent/)).toBeInTheDocument();
    expect(readOutbox()).toHaveLength(1);
  });

  it("has a hidden honeypot that is out of the keyboard order", () => {
    open(reply(201), { panel: "Footer" });
    const trap = document.querySelector('input[name="website"]') as HTMLInputElement;
    expect(trap).toHaveAttribute("tabindex", "-1");
    expect(trap.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("closes with Escape", async () => {
    const onOpenChange = vi.fn();
    render(<SuggestDialog open onOpenChange={onOpenChange} context={{ panel: "Footer" }} fetchImpl={reply(201)} />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });
});

describe("SuggestButton", () => {
  it("opens the dialog with the context it was given", () => {
    render(<SuggestButton label="Need another size?" panel="Product page" size="A4" kind="size" />);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Need another size?" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Size or book type" })).toBeChecked();
  });
  it("has a target at least 44px tall in both looks", () => {
    render(<><SuggestButton label="A link" panel="x" /><SuggestButton label="A button" panel="x" variant="button" /></>);
    expect(screen.getByRole("button", { name: "A link" }).className).toContain("min-h-11");
    expect(screen.getByRole("button", { name: "A button" }).className).toContain("min-h-11");
  });

  it("sends only one suggestion when the button is pressed twice in the same instant", async () => {
    const f = reply(201, { ok: true });
    open(f, { panel: "Footer" });
    fireEvent.change(screen.getByLabelText("What were you looking for?"), { target: { value: "A springbok" } });
    const form = screen.getByRole("button", { name: "Send suggestion" }).closest("form")!;
    act(() => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    expect(await screen.findByText("Thank you")).toBeInTheDocument();
    expect(f).toHaveBeenCalledTimes(1);
  });
});
