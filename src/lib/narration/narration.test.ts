import { describe, expect, it } from "vitest";
import { cleanNarration, narrationAudioIds, sanitiseNarration, withoutNarration, withPageNarration } from "./data";
import { BOOK_TOO_BIG_MESSAGE, checkNarrationLimits, formatDuration, MAX_BOOK_NARRATION_BYTES, MAX_PAGE_NARRATION_MS, narrationBytes, PAGE_TOO_LONG_MESSAGE } from "./limits";
import { evenWordTimes, timesFor, wordIndexAt } from "./timing";
import { saveNarrationClip } from "./save";
import { NarrationError } from "./recorder";
import { StorageFullError } from "@/lib/book/storage-quota";
import { referencedAudioIds, type StoredDraftRecord } from "@/lib/book/local-draft";
import { normalizeStudio } from "@/lib/book/template-data";
import { migrateStudio, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import type { PageNarration } from "./types";

const entry = (audioId = "a1", extra: Partial<PageNarration> = {}): PageNarration => ({ audioId, durationMs: 5000, bytes: 1000, mime: "audio/webm", ...extra });
const book = (): StudioDesign => ({ ...migrateStudio({ title: "T", order: [], layouts: [] }), sizeId: "a5-landscape", kind: "children", pages: [newStudioPage("full-caption"), newStudioPage("full-caption")] });

describe("narration data", () => {
  it("keeps a readable entry and drops one with no audio id or length", () => {
    expect(sanitiseNarration(entry())).toEqual(entry());
    expect(sanitiseNarration({ audioId: "", durationMs: 5 })).toBeUndefined();
    expect(sanitiseNarration({ audioId: "x", durationMs: 0 })).toBeUndefined();
    expect(sanitiseNarration(null)).toBeUndefined();
  });
  it("drops word timings that do not make sense but keeps the recording", () => {
    expect(sanitiseNarration(entry("a", { words: [{ start: 5, end: 1 }] }))?.words).toBeUndefined();
    expect(sanitiseNarration(entry("a", { words: [{ start: 0, end: 1 }] }))?.words).toEqual([{ start: 0, end: 1 }]);
  });
  it("removes entries for pages that are gone and says so", () => {
    const r = cleanNarration({ p1: entry("a"), gone: entry("b"), bad: { audioId: "" } as unknown as PageNarration }, ["p1", "bad"]);
    expect(Object.keys(r.narration ?? {})).toEqual(["p1"]);
    expect(r.issues).toHaveLength(2);
    expect(cleanNarration(undefined, ["p1"])).toEqual({ narration: undefined, issues: [] });
    expect(cleanNarration({ x: entry() }, ["p1"]).narration).toBeUndefined();
  });
  it("sets and removes a page entry without touching other fields", () => {
    const d = withPageNarration(book(), "p", entry("a"));
    expect(narrationAudioIds(d.narration)).toEqual(["a"]);
    const none = withPageNarration(d, "p", undefined);
    expect("narration" in none).toBe(false);
    expect("narration" in withoutNarration(d)).toBe(false);
  });
  it("old designs with no narration are unchanged by normalizeStudio", () => {
    const r = normalizeStudio(book());
    expect("narration" in r.design).toBe(false);
    expect(r.issues).toEqual([]);
  });
  it("normalizeStudio drops a recording whose page was deleted and keeps the others", () => {
    const d = { ...book(), narration: {} as Record<string, PageNarration> };
    d.narration[d.pages[0]!.id] = entry("keep");
    d.narration["deleted-page"] = entry("dangling");
    const r = normalizeStudio(d);
    expect(Object.values(r.design.narration ?? {}).map((n) => n.audioId)).toEqual(["keep"]);
    expect(r.issues.some((i) => i.includes("no longer in the book"))).toBe(true);
  });
});

describe("narration limits", () => {
  it("allows 3 minutes per page and refuses longer with a plain message", () => {
    expect(checkNarrationLimits({}, "p", { durationMs: MAX_PAGE_NARRATION_MS, bytes: 10 }).ok).toBe(true);
    expect(checkNarrationLimits({}, "p", { durationMs: MAX_PAGE_NARRATION_MS + 5000, bytes: 10 })).toEqual({ ok: false, message: PAGE_TOO_LONG_MESSAGE });
  });
  it("counts the whole book against 40 MB, leaving out the page being replaced", () => {
    const map = { a: entry("a", { bytes: MAX_BOOK_NARRATION_BYTES - 100 }), b: entry("b", { bytes: 50 }) };
    expect(narrationBytes(map)).toBe(MAX_BOOK_NARRATION_BYTES - 50);
    expect(checkNarrationLimits(map, "c", { durationMs: 1000, bytes: 200 })).toEqual({ ok: false, message: BOOK_TOO_BIG_MESSAGE });
    expect(checkNarrationLimits(map, "a", { durationMs: 1000, bytes: MAX_BOOK_NARRATION_BYTES - 60 }).ok).toBe(true);
  });
  it("formats a length as minutes and seconds", () => {
    expect(formatDuration(12000)).toBe("0:12");
    expect(formatDuration(125400)).toBe("2:05");
  });
});

describe("saving a clip", () => {
  const clip = (size = 100, durationMs = 4000) => ({ blob: new Blob([new Uint8Array(size)]), durationMs, mime: "audio/webm" });
  it("writes the audio once and returns the design with the entry", async () => {
    const saved: string[] = [];
    const d = book();
    const next = await saveNarrationClip(d, d.pages[0]!.id, clip(), { save: async (id) => { saved.push(id); }, newId: () => "audio-1" });
    expect(saved).toEqual(["audio-1"]);
    expect(next.narration?.[d.pages[0]!.id]).toMatchObject({ audioId: "audio-1", durationMs: 4000, bytes: 100, mime: "audio/webm" });
    expect(d.narration).toBeUndefined();
  });
  it("refuses an over-long clip, an empty clip and an unknown page without writing", async () => {
    const d = book();
    const save = async () => { throw new Error("must not write"); };
    await expect(saveNarrationClip(d, d.pages[0]!.id, clip(100, MAX_PAGE_NARRATION_MS + 9000), { save })).rejects.toThrow(PAGE_TOO_LONG_MESSAGE);
    await expect(saveNarrationClip(d, d.pages[0]!.id, clip(0), { save })).rejects.toBeInstanceOf(NarrationError);
    await expect(saveNarrationClip(d, "nope", clip(), { save })).rejects.toBeInstanceOf(NarrationError);
  });
  it("passes the plain storage-full message through when the device is full", async () => {
    const d = book();
    await expect(saveNarrationClip(d, d.pages[0]!.id, clip(), { save: async () => { throw new StorageFullError(); } })).rejects.toBeInstanceOf(StorageFullError);
  });
});

describe("audio kept by saved books", () => {
  it("lists the audio ids every record uses, so clean-up never removes a shared recording", () => {
    const d = withPageNarration(book(), "p", entry("shared"));
    const rec = (studio?: StudioDesign) => ({ title: "t", photos: [], order: [], layouts: [], step: "editor", savedAt: "", ...(studio ? { studio } : {}) }) as StoredDraftRecord;
    expect([...referencedAudioIds([rec(d), rec(d), rec()])]).toEqual(["shared"]);
  });
});

describe("even word timing", () => {
  it("shares the length by characters, covers the whole recording and never overlaps", () => {
    const t = evenWordTimes(["a", "bbb", "cc"], 6000);
    expect(t[0]).toEqual({ start: 0, end: 1000 });
    expect(t[1]).toEqual({ start: 1000, end: 4000 });
    expect(t[2]).toEqual({ start: 4000, end: 6000 });
  });
  it("gives no timings without words or length", () => {
    expect(evenWordTimes([], 1000)).toEqual([]);
    expect(evenWordTimes(["a"], 0)).toEqual([]);
  });
  it("finds the word being read", () => {
    const t = evenWordTimes(["one", "two", "three"], 1100);
    expect(wordIndexAt(t, 0)).toBe(0);
    expect(wordIndexAt(t, 350)).toBe(1);
    expect(wordIndexAt(t, 5000)).toBe(2);
    expect(wordIndexAt(t, -5)).toBe(-1);
    expect(wordIndexAt([], 10)).toBe(-1);
  });
  it("uses hand timings only when they match the words on the page", () => {
    const saved = [{ start: 0, end: 10 }, { start: 10, end: 20 }];
    expect(timesFor(["a", "b"], 1000, saved)).toEqual(saved);
    expect(timesFor(["a", "b", "c"], 900, saved)).toHaveLength(3);
  });
});
