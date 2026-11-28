/**
 * Plays a recorded page-turn clip for the flip book. A small pool lets quick flips overlap, the pitch
 * varies a little so it never sounds like a loop, and it answers false when the browser blocks sound
 * or has no audio, so the caller can fall back to its synthesised paper sound.
 */
type AudioLike = { src: string; volume: number; playbackRate: number; preload: string; currentTime: number; play(): Promise<void> | void };
type AudioCtor = new (src: string) => AudioLike;

const POOL_SIZE = 3;

export function createPageTurnPlayer(src: string, Ctor: AudioCtor | undefined = typeof Audio === "undefined" ? undefined : (Audio as unknown as AudioCtor), random: () => number = Math.random) {
  let pool: AudioLike[] | null = null;
  let next = 0;
  return async function play(hard: boolean): Promise<boolean> {
    if (!Ctor) return false;
    try {
      pool ??= [];
      let clip = pool[next];
      if (!clip && pool.length < POOL_SIZE) {
        clip = new Ctor(src);
        clip.preload = "auto";
        pool.push(clip);
      }
      clip ??= pool[next % pool.length]!;
      next = (next + 1) % POOL_SIZE;
      clip.currentTime = 0;
      clip.playbackRate = 0.94 + random() * 0.12;
      clip.volume = hard ? 0.9 : 0.65;
      await clip.play();
      return true;
    } catch {
      return false;
    }
  };
}
