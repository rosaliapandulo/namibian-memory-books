import { describe, expect, it } from "vitest";
import { migrateStudio, newStudioPage, type StudioDesign } from "@/lib/book/studio";
import { buildJobTicket, preflightSummary } from "./manifest";
import { checkPrintContract } from "../issues";

const files = { rasterDpi: 300, interiorFile: "a-interior.pdf", coverFile: "a-cover.pdf", blankPagesAdded: 0 };
const now = new Date("2026-11-28T10:00:00Z");

function book(pages: number, patch: Partial<StudioDesign> = {}): StudioDesign {
  const base = migrateStudio({ title: "", order: [], layouts: [], studio: undefined } as never);
  return { ...base, front: { ...base.front, title: "Our Namibia", imageId: "ok", style: "photo" }, pages: Array.from({ length: pages }, () => ({ ...newStudioPage("full-caption", ["ok"]), text: "A day" })), ...patch };
}

describe("buildJobTicket", () => {
  const design = book(20);
  const images = { ok: { width: 4000, height: 3000 } };
  const t = buildJobTicket({ bookId: "B-1", title: "Our Namibia", design, images, bleedMm: 3, files, now });

  it("says it is a draft and lists what the printer must confirm", () => {
    expect(t.draft).toBe(true);
    expect(t.unconfirmed.contract).toBe(true);
    expect(t.unconfirmed.printSpec).toBe(true);
    expect(t.unconfirmed.mustConfirm.length).toBeGreaterThanOrEqual(7);
    expect(t.generatedAt).toBe("2026-11-28T10:00:00.000Z");
  });

  it("describes the trim, the interior and the cover wrap with exact numbers", () => {
    expect(t.trim).toMatchObject({ id: "square-20", widthMm: 200, heightMm: 200 });
    expect(t.bleedMm).toBe(3);
    expect(t.interior).toMatchObject({ file: "a-interior.pdf", pages: 20, printedPages: 20, pageSizeMm: { width: 206, height: 206 } });
    expect(t.cover.spineMm).toBe(4.3);
    expect(t.cover.fileSizeMm).toEqual({ width: 440.3, height: 236 });
    expect(t.cover.flatTrimMm.width).toBeCloseTo(434.3, 6);
    expect(t.cover.foldXsMm).toHaveLength(4);
  });

  it("carries the same pre-flight issues as checkPrintContract", () => {
    const issues = checkPrintContract(design, images);
    expect(t.preflight.issues).toHaveLength(issues.length);
    expect(t.preflight.counts.info + t.preflight.counts.warn + t.preflight.counts.block).toBe(issues.length);
  });

  it("reports the text as pictures, not live fonts", () => {
    expect(t.fonts.mode).toBe("pictures");
    expect(t.fonts.embedded).toEqual([]);
    expect(t.fonts.library).toContain("Lora");
  });

  it("holds no personal data: the JSON has no file names of photos", () => {
    expect(JSON.stringify(t)).not.toMatch(/\.(jpe?g|png|heic)\b/i);
  });

  it("flags a sample picture as a serious problem", () => {
    const bad = book(20, { pages: book(20).pages.map((p, i) => (i === 0 ? { ...p, slots: [{ imageId: "s1", crop: { x: 50, y: 50, zoom: 1 } }] } : p)) as never });
    const ticket = buildJobTicket({ bookId: "B", title: "T", design: bad, images, bleedMm: 3, files, now });
    expect(ticket.preflight.worst).toBe("block");
    expect(ticket.preflight.issues.some((i) => i.rule === "sample-picture" && i.page === "Page 1")).toBe(true);
  });
});

describe("preflightSummary", () => {
  it("is plain words", () => {
    expect(preflightSummary({ info: 0, warn: 0, block: 0 })).toBe("No problems found");
    expect(preflightSummary({ info: 3, warn: 1, block: 2 })).toBe("2 serious problems, 1 warning, 3 notes");
  });
});
