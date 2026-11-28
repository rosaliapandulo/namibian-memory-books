import { describe, expect, it } from "vitest";
import { buildFinishingNote, countFinishingBooks, designWantsFinishing, finishingRow, parseFinishingNote, stripFinishingNote } from "./finishing-note";

describe("finishing note", () => {
  it("writes the line with the fee when there is one", () => {
    expect(buildFinishingNote({ books: 2, cents: 50000 })).toBe("[Finishing: yes, 2 books, 50000 cents]");
    expect(buildFinishingNote({ books: 1, cents: 25000 })).toBe("[Finishing: yes, 1 book, 25000 cents]");
  });
  it("writes a plain yes while the shop has no price (a quote)", () => {
    expect(buildFinishingNote({ books: 1, cents: null })).toBe("[Finishing: yes]");
  });
  it("writes nothing when no book asks for it", () => {
    expect(buildFinishingNote({ books: 0, cents: 100 })).toBe("");
  });
  it("reads what it writes", () => {
    expect(parseFinishingNote("[Finishing: yes, 2 books, 50000 cents]")).toEqual({ books: 2, cents: 50000 });
    expect(parseFinishingNote("Please wrap\n[Finishing: yes]\n[Tracking: ABCDEFGH2345]")).toEqual({ books: null, cents: null });
    expect(parseFinishingNote("[Finishing: yes, 1 book, 0 cents]")).toEqual({ books: 1, cents: 0 });
  });
  it("answers null when the customer did not ask", () => {
    for (const v of [null, undefined, "", "Finishing: yes", "[Finishing: no]", "[Finishing: maybe]"]) expect(parseFinishingNote(v)).toBeNull();
  });
  it("cannot be forged by odd numbers", () => {
    expect(parseFinishingNote("[Finishing: yes, -5 cents]")).toBeNull();
  });
  it("labels the cart row", () => {
    expect(finishingRow({ books: 1, cents: 25000 })).toEqual({ label: "Finishing service", cents: 25000 });
    expect(finishingRow({ books: null, cents: null })).toBeNull();
    expect(finishingRow(null)).toBeNull();
  });
  it("hides the line from the customer's own words", () => {
    expect(stripFinishingNote("Wrap it\n[Finishing: yes, 1 book, 100 cents]\n[Tracking: ABCDEFGH2345]")).toBe("Wrap it\n[Tracking: ABCDEFGH2345]");
    expect(stripFinishingNote(null)).toBe("");
  });

  it("reads the request from a saved book design, and counts the books that asked", () => {
    expect(designWantsFinishing({ finishingService: true, pages: [] })).toBe(true);
    for (const v of [null, undefined, {}, { finishingService: false }, { finishingService: "yes" }, "x", 5]) expect(designWantsFinishing(v)).toBe(false);
    expect(countFinishingBooks([{ finishingService: true }, null, { finishingService: true }, {}])).toBe(2);
  });
});
