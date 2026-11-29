import { MAX_PAGE_NARRATION_MS } from "./limits";

/** Plain-words problems the person can act on. */
export const MIC_BLOCKED = "The microphone is blocked. Allow it in the address bar and try again.";
export const MIC_MISSING = "No microphone was found. Plug one in or check your device settings, then try again.";
export const MIC_BUSY = "The microphone is being used by another app. Close that app and try again.";
export const CANNOT_RECORD = "This browser cannot record sound. Try a recent version of Chrome, Edge, Firefox or Safari, on a secure (https) page.";
export const RECORD_FAILED = "The recording did not work. Please try again.";

export class NarrationError extends Error {
  constructor(message: string) { super(message); this.name = "NarrationError"; }
}

export type RecordedClip = { blob: Blob; durationMs: number; mime: string; stoppedByLimit: boolean };
export type RecorderState = "idle" | "asking" | "recording";

type TrackLike = { stop(): void };
export type StreamLike = { getTracks(): TrackLike[] };
export type RecorderLike = {
  state: string;
  mimeType: string;
  ondataavailable: ((e: { data: Blob }) => void) | null;
  onstop: (() => void) | null;
  onerror: ((e: unknown) => void) | null;
  start(timeslice?: number): void;
  stop(): void;
};
export type AnalyserLike = { fftSize: number; getByteTimeDomainData(a: Uint8Array): void };
export type AudioContextLike = { createMediaStreamSource(s: StreamLike): { connect(n: unknown): void }; createAnalyser(): AnalyserLike; close(): Promise<void> | void };
export type MediaRecorderCtor = { new (s: StreamLike, o?: { mimeType?: string }): RecorderLike; isTypeSupported?(t: string): boolean };

/** Everything the browser provides, so tests can supply fakes. */
export type RecorderEnv = {
  getUserMedia?: ((c: { audio: boolean }) => Promise<StreamLike>) | undefined;
  MediaRecorder?: MediaRecorderCtor | undefined;
  AudioContext?: (new () => AudioContextLike) | undefined;
  now?: (() => number) | undefined;
  setTimeout?: ((fn: () => void, ms: number) => unknown) | undefined;
  clearTimeout?: ((id: unknown) => void) | undefined;
};

/** Best recording format this browser knows: Opus in WebM (Chrome, Edge, Firefox), else MP4 (Safari). Empty = let the browser choose. */
export const MIME_CHOICES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"] as const;
export function pickMime(env: RecorderEnv): string {
  const ctor = env.MediaRecorder;
  if (!ctor?.isTypeSupported) return "";
  return MIME_CHOICES.find((m) => ctor.isTypeSupported!(m)) ?? "";
}

export function browserEnv(): RecorderEnv {
  if (typeof window === "undefined") return {};
  const w = window as unknown as { MediaRecorder?: MediaRecorderCtor; AudioContext?: RecorderEnv["AudioContext"]; webkitAudioContext?: RecorderEnv["AudioContext"] };
  const md = typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
  return { getUserMedia: md?.getUserMedia ? (c) => md.getUserMedia(c) as Promise<StreamLike> : undefined, MediaRecorder: w.MediaRecorder, AudioContext: w.AudioContext ?? w.webkitAudioContext };
}

/** Can this browser record at all (a microphone API and MediaRecorder)? */
export const canRecord = (env: RecorderEnv = browserEnv()): boolean => !!env.getUserMedia && !!env.MediaRecorder;

export function micErrorMessage(e: unknown): string {
  const name = (e as { name?: string } | null)?.name;
  if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return MIC_BLOCKED;
  if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") return MIC_MISSING;
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return MIC_BUSY;
  return RECORD_FAILED;
}

export type Recorder = {
  readonly state: RecorderState;
  /** Opens the microphone and starts recording. Call it only from a button press. */
  start(): Promise<void>;
  /** Ends the recording and gives the clip. */
  stop(): Promise<RecordedClip>;
  /** Throws the recording away. */
  cancel(): void;
  /** Loudness now, from 0 (silent) to 1. */
  level(): number;
  /** Milliseconds recorded so far. */
  elapsed(): number;
};

/**
 * Records one clip at a time. Never starts by itself: `start` is called by a button.
 * Stops by itself at `limitMs`; the clip is then given to `onLimit`.
 */
export function createRecorder(opts: { env?: RecorderEnv; limitMs?: number; onLimit?: (clip: RecordedClip) => void; onState?: (s: RecorderState) => void } = {}): Recorder {
  const env = opts.env ?? browserEnv();
  const limitMs = opts.limitMs ?? MAX_PAGE_NARRATION_MS;
  const now = env.now ?? (() => (typeof performance === "undefined" ? Date.now() : performance.now()));
  const setT = env.setTimeout ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const clearT = env.clearTimeout ?? ((id: unknown) => clearTimeout(id as ReturnType<typeof setTimeout>));
  let state: RecorderState = "idle";
  let stream: StreamLike | null = null, rec: RecorderLike | null = null, ctx: AudioContextLike | null = null, analyser: AnalyserLike | null = null;
  let chunks: Blob[] = [], startedAt = 0, timer: unknown = null, mime = "";
  let finish: ((c: RecordedClip) => void) | null = null, fail: ((e: Error) => void) | null = null, byLimit = false;
  const set = (s: RecorderState) => { state = s; opts.onState?.(s); };

  const release = () => {
    if (timer !== null) { clearT(timer); timer = null; }
    try { stream?.getTracks().forEach((t) => t.stop()); } catch { /* already stopped */ }
    try { void ctx?.close(); } catch { /* already closed */ }
    stream = rec = ctx = analyser = null;
  };

  return {
    get state() { return state; },
    async start() {
      if (state !== "idle") return;
      if (!env.getUserMedia || !env.MediaRecorder) throw new NarrationError(CANNOT_RECORD);
      set("asking");
      try {
        stream = await env.getUserMedia({ audio: true });
      } catch (e) { set("idle"); throw new NarrationError(micErrorMessage(e)); }
      try {
        mime = pickMime(env);
        rec = new env.MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
        chunks = []; byLimit = false;
        rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
        rec.onerror = () => { const f = fail; release(); fail = finish = null; set("idle"); f?.(new NarrationError(RECORD_FAILED)); };
        rec.onstop = () => {
          const type = rec?.mimeType || mime || "audio/webm";
          const durationMs = Math.round(now() - startedAt);
          const clip: RecordedClip = { blob: new Blob(chunks, { type }), durationMs, mime: type, stoppedByLimit: byLimit };
          const done = finish; release(); finish = fail = null; set("idle");
          if (done) done(clip); else opts.onLimit?.(clip);
        };
        if (env.AudioContext) {
          try { ctx = new env.AudioContext(); const a = ctx.createAnalyser(); a.fftSize = 256; ctx.createMediaStreamSource(stream).connect(a); analyser = a; } catch { analyser = null; }
        }
        startedAt = now();
        rec.start(1000);
        timer = setT(() => { byLimit = true; try { rec?.stop(); } catch { /* already stopped */ } }, limitMs);
        set("recording");
      } catch {
        release(); set("idle");
        throw new NarrationError(RECORD_FAILED);
      }
    },
    stop() {
      return new Promise<RecordedClip>((resolve, reject) => {
        if (state !== "recording" || !rec) { reject(new NarrationError(RECORD_FAILED)); return; }
        finish = resolve; fail = reject;
        try { rec.stop(); } catch { release(); finish = fail = null; set("idle"); reject(new NarrationError(RECORD_FAILED)); }
      });
    },
    cancel() {
      if (rec) { rec.onstop = null; rec.ondataavailable = null; try { rec.stop(); } catch { /* already stopped */ } }
      release(); finish = fail = null; chunks = [];
      if (state !== "idle") set("idle");
    },
    level() {
      if (!analyser || state !== "recording") return 0;
      const data = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(data);
      let peak = 0;
      for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
      return Math.min(1, peak / 100);
    },
    elapsed() { return state === "recording" ? Math.max(0, now() - startedAt) : 0; },
  };
}
