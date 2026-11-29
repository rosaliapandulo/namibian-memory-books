import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { NarrationSection } from "./NarrationSection";
import { ReadToMe, type ReadToMeHandle } from "./ReadToMe";
import { addCoverItem, migrateStudio, newCoverItem, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { newTextFrame } from "@/lib/typography/styles";
import { withPageNarration } from "@/lib/narration/data";
import { MIC_BLOCKED, type RecorderEnv, type RecorderLike } from "@/lib/narration/recorder";
import { createNarrationPlayer, type AudioLike, type NarrationPlayer } from "@/lib/narration/player";
import { createHighlighter } from "@/lib/narration/highlight";
import { pageWords } from "@/lib/narration/words";
import type { BookFlow } from "@/lib/typography/book-flow";

const STORY = "The lion woke up and roared";
function kidsBook(kind: "children" | "photo" = "children"): StudioDesign {
  const frame = newCoverItem("text", { text: STORY, frame: newTextFrame("kid-story", 1) });
  const pages = [addCoverItem(newStudioPage("full-caption"), frame), newStudioPage("full-caption")];
  return { ...migrateStudio({ title: "T", order: [], layouts: [] }), sizeId: kind === "photo" ? "square-20" : "a5-landscape", kind, pages };
}
const recorded = (d: StudioDesign) => withPageNarration(d, d.pages[0]!.id, { audioId: "a1", durationMs: 12000, bytes: 5000, mime: "audio/webm" });

class FakeRec implements RecorderLike {
  state = "inactive"; mimeType = "audio/webm";
  ondataavailable: ((e: { data: Blob }) => void) | null = null; onstop: (() => void) | null = null; onerror: ((e: unknown) => void) | null = null;
  start() { this.state = "recording"; }
  stop() { this.ondataavailable?.({ data: new Blob(["sound"]) }); this.state = "inactive"; this.onstop?.(); }
}
const fakeEnv = (over: Partial<RecorderEnv> = {}): RecorderEnv => ({
  getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }),
  MediaRecorder: FakeRec as unknown as RecorderEnv["MediaRecorder"],
  ...over,
});

describe("NarrationSection", () => {
  it("is not shown for a photo book", () => {
    const d = kidsBook("photo");
    const { container } = render(<NarrationSection design={d} getDesign={() => d} commit={() => {}} env={fakeEnv()} />);
    expect(container.querySelector("[data-narration-section]")).toBeNull();
  });

  it("lists each page with its story and whether it is recorded", () => {
    const d = recorded(kidsBook());
    render(<NarrationSection design={d} getDesign={() => d} commit={() => {}} env={fakeEnv()} />);
    const rows = document.querySelectorAll("[data-narration-page]");
    expect(rows).toHaveLength(2);
    expect(rows[0]!.textContent).toContain(STORY);
    expect(rows[0]!.querySelector("[data-narration-state]")!.textContent).toBe("0:12 recorded");
    expect(rows[1]!.querySelector("[data-narration-state]")!.textContent).toBe("Not recorded");
    expect(screen.getByRole("button", { name: "Play page 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Re-record page 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Delete recording of page 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Record page 2" })).toBeTruthy();
  });

  it("records only after Record is pressed, shows a text Recording state, and keeps the clip on Stop", async () => {
    const d = kidsBook();
    const commit = vi.fn();
    const keepClip = vi.fn(async (design: StudioDesign, _pageId: string, _clip: unknown) => recorded(design));
    const getUserMedia = vi.fn(async () => ({ getTracks: () => [{ stop() {} }] }));
    render(<NarrationSection design={d} getDesign={() => d} commit={commit} env={fakeEnv({ getUserMedia })} keepClip={keepClip} />);
    expect(getUserMedia).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Record page 1" }));
    await waitFor(() => expect(screen.getByText(/Recording/)).toBeTruthy());
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /Stop/ }));
    await waitFor(() => expect(commit).toHaveBeenCalledTimes(1));
    expect(keepClip).toHaveBeenCalledTimes(1);
    expect(keepClip.mock.calls[0]![1]).toBe(d.pages[0]!.id);
    expect(commit.mock.calls[0]![0].narration[d.pages[0]!.id].audioId).toBe("a1");
  });

  it("says in plain words when the microphone is blocked and records nothing", async () => {
    const d = kidsBook();
    const commit = vi.fn();
    render(<NarrationSection design={d} getDesign={() => d} commit={commit} env={fakeEnv({ getUserMedia: async () => { throw Object.assign(new Error("x"), { name: "NotAllowedError" }); } })} />);
    fireEvent.click(screen.getByRole("button", { name: "Record page 1" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe(MIC_BLOCKED));
    expect(commit).not.toHaveBeenCalled();
  });

  it("explains when this browser cannot record, and disables Record", () => {
    const d = kidsBook();
    render(<NarrationSection design={d} getDesign={() => d} commit={() => {}} env={{}} />);
    expect(screen.getByRole("alert").textContent).toContain("cannot record sound");
    expect((screen.getByRole("button", { name: "Record page 1" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("deletes a recording as one committed change", () => {
    const d = recorded(kidsBook());
    const commit = vi.fn();
    render(<NarrationSection design={d} getDesign={() => d} commit={commit} env={fakeEnv()} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete recording of page 1" }));
    expect(commit).toHaveBeenCalledTimes(1);
    expect("narration" in commit.mock.calls[0]![0]).toBe(false);
  });

  it("plays a recording through the player and stops on a second press", async () => {
    const d = recorded(kidsBook());
    const play = vi.fn(async () => {}); const stop = vi.fn();
    const createPlayer = () => ({ play, stop, pause() {}, resume: async () => {}, active: false }) as unknown as NarrationPlayer;
    render(<NarrationSection design={d} getDesign={() => d} commit={() => {}} env={fakeEnv()} createPlayer={createPlayer} />);
    fireEvent.click(screen.getByRole("button", { name: "Play page 1" }));
    expect(play).toHaveBeenCalledWith(expect.objectContaining({ audioId: "a1" }), expect.anything());
    fireEvent.click(await screen.findByRole("button", { name: "Stop page 1" }));
    expect(stop).toHaveBeenCalled();
  });
});

/** A flow for the story drawn on two lines, as FlowedFrame draws it. */
function flowFor(d: StudioDesign): BookFlow {
  const id = d.pages[0]!.items![0]!.id;
  return new Map([[id, { columns: [[{ text: "The lion woke", hyphen: false, paraEnd: false, gapBefore: false }, { text: "up and roared", hyphen: false, paraEnd: true, gapBefore: false }]] }]]) as unknown as BookFlow;
}

describe("ReadToMe", () => {
  function fakePlayer() {
    const handlers: { onTime?: (ms: number) => void; onEnd?: () => void } = {};
    const p = { play: vi.fn(async (_e: unknown, h: typeof handlers) => { Object.assign(handlers, h); }), stop: vi.fn(), pause: vi.fn(), resume: vi.fn(async () => {}), active: true };
    return { p: p as unknown as NarrationPlayer, raw: p, handlers };
  }
  const frameDom = () => {
    const root = document.createElement("div");
    root.innerHTML = `<div data-text-frame="kid-story"><div data-frame-line="full">The lion woke</div><div data-frame-line="last">up and roared</div></div>`;
    document.body.appendChild(root);
    return root;
  };

  it("never plays by itself; the first press starts the recording of the page in view", async () => {
    const d = recorded(kidsBook());
    const f = fakePlayer();
    render(<ReadToMe design={d} pageIds={[d.pages[0]!.id]} getRoot={() => null} createPlayer={() => f.p} getFlow={() => flowFor(d)} />);
    expect(f.raw.play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Read to me" }));
    await waitFor(() => expect(f.raw.play).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Pause reading" })).toBeTruthy();
  });

  it("pauses and continues, and Space on the book toggles through the handle", async () => {
    const d = recorded(kidsBook());
    const f = fakePlayer();
    const ref = createRef<ReadToMeHandle>();
    render(<ReadToMe ref={ref} design={d} pageIds={[d.pages[0]!.id]} getRoot={() => null} createPlayer={() => f.p} getFlow={() => flowFor(d)} />);
    act(() => ref.current!.toggle());
    act(() => ref.current!.toggle());
    expect(f.raw.pause).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Continue reading" })).toBeTruthy();
    act(() => ref.current!.toggle());
    expect(f.raw.resume).toHaveBeenCalled();
  });

  it("stops when the page in view changes", async () => {
    const d = recorded(kidsBook());
    const f = fakePlayer();
    const { rerender } = render(<ReadToMe design={d} pageIds={[d.pages[0]!.id]} getRoot={() => null} createPlayer={() => f.p} getFlow={() => flowFor(d)} />);
    fireEvent.click(screen.getByRole("button", { name: "Read to me" }));
    await waitFor(() => expect(f.raw.play).toHaveBeenCalled());
    f.raw.stop.mockClear();
    rerender(<ReadToMe design={d} pageIds={[d.pages[1]!.id]} getRoot={() => null} createPlayer={() => f.p} getFlow={() => flowFor(d)} />);
    expect(f.raw.stop).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Read to me" })).toBeTruthy();
  });

  it("marks the word being read with the word timings, and clears it at the end", async () => {
    const d = recorded(kidsBook());
    const f = fakePlayer();
    const root = frameDom();
    const marked = vi.fn();
    const real = HTMLElement.prototype.setAttribute;
    HTMLElement.prototype.setAttribute = function (name: string, value: string) { if (name === "data-reading") marked(this.textContent); return real.call(this, name, value); };
    render(<ReadToMe design={d} pageIds={[d.pages[0]!.id]} getRoot={() => root} createPlayer={() => f.p} getFlow={() => flowFor(d)} />);
    fireEvent.click(screen.getByRole("button", { name: "Read to me" }));
    await waitFor(() => expect(f.raw.play).toHaveBeenCalled());
    act(() => f.handlers.onTime!(100));
    expect(marked).toHaveBeenLastCalledWith("The lion woke");
    act(() => f.handlers.onTime!(11000));
    expect(marked).toHaveBeenLastCalledWith("up and roared");
    act(() => f.handlers.onEnd!());
    expect(root.querySelector("[data-reading]")).toBeNull();
    HTMLElement.prototype.setAttribute = real;
    root.remove();
  });
});

describe("highlight and words", () => {
  it("gives each word its line and place, from the flow", () => {
    const d = kidsBook();
    const words = pageWords(d, d.pages[0]!.id, flowFor(d));
    expect(words.map((w) => w.text)).toEqual(["The", "lion", "woke", "up", "and", "roared"]);
    expect(words[3]).toMatchObject({ line: 1, from: 0, to: 2 });
  });
  it("falls back to plain words with no place when there is no flow", () => {
    const d = kidsBook();
    expect(pageWords(d, d.pages[0]!.id, undefined).map((w) => w.line)).toEqual([-1, -1, -1, -1, -1, -1]);
  });
  it("marks the whole line when the browser has no word highlighting", () => {
    const root = document.createElement("div");
    root.innerHTML = `<div data-text-frame="x"><div data-frame-line="full">The lion woke</div><div data-frame-line="last">up and roared</div></div>`;
    const hl = createHighlighter(root, {} as Window & typeof globalThis);
    const lines = new Map([["f", ["The lion woke", "up and roared"]]]);
    expect(hl.show({ text: "up", frameId: "f", line: 1, from: 0, to: 2 }, lines)).toBe(true);
    expect(root.querySelectorAll("[data-reading]")).toHaveLength(1);
    hl.clear();
    expect(root.querySelector("[data-reading]")).toBeNull();
  });
  it("does nothing and says so when the frame is not on the page", () => {
    const hl = createHighlighter(document.createElement("div"), {} as Window & typeof globalThis);
    expect(hl.show({ text: "up", frameId: "f", line: 0, from: 0, to: 2 }, new Map([["f", ["x"]]]))).toBe(false);
  });
});

describe("player", () => {
  class FakeAudio implements AudioLike {
    src = ""; currentTime = 0; played = 0; paused = 0;
    listeners: Record<string, () => void> = {};
    play() { this.played++; } pause() { this.paused++; }
    addEventListener(t: string, fn: () => void) { this.listeners[t] = fn; }
    removeEventListener() {}
  }
  const setup = (blob: Blob | null = new Blob(["x"])) => {
    const audio = new FakeAudio();
    let frame: (() => void) | null = null;
    const player = createNarrationPlayer({ loadAudio: async () => blob ?? undefined, createAudio: () => audio, createObjectURL: () => "blob:x", revokeObjectURL: () => {}, raf: (fn) => { frame = fn; return 1; }, caf: () => { frame = null; } });
    return { audio, player, tick: () => frame?.() };
  };
  it("reports the playing time and ends cleanly", async () => {
    const { audio, player, tick } = setup();
    const times: number[] = []; const end = vi.fn();
    await player.play({ audioId: "a" }, { onTime: (ms) => times.push(ms), onEnd: end });
    audio.currentTime = 1.5; tick();
    expect(times).toEqual([1500]);
    audio.listeners["ended"]!();
    expect(end).toHaveBeenCalled();
  });
  it("tells the person when the recording is not on this device", async () => {
    const { player } = setup(null);
    const err = vi.fn();
    await player.play({ audioId: "gone" }, { onError: err });
    expect(err.mock.calls[0]![0]).toContain("not on this device");
  });
  it("a new play or a stop cancels the one before it", async () => {
    const { audio, player } = setup();
    await player.play({ audioId: "a" }, {});
    player.stop();
    expect(audio.paused).toBeGreaterThan(0);
    expect(player.active).toBe(false);
  });
});
