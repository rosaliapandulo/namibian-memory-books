import { File as NodeFile } from "node:buffer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRateLimiter } from "@/lib/shop/api.server";
import { PROOF_MAX_BYTES, createFileStore } from "./store.server";
import { handleListProofs, handleProofFile, handleSetProofStatus, handleUploadProof, sniffProof, type ProofDeps } from "./api.server";

afterEach(() => { vi.unstubAllGlobals(); });
const REF = "NMB-1042";
const TOKEN = "ABCDEFGH2345";
const OTHER = "NMB-2000";
const OTHER_TOKEN = "MNPQRSTU6789";
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2];
const WEBP = [0x52, 0x49, 0x46, 0x46, 9, 9, 9, 9, 0x57, 0x45, 0x42, 0x50, 1];
const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 10];
const GIF = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 2, 3, 4];

function rig(over: Partial<ProofDeps> = {}, admin = false) {
  const known = new Map([[REF, TOKEN], [OTHER, OTHER_TOKEN]]);
  const deps: ProofDeps = {
    store: createFileStore({ dir: null }),
    orders: { verify: async (ref, token) => known.get(ref) === token },
    isAdmin: async () => (admin ? { ok: true, userId: "admin" } : { ok: false }),
    uploadLimiter: createRateLimiter(10, 3_600_000),
    missLimiter: createRateLimiter(30, 600_000),
    ...over,
  };
  return deps;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = (r: Response) => r.json() as Promise<any>;
const url = (path: string, ref = REF, t: string | null = TOKEN) => `http://x${path}?order=${ref}${t === null ? "" : `&t=${t}`}`;
const rawUpload = (deps: ProofDeps, bytes: number[] | Uint8Array, headers: Record<string, string> = {}, ref = REF, t: string | null = TOKEN) =>
  handleUploadProof(new Request(url("/api/order-proofs", ref, t), { method: "POST", headers: { "content-type": "image/jpeg", ...headers }, body: new Uint8Array(bytes) }), deps);

describe("sniffProof", () => {
  it("knows JPEG, PNG, WebP and PDF from the first bytes only", () => {
    expect(sniffProof(new Uint8Array(JPEG))).toBe("image/jpeg");
    expect(sniffProof(new Uint8Array(PNG))).toBe("image/png");
    expect(sniffProof(new Uint8Array(WEBP))).toBe("image/webp");
    expect(sniffProof(new Uint8Array(PDF))).toBe("application/pdf");
    expect(sniffProof(new Uint8Array(GIF))).toBeNull();
    expect(sniffProof(new Uint8Array([0x25, 0x50]))).toBeNull();
  });
});

describe("upload", () => {
  it("accepts a JPEG, PNG, WebP and PDF and stores them under a server-made key", async () => {
    const deps = rig();
    for (const bytes of [JPEG, PNG, WEBP, PDF]) expect((await rawUpload(deps, bytes, { "x-file-name": encodeURIComponent("slip.jpg") })).status).toBe(201);
    const list = (await json(await handleListProofs(new Request(url("/api/order-proofs")), deps))).proofs;
    expect(list.map((p: { mime: string }) => p.mime)).toEqual(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
    expect(list[0]).toMatchObject({ status: "received", fileName: "slip.jpg" });
  });

  it("takes the type from the bytes, not the header", async () => {
    const deps = rig();
    const res = await rawUpload(deps, PNG, { "content-type": "image/jpeg" });
    expect((await json(res)).proof.mime).toBe("image/png");
    expect((await rawUpload(deps, GIF, { "content-type": "image/jpeg" })).status).toBe(415);
    expect((await rawUpload(deps, [0x4d, 0x5a, 0x90, 0], { "content-type": "application/pdf" })).status).toBe(415);
  });

  it("never trusts the file name", async () => {
    const deps = rig();
    const res = await rawUpload(deps, JPEG, { "x-file-name": encodeURIComponent("..\\..\\boot<img>.jpg") });
    expect((await json(res)).proof.fileName).toBe("bootimg.jpg");
  });

  it("reads a multipart form with a file field", async () => {
    vi.stubGlobal("File", NodeFile); // the jsdom test environment replaces File with one the server runtime would not use
    const deps = rig();
    const boundary = "xBOUNDARYx";
    const enc = (t: string) => new TextEncoder().encode(t);
    const crlf = (...lines: string[]) => lines.join("\r\n");
    const head = crlf(`--${boundary}`, 'Content-Disposition: form-data; name="file"; filename="bank slip.pdf"', "Content-Type: application/pdf", "", "");
    const body = new Uint8Array([...enc(head), ...PDF, ...enc(crlf("", `--${boundary}--`, ""))]);
    const headers = { "content-type": `multipart/form-data; boundary=${boundary}` };
    const res = await handleUploadProof(new Request(url("/api/order-proofs"), { method: "POST", headers, body }), deps);
    expect(res.status).toBe(201);
    expect((await json(res)).proof).toMatchObject({ mime: "application/pdf", fileName: "bank slip.pdf" });
    const none = enc(crlf(`--${boundary}`, 'Content-Disposition: form-data; name="other"', "", "x", `--${boundary}--`, ""));
    expect((await handleUploadProof(new Request(url("/api/order-proofs"), { method: "POST", headers, body: none }), deps)).status).toBe(400);
  });

  it("refuses an empty body", async () => {
    expect((await rawUpload(rig(), [])).status).toBe(400);
  });

  it("stops a body over 8 MB while it streams, even with no length header", async () => {
    const deps = rig();
    const big = new Uint8Array(PROOF_MAX_BYTES + 10);
    big.set(JPEG);
    const stream = new ReadableStream<Uint8Array>({ start(c) { for (let i = 0; i < big.length; i += 1024 * 1024) c.enqueue(big.slice(i, i + 1024 * 1024)); c.close(); } });
    const res = await handleUploadProof(new Request(url("/api/order-proofs"), { method: "POST", body: stream, duplex: "half" } as RequestInit), deps);
    expect(res.status).toBe(413);
    const declared = await rawUpload(deps, JPEG, { "content-length": String(PROOF_MAX_BYTES * 2) });
    expect(declared.status).toBe(413);
  });

  it("accepts a file of exactly 8 MB", async () => {
    const deps = rig();
    const exact = new Uint8Array(PROOF_MAX_BYTES);
    exact.set(JPEG);
    expect((await rawUpload(deps, exact)).status).toBe(201);
  });

  it("says 404 for an unknown order, a wrong token and a missing or malformed token, the same for each", async () => {
    const deps = rig();
    for (const [ref, t] of [["NMB-7777", TOKEN], [REF, OTHER_TOKEN], [REF, null], [REF, "short"], ["../x", TOKEN]] as const) {
      const res = await rawUpload(deps, JPEG, {}, ref, t);
      expect(res.status, `${ref} ${t}`).toBe(404);
      expect(await json(res)).toEqual({ error: "not-found" });
    }
  });

  it("allows 10 uploads per hour per order token, then 429, and another order is not affected", async () => {
    const deps = rig();
    for (let i = 0; i < 10; i++) expect((await rawUpload(deps, JPEG)).status).toBe(201);
    expect((await rawUpload(deps, JPEG)).status).toBe(429);
    expect((await rawUpload(deps, JPEG, {}, OTHER, OTHER_TOKEN)).status).toBe(201);
  });

  it("slows down someone who keeps guessing tokens", async () => {
    const deps = rig();
    let last = 0;
    for (let i = 0; i < 31; i++) last = (await rawUpload(deps, JPEG, {}, REF, OTHER_TOKEN)).status;
    expect(last).toBe(429);
  });

  it("calls the follow-up after a stored proof and survives it failing", async () => {
    const onProofReceived = vi.fn().mockRejectedValue(new Error("boom"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const deps = rig({ onProofReceived });
    expect((await rawUpload(deps, JPEG)).status).toBe(201);
    expect(onProofReceived).toHaveBeenCalledWith(REF);
    spy.mockRestore();
  });
});

describe("list and file", () => {
  it("lists only the proofs of the order in the address", async () => {
    const deps = rig();
    await rawUpload(deps, JPEG);
    await rawUpload(deps, PNG, {}, OTHER, OTHER_TOKEN);
    expect((await json(await handleListProofs(new Request(url("/api/order-proofs")), deps))).proofs).toHaveLength(1);
    expect((await json(await handleListProofs(new Request(url("/api/order-proofs", OTHER, OTHER_TOKEN)), deps))).proofs).toHaveLength(1);
  });

  it("needs the token for a visitor and gives an administrator the list without it", async () => {
    const visitor = rig();
    expect((await handleListProofs(new Request(url("/api/order-proofs", REF, null)), visitor)).status).toBe(404);
    expect((await handleListProofs(new Request(url("/api/order-proofs", REF, OTHER_TOKEN)), visitor)).status).toBe(404);
    const admin = rig({ store: visitor.store }, true);
    expect((await handleListProofs(new Request(url("/api/order-proofs", REF, null)), admin)).status).toBe(200);
  });

  it("serves the file with safe headers to the token holder and to the admin, never across orders", async () => {
    const deps = rig();
    const added = await json(await rawUpload(deps, PDF));
    const id = String(added.proof.id);
    const res = await handleProofFile(new Request(url(`/api/order-proofs/${id}/file`)), id, deps);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("content-security-policy")).toContain("sandbox");
    expect(Array.from(new Uint8Array(await res.arrayBuffer()))).toEqual(PDF);
    // another order's token cannot read it, even with a valid token of its own
    const cross = await handleProofFile(new Request(url(`/api/order-proofs/${id}/file`, OTHER, OTHER_TOKEN)), id, deps);
    expect(cross.status).toBe(404);
    // an administrator needs no token but still names the order
    const admin = rig({ store: deps.store }, true);
    expect((await handleProofFile(new Request(url(`/api/order-proofs/${id}/file`, REF, null)), id, admin)).status).toBe(200);
    // a visitor with no token is refused
    expect((await handleProofFile(new Request(url(`/api/order-proofs/${id}/file`, REF, null)), id, deps)).status).toBe(404);
    expect((await handleProofFile(new Request(url("/api/order-proofs/x/file")), "x", deps)).status).toBe(404);
  });
});

describe("change a proof's status (administrator)", () => {
  const patch = (deps: ProofDeps, id: string, body: unknown) =>
    handleSetProofStatus(new Request(`http://x/api/order-proofs/${id}`, { method: "PATCH", body: typeof body === "string" ? body : JSON.stringify(body) }), id, deps);

  it("lets only an administrator do it", async () => {
    const deps = rig();
    const id = String((await json(await rawUpload(deps, JPEG))).proof.id);
    expect((await patch(deps, id, { status: "checked" })).status).toBe(403);
    // a visitor holding the token still cannot
    const asVisitor = await handleSetProofStatus(new Request(url(`/api/order-proofs/${id}`), { method: "PATCH", body: JSON.stringify({ status: "checked" }) }), id, deps);
    expect(asVisitor.status).toBe(403);
  });

  it("sets received, checked or rejected with a note", async () => {
    const visitor = rig();
    const id = String((await json(await rawUpload(visitor, JPEG))).proof.id);
    const admin = rig({ store: visitor.store }, true);
    expect((await json(await patch(admin, id, { status: "rejected", note: "Amount is wrong" }))).proof).toMatchObject({ status: "rejected", note: "Amount is wrong" });
    expect((await json(await patch(admin, id, { status: "checked" }))).proof).toMatchObject({ status: "checked", note: "" });
    expect((await json(await handleListProofs(new Request(url("/api/order-proofs")), visitor))).proofs[0]).toMatchObject({ status: "checked" });
  });

  it("refuses a status it does not know, bad JSON and an unknown proof", async () => {
    const admin = rig({}, true);
    expect((await patch(admin, "1", { status: "paid" })).status).toBe(400);
    expect((await patch(admin, "1", "nope")).status).toBe(400);
    expect((await patch(admin, "999", { status: "checked" })).status).toBe(404);
    expect((await patch(admin, "abc", { status: "checked" })).status).toBe(404);
  });
});
