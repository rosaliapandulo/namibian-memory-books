import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createMemoryRelay } from "@/lib/phone-upload/relay";
import { PhoneUploadPage } from "./phone-upload";

afterEach(cleanup);
const file = (name: string) => new File(["x"], name, { type: "image/jpeg" });
const choose = (files: File[]) => fireEvent.change(screen.getByLabelText(/choose photos/i), { target: { files } });

describe("PhoneUploadPage", () => {
  it("sends each chosen photo and shows success", async () => {
    const relay = createMemoryRelay();
    await relay.createSession("ABCD2345");
    const got: string[] = [];
    relay.receivePhotos("ABCD2345", (p) => got.push(p.name));
    render(<PhoneUploadPage code="ABCD2345" relay={relay} resize={async (b) => b} />);
    choose([file("a.jpg"), file("b.jpg")]);
    await waitFor(() => expect(screen.getAllByText("Sent")).toHaveLength(2));
    expect(got).toEqual(["a.jpg", "b.jpg"]);
  });

  it("shows a retry button when a photo fails, and retry works", async () => {
    const relay = createMemoryRelay();
    await relay.createSession("ABCD2345");
    const send = vi.spyOn(relay, "sendPhoto").mockRejectedValueOnce(new Error("offline"));
    render(<PhoneUploadPage code="ABCD2345" relay={relay} resize={async (b) => b} />);
    choose([file("a.jpg")]);
    const retry = await screen.findByRole("button", { name: /try again/i });
    await act(async () => { retry.click(); });
    await waitFor(() => expect(screen.getByText("Sent")).toBeInTheDocument());
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("queues only one retry when the retry button is activated twice", async () => {
    const relay = createMemoryRelay();
    await relay.createSession("ABCD2345");
    const send = vi.spyOn(relay, "sendPhoto").mockRejectedValueOnce(new Error("offline"));
    render(<PhoneUploadPage code="ABCD2345" relay={relay} resize={async (b) => b} />);
    choose([file("a.jpg")]);
    const retry = await screen.findByRole("button", { name: /try again/i });
    act(() => { retry.click(); retry.click(); });
    await waitFor(() => expect(screen.getByText("Sent")).toBeInTheDocument());
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("explains an expired code in plain words", async () => {
    const clock = { now: 0 };
    const relay = createMemoryRelay({ now: () => clock.now });
    await relay.createSession("ABCD2345");
    clock.now = 60 * 60 * 1000;
    render(<PhoneUploadPage code="ABCD2345" relay={relay} resize={async (b) => b} />);
    choose([file("a.jpg")]);
    expect(await screen.findByText(/this code has run out/i)).toBeInTheDocument();
  });

  it("asks for the QR code when there is no code in the link", () => {
    render(<PhoneUploadPage code={undefined} relay={createMemoryRelay()} />);
    expect(screen.getByText(/scan the QR code again/i)).toBeInTheDocument();
  });
});
