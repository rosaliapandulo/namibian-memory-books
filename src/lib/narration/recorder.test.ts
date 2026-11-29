import { describe, expect, it, vi } from "vitest";
import { canRecord, CANNOT_RECORD, createRecorder, MIC_BLOCKED, MIC_BUSY, MIC_MISSING, NarrationError, pickMime, type RecorderEnv, type RecorderLike } from "./recorder";

class FakeRec implements RecorderLike {
  static supported = ["audio/mp4"];
  static last: FakeRec | null = null;
  static isTypeSupported(t: string) { return FakeRec.supported.includes(t); }
  state = "inactive"; mimeType: string;
  ondataavailable: ((e: { data: Blob }) => void) | null = null; onstop: (() => void) | null = null; onerror: ((e: unknown) => void) | null = null;
  constructor(public stream: unknown, public opts?: { mimeType?: string }) { this.mimeType = opts?.mimeType ?? ""; FakeRec.last = this; }
  start() { this.state = "recording"; }
  stop() { this.ondataavailable?.({ data: new Blob(["sound"]) }); this.state = "inactive"; this.onstop?.(); }
}
const Rec = FakeRec as unknown as RecorderEnv["MediaRecorder"];

function env(over: Partial<RecorderEnv> = {}) {
  const stopTrack = vi.fn();
  let clock = 1000;
  const timers: Array<{ fn: () => void; ms: number; id: number }> = [];
  const e = {
    getUserMedia: async () => ({ getTracks: () => [{ stop: stopTrack }] }),
    MediaRecorder: Rec,
    now: () => clock,
    setTimeout: (fn: () => void, ms: number) => { timers.push({ fn, ms, id: timers.length + 1 }); return timers.length; },
    clearTimeout: (id: unknown) => { const i = timers.findIndex((x) => x.id === id); if (i >= 0) timers.splice(i, 1); },
    ...over,
  } satisfies RecorderEnv;
  return { e, tick: (ms: number) => { clock += ms; }, stopTrack, timers };
}

describe("recorder", () => {
  it("picks webm/opus where it exists, falls back to mp4 for Safari, and knows when neither is there", () => {
    FakeRec.supported = ["audio/webm;codecs=opus", "audio/mp4"];
    expect(pickMime({ MediaRecorder: Rec })).toBe("audio/webm;codecs=opus");
    FakeRec.supported = ["audio/mp4"];
    expect(pickMime({ MediaRecorder: Rec })).toBe("audio/mp4");
    FakeRec.supported = [];
    expect(pickMime({ MediaRecorder: Rec })).toBe("");
  });
  it("is feature detected", () => {
    expect(canRecord({})).toBe(false);
    expect(canRecord(env().e)).toBe(true);
  });
  it("says so in plain words when the browser cannot record", async () => {
    await expect(createRecorder({ env: {} }).start()).rejects.toThrow(CANNOT_RECORD);
  });
  it.each([["NotAllowedError", MIC_BLOCKED], ["NotFoundError", MIC_MISSING], ["NotReadableError", MIC_BUSY]])("turns %s into a plain message and stays idle", async (name, message) => {
    const rec = createRecorder({ env: env({ getUserMedia: async () => { throw Object.assign(new Error("x"), { name }); } }).e });
    await expect(rec.start()).rejects.toThrow(message);
    expect(rec.state).toBe("idle");
  });
  it("records, stops, measures the length, and lets go of the microphone", async () => {
    FakeRec.supported = ["audio/mp4"];
    const t = env();
    const states: string[] = [];
    const rec = createRecorder({ env: t.e, onState: (s) => states.push(s) });
    expect(rec.state).toBe("idle");
    await rec.start();
    expect(rec.state).toBe("recording");
    expect(FakeRec.last?.opts?.mimeType).toBe("audio/mp4");
    t.tick(7000);
    expect(rec.elapsed()).toBe(7000);
    const clip = await rec.stop();
    expect(clip.durationMs).toBe(7000);
    expect(clip.mime).toBe("audio/mp4");
    expect(clip.blob.size).toBeGreaterThan(0);
    expect(clip.stoppedByLimit).toBe(false);
    expect(t.stopTrack).toHaveBeenCalled();
    expect(states).toEqual(["asking", "recording", "idle"]);
  });
  it("never starts by itself: creating a recorder does not open the microphone", () => {
    const getUserMedia = vi.fn();
    createRecorder({ env: env({ getUserMedia }).e });
    expect(getUserMedia).not.toHaveBeenCalled();
  });
  it("stops by itself at the page limit and hands the clip over", async () => {
    const t = env();
    const onLimit = vi.fn();
    const rec = createRecorder({ env: t.e, limitMs: 180000, onLimit });
    await rec.start();
    expect(t.timers[0]!.ms).toBe(180000);
    t.tick(180000);
    t.timers[0]!.fn();
    expect(onLimit).toHaveBeenCalledTimes(1);
    expect(onLimit.mock.calls[0]![0]).toMatchObject({ durationMs: 180000, stoppedByLimit: true });
    expect(rec.state).toBe("idle");
  });
  it("cancel throws the recording away and releases the microphone", async () => {
    const t = env();
    const onLimit = vi.fn();
    const rec = createRecorder({ env: t.e, onLimit });
    await rec.start();
    rec.cancel();
    expect(rec.state).toBe("idle");
    expect(t.stopTrack).toHaveBeenCalled();
    expect(onLimit).not.toHaveBeenCalled();
  });
  it("reads a loudness from the analyser", async () => {
    class Ctx { createMediaStreamSource() { return { connect() {} }; } createAnalyser() { return { fftSize: 0, getByteTimeDomainData(a: Uint8Array) { a.fill(178); } }; } close() {} }
    const rec = createRecorder({ env: env({ AudioContext: Ctx as unknown as RecorderEnv["AudioContext"] }).e });
    expect(rec.level()).toBe(0);
    await rec.start();
    expect(rec.level()).toBe(0.5);
    await rec.stop();
    expect(rec.level()).toBe(0);
  });
  it("a stop with nothing recording is a plain error", async () => {
    await expect(createRecorder({ env: env().e }).stop()).rejects.toBeInstanceOf(NarrationError);
  });
});
