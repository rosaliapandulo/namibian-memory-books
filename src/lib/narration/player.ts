import type { PageNarration } from "./types";

export type AudioLike = {
  src: string;
  currentTime: number;
  play(): Promise<void> | void;
  pause(): void;
  addEventListener(type: "ended" | "error", fn: () => void): void;
  removeEventListener?(type: "ended" | "error", fn: () => void): void;
};

export type PlayerEnv = {
  loadAudio: (audioId: string) => Promise<Blob | undefined>;
  createAudio?: () => AudioLike;
  createObjectURL?: (b: Blob) => string;
  revokeObjectURL?: (u: string) => void;
  raf?: (fn: () => void) => number;
  caf?: (id: number) => void;
};

export const AUDIO_MISSING = "This recording is not on this device, so it cannot be played here. Record the page again.";
export const AUDIO_BLOCKED = "The browser did not allow the sound to play. Press the button again.";

export type PlayHandlers = { onTime?: (ms: number) => void; onEnd?: () => void; onError?: (message: string) => void };

/** Plays one page recording at a time and reports the playing time, about once per screen frame. */
export function createNarrationPlayer(env: PlayerEnv) {
  const raf = env.raf ?? ((fn) => requestAnimationFrame(fn));
  const caf = env.caf ?? ((id) => cancelAnimationFrame(id));
  let audio: AudioLike | null = null, url = "", frame = 0, token = 0, paused = false;
  let handlers: PlayHandlers = {};
  let onEnded: (() => void) | null = null;

  const teardown = () => {
    if (frame) { caf(frame); frame = 0; }
    if (audio && onEnded) audio.removeEventListener?.("ended", onEnded);
    try { audio?.pause(); } catch { /* nothing playing */ }
    if (url) { (env.revokeObjectURL ?? URL.revokeObjectURL)(url); url = ""; }
    audio = null; onEnded = null; paused = false;
  };
  const loop = () => {
    if (!audio) return;
    handlers.onTime?.(audio.currentTime * 1000);
    frame = raf(loop);
  };

  return {
    /** Loads and starts a recording. Must be called from a button press (browsers refuse sound otherwise). */
    async play(entry: Pick<PageNarration, "audioId">, h: PlayHandlers = {}): Promise<void> {
      teardown();
      const mine = ++token;
      handlers = h;
      const blob = await env.loadAudio(entry.audioId).catch(() => undefined);
      if (mine !== token) return;
      if (!blob) { h.onError?.(AUDIO_MISSING); return; }
      const a = env.createAudio ? env.createAudio() : (new Audio() as unknown as AudioLike);
      audio = a;
      url = (env.createObjectURL ?? URL.createObjectURL)(blob);
      a.src = url;
      onEnded = () => { if (mine !== token) return; h.onTime?.(a.currentTime * 1000); teardown(); h.onEnd?.(); };
      a.addEventListener("ended", onEnded);
      a.addEventListener("error", () => { if (mine === token) { teardown(); h.onError?.(AUDIO_MISSING); } });
      try { await a.play(); } catch { if (mine === token) { teardown(); h.onError?.(AUDIO_BLOCKED); } return; }
      if (mine !== token) return;
      frame = raf(loop);
    },
    pause() { if (audio && !paused) { audio.pause(); paused = true; if (frame) { caf(frame); frame = 0; } } },
    async resume() { if (audio && paused) { paused = false; try { await audio.play(); } catch { handlers.onError?.(AUDIO_BLOCKED); return; } frame = raf(loop); } },
    /** Stops and forgets the recording. Safe to call at any time. */
    stop() { token++; teardown(); },
    get active() { return !!audio; },
  };
}
export type NarrationPlayer = ReturnType<typeof createNarrationPlayer>;
