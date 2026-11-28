import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProofError, type ProofInfo } from "@/lib/order-proofs/client";
import { ProofDropzone } from "./ProofDropzone";

afterEach(cleanup);
const proof = (over: Partial<ProofInfo> = {}): ProofInfo => ({ id: 1, orderRef: "NMB-1042", fileName: "slip.jpg", mime: "image/jpeg", size: 10, status: "received", note: "", createdAt: 1, ...over });
const choose = (files: File[]) => fireEvent.change(screen.getByLabelText(/choose a proof of payment file/i), { target: { files } });
const noList = async () => [] as ProofInfo[];

describe("ProofDropzone", () => {
  it("states the accepted types and size plainly", () => {
    render(<ProofDropzone order="NMB-1042" token="ABCDEFGH2345" list={noList} />);
    expect(screen.getByText(/JPG, PNG, WebP or PDF, up to 8 MB/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /take a photo/i })).toBeInTheDocument();
  });

  it("sends the file and shows success", async () => {
    const upload = vi.fn(async (_f: File, _o: string, _t: string, progress?: (n: number) => void) => { progress?.(1); return proof(); });
    const onUploaded = vi.fn();
    render(<ProofDropzone order="NMB-1042" token="ABCDEFGH2345" upload={upload} list={noList} onUploaded={onUploaded} />);
    choose([new File(["x"], "slip.jpg", { type: "image/jpeg" })]);
    await waitFor(() => expect(screen.getByText(/we have your proof of payment/i)).toBeInTheDocument());
    expect(upload).toHaveBeenCalledWith(expect.any(File), "NMB-1042", "ABCDEFGH2345", expect.any(Function));
    expect(onUploaded).toHaveBeenCalledTimes(1);
  });

  it("refuses a wrong type without sending, in plain words", async () => {
    const upload = vi.fn();
    render(<ProofDropzone order="NMB-1042" token="ABCDEFGH2345" upload={upload} list={noList} />);
    choose([new File(["x"], "notes.docx", { type: "application/msword" })]);
    expect(await screen.findByText(/only take a JPG, PNG, WebP or PDF/i)).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
  });

  it("shows the failure and retries", async () => {
    const upload = vi.fn().mockRejectedValueOnce(new ProofError("We could not reach the shop.")).mockResolvedValueOnce(proof());
    render(<ProofDropzone order="NMB-1042" token="ABCDEFGH2345" upload={upload} list={noList} />);
    choose([new File(["x"], "slip.png", { type: "image/png" })]);
    const retry = await screen.findByRole("button", { name: /try again/i });
    expect(screen.getByText(/could not reach the shop/i)).toBeInTheDocument();
    await act(async () => { retry.click(); });
    await waitFor(() => expect(screen.getByText(/we have your proof of payment/i)).toBeInTheDocument());
  });

  it("says when you are offline and disables sending", () => {
    const spy = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    render(<ProofDropzone order="NMB-1042" token="ABCDEFGH2345" list={noList} />);
    expect(screen.getByText(/you are offline/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /choose a file/i })).toBeDisabled();
    spy.mockRestore();
  });

  it("lists what was sent, with the reason when one was not accepted", async () => {
    const list = async () => [proof({ status: "checked" }), proof({ id: 2, fileName: "old.pdf", mime: "application/pdf", status: "rejected", note: "Amount is wrong." })];
    render(<ProofDropzone order="NMB-1042" token="ABCDEFGH2345" list={list} />);
    expect(await screen.findByText("Checked")).toBeInTheDocument();
    expect(screen.getByText(/Amount is wrong\. Please send a new proof/)).toBeInTheDocument();
  });
});
