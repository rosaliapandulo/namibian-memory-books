import { beforeEach, describe, expect, it } from "vitest";
import { addSaved, readSaved, removeSaved, savedFromCartRow } from "./saved-for-later";

const row = (id: string, quantity = 1) => ({ project_id: id, quantity, projects: { title: `Book ${id}`, size: "square-20", cover_type: "hardcover", page_count: 20 } });

describe("Save for later", () => {
  beforeEach(() => localStorage.clear());

  it("starts empty and ignores damaged storage", () => {
    expect(readSaved("u1")).toEqual([]);
    localStorage.setItem("nmb-saved-for-later:u1", "{not json");
    expect(readSaved("u1")).toEqual([]);
    localStorage.setItem("nmb-saved-for-later:u1", JSON.stringify([{ nope: 1 }, "x", null]));
    expect(readSaved("u1")).toEqual([]);
  });

  it("keeps the book's details and quantity, newest first", () => {
    addSaved("u1", savedFromCartRow(row("a", 2)));
    const list = addSaved("u1", savedFromCartRow(row("b")))!;
    expect(list.map((i) => i.projectId)).toEqual(["b", "a"]);
    expect(readSaved("u1")[1]).toMatchObject({ projectId: "a", title: "Book a", size: "square-20", cover: "hardcover", pages: 20, quantity: 2 });
  });

  it("holds a book once: saving it again replaces the earlier entry", () => {
    addSaved("u1", savedFromCartRow(row("a", 1)));
    const list = addSaved("u1", savedFromCartRow(row("a", 3)))!;
    expect(list).toHaveLength(1);
    expect(list[0]!.quantity).toBe(3);
  });

  it("keeps each visitor's list separate", () => {
    addSaved("u1", savedFromCartRow(row("a")));
    expect(readSaved("u2")).toEqual([]);
  });

  it("removes one book and leaves the rest", () => {
    addSaved("u1", savedFromCartRow(row("a")));
    addSaved("u1", savedFromCartRow(row("b")));
    expect(removeSaved("u1", "a").map((i) => i.projectId)).toEqual(["b"]);
    expect(readSaved("u1").map((i) => i.projectId)).toEqual(["b"]);
  });

  it("names an untitled book and only keeps the preview row when given one", () => {
    expect(savedFromCartRow({ ...row("a"), projects: { ...row("a").projects, title: "" } }).title).toBe("Untitled book");
    expect(savedFromCartRow(row("a")).previewItem).toBeUndefined();
  });

  it("reports failure when the browser cannot store the list", () => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new Error("full"); };
    try {
      expect(addSaved("u1", savedFromCartRow(row("a")))).toBeNull();
    } finally {
      Storage.prototype.setItem = original;
    }
  });
});
