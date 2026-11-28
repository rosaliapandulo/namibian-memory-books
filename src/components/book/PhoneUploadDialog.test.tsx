import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryRelay } from "@/lib/phone-upload/relay";
import { SESSION_TTL_MS } from "@/lib/phone-upload/session";
import { PhoneUploadDialog } from "./PhoneUploadDialog";

vi.mock("qrcode", () => ({ default: { toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,QR") } }));

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:thumb");
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

async function open(relay = createMemoryRelay()) {
  const onAddPhotos = vi.fn((files: File[]) => files.map((_, i) => `id${i}`));
  render(<PhoneUploadDialog open onOpenChange={() => {}} onAddPhotos={onAddPhotos} relay={relay} />);
  await act(async () => { await Promise.resolve(); });
  return { relay, onAddPhotos };
}

describe("PhoneUploadDialog", () => {
  it("shows the QR code and the link as text", async () => {
    await open();
    expect(await screen.findByAltText(/QR code/i)).toHaveAttribute("src", "data:image/png;base64,QR");
    expect(screen.getByText(/\/phone-upload\?s=[A-Z2-9]{8}/)).toBeInTheDocument();
  });

  it("lists a photo when it arrives and adds it to the book", async () => {
    const { relay, onAddPhotos } = await open();
    const code = /s=([A-Z2-9]{8})/.exec(screen.getByText(/\/phone-upload\?s=/).textContent ?? "")![1]!;
    await act(async () => { await relay.sendPhoto(code, new Blob(["x"], { type: "image/jpeg" }), "beach.jpg"); });
    expect(onAddPhotos).toHaveBeenCalledTimes(1);
    expect(onAddPhotos.mock.calls[0]![0][0]).toMatchObject({ name: "beach.jpg" });
    expect(screen.getByAltText("beach.jpg")).toBeInTheDocument();
    expect(screen.getByText(/1 photo added/i)).toBeInTheDocument();
  });

  it("says the code has expired and offers a new one", async () => {
    vi.useFakeTimers();
    await open();
    await act(async () => { await vi.advanceTimersByTimeAsync(SESSION_TTL_MS + 1000); });
    expect(screen.getByText(/this code has expired/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /make a new code/i })).toBeInTheDocument();
  });

  it("make a new code replaces the code", async () => {
    await open();
    const before = screen.getByText(/\/phone-upload\?s=/).textContent;
    await act(async () => { screen.getByRole("button", { name: /make a new code/i }).click(); });
    expect(screen.getByText(/\/phone-upload\?s=/).textContent).not.toBe(before);
  });
});
