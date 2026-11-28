/**
 * The go-between for phone-to-desktop photo upload. The desktop opens a session (a short code), the phone sends
 * photos to that code, and the desktop picks them up. Everything above this file only talks to UploadRelay, so the
 * backend can be swapped in getRelay() without other changes.
 *
 * Three implementations: createHttpRelay talks to this site's own routes (the normal case, see docs/phone-upload-relay.md).
 * Two local ones work with no backend:
 *  - createMemoryRelay: one object shared by both sides (used in tests).
 *  - createBroadcastRelay: works between two tabs of the same browser using BroadcastChannel.
 */
import { SESSION_TTL_MS } from "./session";

export interface ReceivedPhoto { name: string; blob: Blob }

export interface UploadRelay {
  createSession(code: string): Promise<void>;
  sendPhoto(code: string, file: Blob, name: string): Promise<void>;
  /** Calls onPhoto for every photo sent to this code. Returns an unsubscribe function. */
  receivePhotos(code: string, onPhoto: (photo: ReceivedPhoto) => void): () => void;
}

export type RelayFailure = "no-session" | "expired";

export class RelayError extends Error {
  constructor(public reason: RelayFailure) {
    super(reason === "expired" ? "This code has run out." : "No photo session was found for this code.");
    this.name = "RelayError";
  }
}

export interface RelayOptions { now?: () => number; ackTimeoutMs?: number }

/** Sessions and subscribers kept by whichever side owns the session (the desktop). */
function createSessionStore(now: () => number) {
  const created = new Map<string, number>();
  const handlers = new Map<string, Set<(p: ReceivedPhoto) => void>>();
  return {
    create(code: string) { created.set(code, now()); },
    status(code: string): "ok" | "expired" | "unknown" {
      const at = created.get(code);
      if (at === undefined) return "unknown";
      return now() - at >= SESSION_TTL_MS ? "expired" : "ok";
    },
    deliver(code: string, photo: ReceivedPhoto) { handlers.get(code)?.forEach((h) => h(photo)); },
    subscribe(code: string, h: (p: ReceivedPhoto) => void) {
      if (!handlers.has(code)) handlers.set(code, new Set());
      handlers.get(code)!.add(h);
      return () => { handlers.get(code)?.delete(h); };
    },
  };
}

export function createMemoryRelay(options: RelayOptions = {}): UploadRelay {
  const store = createSessionStore(options.now ?? Date.now);
  return {
    async createSession(code) { store.create(code); },
    async sendPhoto(code, file, name) {
      const status = store.status(code);
      if (status === "unknown") throw new RelayError("no-session");
      if (status === "expired") throw new RelayError("expired");
      store.deliver(code, { name, blob: file });
    },
    receivePhotos: (code, onPhoto) => store.subscribe(code, onPhoto),
  };
}

type Message =
  | { type: "photo"; id: string; code: string; name: string; blob: Blob }
  | { type: "ack"; id: string; result: "ok" | RelayFailure };

export const BROADCAST_CHANNEL_NAME = "namibian-phone-upload";

/** Same-browser relay: the tab that made the session answers photos sent from another tab. */
export function createBroadcastRelay(options: RelayOptions = {}): UploadRelay {
  const store = createSessionStore(options.now ?? Date.now);
  const ackTimeoutMs = options.ackTimeoutMs ?? 4000;
  const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
  const waiting = new Map<string, (result: "ok" | RelayFailure) => void>();

  channel.onmessage = (event: MessageEvent<Message>) => {
    const msg = event.data;
    if (msg.type === "ack") { waiting.get(msg.id)?.(msg.result); return; }
    const status = store.status(msg.code);
    if (status === "unknown") return; // another tab may own this session
    if (status === "ok") store.deliver(msg.code, { name: msg.name, blob: msg.blob });
    channel.postMessage({ type: "ack", id: msg.id, result: status === "ok" ? "ok" : "expired" } satisfies Message);
  };

  return {
    async createSession(code) { store.create(code); },
    sendPhoto(code, file, name) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      return new Promise<void>((resolve, reject) => {
        const finish = (result: "ok" | RelayFailure) => {
          clearTimeout(timer);
          waiting.delete(id);
          if (result === "ok") resolve(); else reject(new RelayError(result));
        };
        const timer = setTimeout(() => finish("no-session"), ackTimeoutMs);
        waiting.set(id, finish);
        channel.postMessage({ type: "photo", id, code, name, blob: file } satisfies Message);
      });
    },
    receivePhotos: (code, onPhoto) => store.subscribe(code, onPhoto),
  };
}

export interface HttpRelayOptions {
  fetch?: typeof fetch;
  /** Where the routes live. Default: same site. */
  baseUrl?: string;
  pollIntervalMs?: number;
  slowPollIntervalMs?: number;
  /** After this long a subscription polls at the slow rate. */
  slowAfterMs?: number;
}

const readBytes = (blob: Blob): Promise<ArrayBuffer> => {
  if (typeof blob.arrayBuffer === "function") return blob.arrayBuffer();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
};

const SEND_FAILURES: Record<number, string> = {
  413: "That photo is too big to send. Try a smaller one.",
  415: "Only JPEG, PNG or WebP photos can be sent.",
  429: "This code has reached its limit of 40 photos. Start a new code on the computer.",
};

/**
 * Relay that talks to the site's own routes (src/routes/api/phone-upload.*). The phone posts each photo; the
 * desktop asks for new photos every 2 seconds (every 5 seconds once the dialog has been open for a minute).
 * A failed poll is simply tried again later, so a dropped connection costs nothing.
 */
export function createHttpRelay(options: HttpRelayOptions = {}): UploadRelay {
  const call: typeof fetch = (...args) => (options.fetch ?? globalThis.fetch)(...args);
  const base = (options.baseUrl ?? "").replace(/\/+$/, "") + "/api/phone-upload";
  const fast = options.pollIntervalMs ?? 2000;
  const slow = options.slowPollIntervalMs ?? 5000;
  const slowAfter = options.slowAfterMs ?? 60_000;
  const creating = new Map<string, Promise<unknown>>();

  return {
    createSession(code) {
      const request = call(`${base}/sessions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      }).catch(() => undefined); // offline now: polling will find the session once it exists
      creating.set(code, request);
      return request.then(() => undefined);
    },

    async sendPhoto(code, file, name) {
      let response: Response;
      try {
        response = await call(`${base}/${encodeURIComponent(code)}/photos`, {
          method: "POST",
          headers: { "content-type": file.type || "application/octet-stream", "x-file-name": encodeURIComponent(name) },
          body: await readBytes(file),
        });
      } catch {
        throw new Error("We could not send that photo. Check your connection and try again.");
      }
      if (response.ok) return;
      if (response.status === 404) throw new RelayError("no-session");
      if (response.status === 410) throw new RelayError("expired");
      throw new Error(SEND_FAILURES[response.status] ?? "We could not send that photo. Please try again.");
    },

    receivePhotos(code, onPhoto) {
      let stopped = false;
      let lastId = 0;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const startedAt = Date.now();
      const url = (path: string) => `${base}/${encodeURIComponent(code)}/photos${path}`;

      const poll = async () => {
        let keepGoing = true;
        try {
          await creating.get(code);
          const response = await call(url(`?since=${lastId}`), { cache: "no-store" });
          if (response.status === 404 || response.status === 410) keepGoing = false;
          else if (response.ok) {
            const { photos } = (await response.json()) as { photos: { id: number; name: string; mime: string }[] };
            for (const photo of photos) {
              if (stopped) return;
              const bytes = await call(url(`/${photo.id}`));
              if (!bytes.ok) break; // try this one again on the next poll
              const blob = new Blob([await bytes.arrayBuffer()], { type: photo.mime });
              if (stopped) return;
              lastId = photo.id;
              onPhoto({ name: photo.name, blob });
            }
          }
        } catch {
          // offline or a server hiccup: try again on the next tick
        }
        if (stopped || !keepGoing) return;
        timer = setTimeout(() => void poll(), Date.now() - startedAt >= slowAfter ? slow : fast);
      };

      timer = setTimeout(() => void poll(), 0);
      return () => { stopped = true; if (timer !== undefined) clearTimeout(timer); };
    },
  };
}

/** Pages served over http(s) talk to the server; anything else keeps to the same-browser relay. */
export function createDefaultRelay(
  protocol: string | undefined,
  env: { fetch?: typeof fetch; hasBroadcast?: boolean } = {},
): UploadRelay {
  const fetchFn = env.fetch ?? (typeof fetch === "function" ? fetch.bind(globalThis) : undefined);
  const hasBroadcast = env.hasBroadcast ?? typeof BroadcastChannel !== "undefined";
  if ((protocol === "http:" || protocol === "https:") && fetchFn) return createHttpRelay({ fetch: fetchFn });
  return hasBroadcast ? createBroadcastRelay() : createMemoryRelay();
}

let shared: UploadRelay | null = null;

/** The one place that chooses the relay. */
export function getRelay(): UploadRelay {
  shared ??= createDefaultRelay(typeof location !== "undefined" ? location.protocol : undefined);
  return shared;
}
