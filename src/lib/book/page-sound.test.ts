import { describe, expect, it, vi } from "vitest";
import { createPageTurnPlayer } from "./page-sound";

class FakeAudio {
  static made: FakeAudio[] = [];
  src: string; volume = 1; playbackRate = 1; preload = ""; currentTime = 0; plays = 0;
  constructor(src: string) { this.src = src; FakeAudio.made.push(this); }
  play() { this.plays++; return Promise.resolve(); }
}

describe("page turn sound", () => {
  it("plays the recorded clip and reports that it did", async () => {
    FakeAudio.made = [];
    const play = createPageTurnPlayer("/sounds/page-turn.mp3", FakeAudio as never, () => 0.5);
    expect(await play(false)).toBe(true);
    expect(FakeAudio.made[0]!.src).toBe("/sounds/page-turn.mp3");
    expect(FakeAudio.made.reduce((n, a) => n + a.plays, 0)).toBe(1);
  });
  it("varies the pitch a little and plays harder turns louder", async () => {
    FakeAudio.made = [];
    const play = createPageTurnPlayer("/s.mp3", FakeAudio as never, () => 1);
    await play(false);
    const soft = FakeAudio.made[0]!;
    const softVolume = soft.volume;
    expect(soft.playbackRate).toBeGreaterThan(1);
    expect(soft.playbackRate).toBeLessThan(1.1);
    await play(true);
    const hard = FakeAudio.made.find((a) => a !== soft && a.plays > 0) ?? soft;
    expect(hard.volume).toBeGreaterThan(softVolume);
  });
  it("rotates through a small pool so quick flips can overlap", async () => {
    FakeAudio.made = [];
    const play = createPageTurnPlayer("/s.mp3", FakeAudio as never, () => 0.5);
    await play(false); await play(false); await play(false); await play(false);
    expect(FakeAudio.made.length).toBe(3);
  });
  it("says no when the browser blocks sound, so the caller can use its fallback", async () => {
    class Blocked extends FakeAudio { override play() { return Promise.reject(new Error("blocked")); } }
    expect(await createPageTurnPlayer("/s.mp3", Blocked as never)(false)).toBe(false);
    expect(await createPageTurnPlayer("/s.mp3", null as never)(false)).toBe(false);
    const throwing = vi.fn(() => { throw new Error("no audio"); });
    expect(await createPageTurnPlayer("/s.mp3", throwing as never)(false)).toBe(false);
  });
});
