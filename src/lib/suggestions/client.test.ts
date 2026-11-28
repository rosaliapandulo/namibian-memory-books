import { beforeEach, describe, expect, it, vi } from "vitest";
import { flushOutbox, submitSuggestion } from "./client";
import { addToOutbox, OUTBOX_KEY, OUTBOX_MAX, readOutbox } from "./outbox";
import type { SuggestInput } from "./suggest-model";

const input: SuggestInput = { kind: "clipart", text: "A springbok", email: "", query: "springbok", page: "/studio", panel: "Clip art", template: "", size: "" };
const reply = (status: number, body: unknown = {}) => vi.fn().mockImplementation(async () => new Response(JSON.stringify(body), { status }));

beforeEach(() => localStorage.clear());

describe("outbox", () => {
  it("keeps at most 5 and survives bad stored data", () => {
    for (let i = 0; i < OUTBOX_MAX; i++) expect(addToOutbox(input)).toBe(true);
    expect(addToOutbox(input)).toBe(false);
    expect(readOutbox()).toHaveLength(5);
    localStorage.setItem(OUTBOX_KEY, "{not json");
    expect(readOutbox()).toEqual([]);
  });
  it("does not throw when storage is blocked", () => {
    const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); }, removeItem: () => { throw new Error("blocked"); } };
    expect(readOutbox(blocked)).toEqual([]);
    expect(addToOutbox(input, blocked)).toBe(false);
  });
});

describe("submitSuggestion", () => {
  it("sends and keeps nothing on success", async () => {
    const f = reply(201, { ok: true });
    expect(await submitSuggestion(input, f)).toEqual({ kind: "sent" });
    expect(readOutbox()).toEqual([]);
    expect(JSON.parse((f.mock.calls[0]![1] as RequestInit).body as string)).toMatchObject({ text: "A springbok", website: "" });
  });
  it("keeps it in the outbox when offline or the server fails", async () => {
    expect(await submitSuggestion(input, vi.fn().mockRejectedValue(new TypeError("offline")))).toEqual({ kind: "kept" });
    expect(await submitSuggestion(input, reply(500))).toEqual({ kind: "kept" });
    expect(readOutbox()).toHaveLength(2);
  });
  it("says so when the outbox is full", async () => {
    for (let i = 0; i < 5; i++) addToOutbox(input);
    expect(await submitSuggestion(input, reply(503))).toEqual({ kind: "full" });
  });
  it("shows the server's plain message when the form is refused", async () => {
    expect(await submitSuggestion(input, reply(400, { error: "invalid", message: "Please say a little more." }))).toEqual({ kind: "invalid", message: "Please say a little more." });
    expect(readOutbox()).toEqual([]);
  });
});

describe("flushOutbox", () => {
  it("sends waiting suggestions and keeps the ones that still fail", async () => {
    addToOutbox(input);
    addToOutbox({ ...input, text: "second one" });
    const f = vi.fn().mockResolvedValueOnce(new Response("{}", { status: 201 })).mockResolvedValueOnce(new Response("{}", { status: 500 }));
    expect(await flushOutbox(f)).toBe(1);
    expect(readOutbox().map((x) => x.text)).toEqual(["second one"]);
  });
  it("drops one the server refuses for good", async () => {
    addToOutbox(input);
    await flushOutbox(reply(400, { message: "no" }));
    expect(readOutbox()).toEqual([]);
  });
  it("does nothing with an empty outbox", async () => {
    const f = vi.fn();
    expect(await flushOutbox(f)).toBe(0);
    expect(f).not.toHaveBeenCalled();
  });
});
