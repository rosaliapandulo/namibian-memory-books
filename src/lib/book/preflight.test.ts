import { describe, expect, it } from "vitest";
import { migrateStudio, newStudioPage, type StudioDesign } from "./studio";
import { runPreflight } from "./preflight";

const base = migrateStudio({ title: "", order: [], layouts: [], studio: undefined } as never);
const book = (pages: StudioDesign["pages"], front: Partial<StudioDesign["front"]> = {}): StudioDesign => ({ ...base, front: { ...base.front, style: "photo", title: "", imageId: "ok", ...front }, spine: { text: "" }, pages });
const twenty = (make: (i: number) => StudioDesign["pages"][number]) => Array.from({ length: 20 }, (_, i) => make(i));
const good = (i: number) => ({ ...newStudioPage("full-caption", ["ok"]), text: `Day ${i}` });
const sizes = { ok: { width: 4000, height: 3000 } };

describe("preflight tally", () => {
  it("counts every check as ready for a good book", () => {
    const r = runPreflight(book(twenty(good)), sizes);
    expect(r.checksTotal).toBeGreaterThan(5);
    expect(r.checksReady).toBe(r.checksTotal);
  });
  it("counts what needs a look and keeps ready plus look equal to the total", () => {
    const pages = twenty((i) => (i === 2 ? newStudioPage("full-caption", ["s1"]) : i === 5 ? { ...newStudioPage("full-caption", []), text: "" } : good(i)));
    const r = runPreflight(book(pages), sizes);
    expect(r.problemCount).toBe(2);
    expect(r.checksReady).toBe(r.checksTotal - 2);
  });
  it("never goes below zero", () => {
    const r = runPreflight(book([]), sizes);
    expect(r.checksReady).toBeGreaterThanOrEqual(0);
  });
});

describe("preflight", () => {
  it("is clear for a good book and always allows ordering", () => {
    const r = runPreflight(book(twenty(good)), sizes);
    expect(r).toMatchObject({ items: [], problemCount: 0, needsAcknowledge: false, canOrder: true, unmeasuredPhotos: 0 });
  });
  it("groups sample pictures, empty pages and a missing cover photo with the pages to visit", () => {
    const pages = twenty((i) => (i === 2 ? newStudioPage("full-caption", ["s1"]) : i === 5 || i === 6 ? { ...newStudioPage("full-caption", []), text: "" } : good(i)));
    const r = runPreflight(book(pages, { imageId: null }), sizes);
    const by = Object.fromEntries(r.items.map((i) => [i.rule, i]));
    expect(by["sample-picture"]).toMatchObject({ severity: "block", count: 1, title: "A sample picture is still in your book" });
    expect(by["sample-picture"]!.locations.map((l) => l.label)).toEqual(["Page 3"]);
    expect(by["empty-page"]).toMatchObject({ severity: "warn", count: 2, title: "2 pages are empty" });
    expect(by["empty-page"]!.locations.map((l) => l.label)).toEqual(["Page 6", "Page 7"]);
    expect(by["missing-cover-photo"]!.locations.map((l) => l.label)).toEqual(["Front cover"]);
    expect(r.items[0]!.severity).toBe("block");
    expect(r).toMatchObject({ blockCount: 1, warnCount: 2, problemCount: 3, needsAcknowledge: true, canOrder: true });
  });
  it("reports very low resolution photos with the count", () => {
    const pages = twenty((i) => (i < 2 ? newStudioPage("full", ["low"]) : good(i)));
    const r = runPreflight(book(pages), { ...sizes, low: { width: 1200, height: 800 } });
    expect(r.items.find((i) => i.rule === "photo-low-resolution")).toMatchObject({ severity: "block", title: "2 photos are too small for a full page", count: 2 });
  });
  it("keeps blank-page and thin spine facts as notes, not problems", () => {
    const r = runPreflight(book([...twenty(good), good(20)]), sizes);
    expect(r.problemCount).toBe(0);
    expect(r.notes.map((n) => n.rule)).toEqual(["page-count"]);
  });
  it("says how many photos could not be checked", () => {
    expect(runPreflight(book(twenty(good)), {}).unmeasuredPhotos).toBe(1);
  });
  it("never stops an order, whatever is wrong", () => {
    expect(runPreflight(book(Array.from({ length: 150 }, (_, i) => newStudioPage("full-caption", ["s1"]))), {}).canOrder).toBe(true);
  });
  it("uses plain words with no em dashes", () => {
    const r = runPreflight(book(twenty((i) => (i < 3 ? { ...newStudioPage("full-caption", ["s1"]), text: "" } : good(i))), { imageId: null }), sizes);
    for (const i of r.items) expect(`${i.title} ${i.detail} ${i.fix}`).not.toMatch(/[—–]/);
  });
});
