import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_TTL_MS } from "./session";
import { createBroadcastRelay, createDefaultRelay, createHttpRelay, createMemoryRelay, getRelay, type ReceivedPhoto, type UploadRelay } from "./relay";
import { handleCreateSession, handleGetPhoto, handleListPhotos, handleUploadPhoto } from "./api.server";
import { createFileStore } from "./store.server";

/** Minimal BroadcastChannel: instances with the same name hear each other (never themselves), asynchronously. */
class FakeBroadcastChannel {
  static all: FakeBroadcastChannel[] = [];
  onmessage: ((e: { data: unknown }) => void) | null = null;
  closed = false;
  constructor(public name: string) { FakeBroadcastChannel.all.push(this); }
  postMessage(data: unknown) {
    for (const c of FakeBroadcastChannel.all) {
      if (c !== this && c.name === this.name && !c.closed) setTimeout(() => c.onmessage?.({ data }), 0);
    }
  }
  close() { this.closed = true; FakeBroadcastChannel.all = FakeBroadcastChannel.all.filter((c) => c !== this); }
}

const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));
/** Starts with the JPEG signature because the server checks what the bytes really are. */
const blob = (text = "x") => new Blob([new Uint8Array([0xff, 0xd8, 0xff]), text], { type: "image/jpeg" });

/** A fetch that answers from the real route handlers and an in-memory store, as the server would. */
export function fakeServerFetch(clock: { now: number }, calls: string[] = []) {
  const deps = { store: createFileStore({ dir: null, now: () => clock.now }), now: () => clock.now };
  const fetchFn = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = new URL(String(input), "http://phone.test");
    calls.push(`${init?.method ?? "GET"} ${url.pathname}${url.search}`);
    const request = new Request(url, init);
    const parts = url.pathname.split("/").filter(Boolean); // api, phone-upload, ...
    if (parts[2] === "sessions") return handleCreateSession(request, deps);
    const code = parts[2]!;
    if (parts[3] === "photos" && parts[4]) return handleGetPhoto(code, parts[4], deps);
    if (parts[3] === "photos") return request.method === "POST" ? handleUploadPhoto(request, code, deps) : handleListPhotos(request, code, deps);
    return new Response("{}", { status: 404 });
  };
  return { fetchFn: fetchFn as typeof fetch, deps };
}

/** Remembers every subscription so a test can close them all, as the dialog does on close. */
const openSubscriptions: Array<() => void> = [];
const tracked = (relay: UploadRelay): UploadRelay => ({
  ...relay,
  receivePhotos(code, onPhoto) { const stop = relay.receivePhotos(code, onPhoto); openSubscriptions.push(stop); return stop; },
});

interface Pair { desktop: UploadRelay; phone: UploadRelay; clock: { now: number } }
const makers: Record<string, () => Pair> = {
  "in-memory": () => {
    const clock = { now: 1_000_000 };
    const relay = createMemoryRelay({ now: () => clock.now });
    return { desktop: relay, phone: relay, clock };
  },
  http: () => {
    const clock = { now: 1_000_000 };
    const { fetchFn } = fakeServerFetch(clock);
    const opts = { fetch: fetchFn, pollIntervalMs: 3, slowPollIntervalMs: 3 };
    return { desktop: tracked(createHttpRelay(opts)), phone: createHttpRelay(opts), clock };
  },
  broadcast: () => {
    const clock = { now: 1_000_000 };
    const opts = { now: () => clock.now, ackTimeoutMs: 100 };
    return { desktop: createBroadcastRelay(opts), phone: createBroadcastRelay(opts), clock };
  },
};

describe.each(Object.keys(makers))("UploadRelay contract: %s", (kind) => {
  const original = globalThis.BroadcastChannel;
  beforeEach(() => { FakeBroadcastChannel.all = []; globalThis.BroadcastChannel = FakeBroadcastChannel as unknown as typeof BroadcastChannel; });
  afterEach(() => { globalThis.BroadcastChannel = original; openSubscriptions.splice(0).forEach((stop) => stop()); });

  it("delivers a photo sent by the phone to the desktop", async () => {
    const { desktop, phone } = makers[kind]!();
    await desktop.createSession("ABCD2345");
    const got: ReceivedPhoto[] = [];
    desktop.receivePhotos("ABCD2345", (p) => got.push(p));
    await phone.sendPhoto("ABCD2345", blob("hello"), "a.jpg");
    await tick();
    expect(got).toHaveLength(1);
    expect(got[0]!.name).toBe("a.jpg");
    expect(got[0]!.blob.size).toBe(8);
  });

  it("keeps sessions apart", async () => {
    const { desktop, phone } = makers[kind]!();
    await desktop.createSession("AAAAAAAA");
    await desktop.createSession("BBBBBBBB");
    const a: ReceivedPhoto[] = []; const b: ReceivedPhoto[] = [];
    desktop.receivePhotos("AAAAAAAA", (p) => a.push(p));
    desktop.receivePhotos("BBBBBBBB", (p) => b.push(p));
    await phone.sendPhoto("BBBBBBBB", blob(), "b.jpg");
    await tick();
    expect(a).toHaveLength(0);
    expect(b).toHaveLength(1);
  });

  it("stops delivering after unsubscribe", async () => {
    const { desktop, phone } = makers[kind]!();
    await desktop.createSession("ABCD2345");
    const got: ReceivedPhoto[] = [];
    const stop = desktop.receivePhotos("ABCD2345", (p) => got.push(p));
    stop();
    await phone.sendPhoto("ABCD2345", blob(), "a.jpg").catch(() => {});
    await tick();
    expect(got).toHaveLength(0);
  });

  it("refuses a photo for a code nobody created", async () => {
    const { phone } = makers[kind]!();
    await expect(phone.sendPhoto("NOSUCHCD", blob(), "a.jpg")).rejects.toMatchObject({ reason: "no-session" });
  });

  it("refuses a photo once the session has expired", async () => {
    const { desktop, phone, clock } = makers[kind]!();
    await desktop.createSession("ABCD2345");
    const got: ReceivedPhoto[] = [];
    desktop.receivePhotos("ABCD2345", (p) => got.push(p));
    clock.now += SESSION_TTL_MS;
    await expect(phone.sendPhoto("ABCD2345", blob(), "a.jpg")).rejects.toMatchObject({ reason: "expired" });
    await tick();
    expect(got).toHaveLength(0);
  });
});

describe("getRelay", () => {
  it("returns one shared relay", () => {
    expect(getRelay()).toBe(getRelay());
  });
});

describe("createDefaultRelay", () => {
  it("uses the server relay on http and https pages", () => {
    expect(createDefaultRelay("https:", { fetch: (async () => new Response("{}")) as typeof fetch, hasBroadcast: true })).toHaveProperty("receivePhotos");
    const stub = vi.fn(async () => new Response("{}", { status: 201 }));
    const relay = createDefaultRelay("http:", { fetch: stub as unknown as typeof fetch, hasBroadcast: true });
    void relay.createSession("ABCD2345");
    expect(stub).toHaveBeenCalledTimes(1);
  });
  it("falls back to the same-browser relay otherwise", () => {
    const stub = vi.fn();
    const relay = createDefaultRelay("file:", { fetch: stub as unknown as typeof fetch, hasBroadcast: false });
    void relay.createSession("ABCD2345");
    expect(stub).not.toHaveBeenCalled();
  });
});

describe("HttpRelay polling", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] }); });
  afterEach(() => { vi.useRealTimers(); });

  /** Answers instantly with no stream work, so fake timers alone decide when things happen. */
  const stubServer = (calls: string[]) => (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${init?.method ?? "GET"} ${String(input)}`);
    const status = init?.method === "POST" ? 201 : 200;
    return { ok: true, status, json: async () => ({ photos: [] }) } as unknown as Response;
  }) as typeof fetch;

  const listCalls = (calls: string[]) => calls.filter((c) => c.startsWith("GET") && c.includes("/photos?since="));

  it("polls every 2 seconds, then every 5 seconds after a minute", async () => {
    const calls: string[] = [];
    const relay = createHttpRelay({ fetch: stubServer(calls) });
    await relay.createSession("ABCD2345");
    relay.receivePhotos("ABCD2345", () => {});
    await vi.advanceTimersByTimeAsync(0);
    const first = listCalls(calls).length;
    expect(first).toBe(1);
    await vi.advanceTimersByTimeAsync(2000);
    expect(listCalls(calls).length).toBe(first + 1);
    await vi.advanceTimersByTimeAsync(56_000); // 58 s in: 29 polls at 2 s
    const before = listCalls(calls).length;
    await vi.advanceTimersByTimeAsync(10_000); // past 60 s, slows down
    const during = listCalls(calls).length - before;
    expect(during).toBeGreaterThanOrEqual(2);
    expect(during).toBeLessThanOrEqual(4);
  });

  it("stops polling when the subscription is closed", async () => {
    const calls: string[] = [];
    const relay = createHttpRelay({ fetch: stubServer(calls) });
    await relay.createSession("ABCD2345");
    const stop = relay.receivePhotos("ABCD2345", () => {});
    await vi.advanceTimersByTimeAsync(2100);
    stop();
    const count = calls.length;
    await vi.advanceTimersByTimeAsync(20_000);
    expect(calls.length).toBe(count);
  });

  it("keeps trying while offline and delivers once the network returns", async () => {
    const clock = { now: 1_000_000 };
    const { fetchFn } = fakeServerFetch(clock);
    let online = true;
    const flaky = (async (...args: Parameters<typeof fetch>) => { if (!online) throw new TypeError("offline"); return fetchFn(...args); }) as typeof fetch;
    const desktop = createHttpRelay({ fetch: flaky });
    const phone = createHttpRelay({ fetch: fetchFn });
    await desktop.createSession("ABCD2345");
    const got: ReceivedPhoto[] = [];
    desktop.receivePhotos("ABCD2345", (p) => got.push(p));
    await phone.sendPhoto("ABCD2345", blob("hi"), "a.jpg");
    online = false;
    await vi.advanceTimersByTimeAsync(6000);
    expect(got).toHaveLength(0);
    online = true;
    await vi.advanceTimersByTimeAsync(2100);
    expect(got).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(got).toHaveLength(1);
  });

  it("does not deliver the same photo twice and sends only ?since=<last id>", async () => {
    const clock = { now: 1_000_000 }; const calls: string[] = [];
    const { fetchFn } = fakeServerFetch(clock, calls);
    const desktop = createHttpRelay({ fetch: fetchFn });
    const phone = createHttpRelay({ fetch: fetchFn });
    await desktop.createSession("ABCD2345");
    const got: ReceivedPhoto[] = [];
    desktop.receivePhotos("ABCD2345", (p) => got.push(p));
    await phone.sendPhoto("ABCD2345", blob("a"), "1.jpg");
    await vi.advanceTimersByTimeAsync(2100);
    await vi.advanceTimersByTimeAsync(2100);
    expect(got.map((p) => p.name)).toEqual(["1.jpg"]);
    expect(calls.some((c) => c.includes("since=1"))).toBe(true);
  });
});

describe("HttpRelay sending", () => {
  it("explains a rejected photo in plain words", async () => {
    const clock = { now: 1_000_000 };
    const { fetchFn } = fakeServerFetch(clock);
    const phone = createHttpRelay({ fetch: fetchFn });
    await phone.createSession("ABCD2345");
    await expect(phone.sendPhoto("ABCD2345", new Blob(["GIF89a...."], { type: "image/gif" }), "a.gif")).rejects.toThrow(/JPEG, PNG or WebP/);
  });
  it("reports a network failure as an ordinary error", async () => {
    const phone = createHttpRelay({ fetch: (async () => { throw new TypeError("offline"); }) as typeof fetch });
    await expect(phone.sendPhoto("ABCD2345", blob(), "a.jpg")).rejects.toThrow(/connection/i);
  });
});
