import { describe, expect, it } from "vitest";
import { cropMarks, foldMarks, slugOrigin } from "./marks";
import { mmToPt, pageBoxes } from "./boxes";

const spec = { trimWidthMm: 200, trimHeightMm: 200, bleedMm: 3 };

describe("cropMarks", () => {
  const marks = cropMarks(spec);
  const { trim, bleed, media } = pageBoxes(spec);

  it("draws 8 marks, two per corner", () => {
    expect(marks).toHaveLength(8);
  });

  it("every mark is 5 mm long", () => {
    for (const m of marks) expect(Math.hypot(m.x2 - m.x1, m.y2 - m.y1)).toBeCloseTo(mmToPt(5), 6);
  });

  it("starts 2 mm outside the bleed edge, so nothing prints in the bleed", () => {
    const bottomLeftHorizontal = marks.find((m) => m.y1 === trim.y && m.x1 < trim.x)!;
    expect(trim.x - bottomLeftHorizontal.x1).toBeCloseTo(mmToPt(3 + 2), 6);
    expect(bleed.x - bottomLeftHorizontal.x1).toBeCloseTo(mmToPt(2), 6);
  });

  it("no mark enters the bleed box and none leaves the media box", () => {
    for (const m of marks) for (const [x, y] of [[m.x1, m.y1], [m.x2, m.y2]] as const) {
      const inBleed = x > bleed.x + 1e-6 && x < bleed.x + bleed.w - 1e-6 && y > bleed.y + 1e-6 && y < bleed.y + bleed.h - 1e-6;
      expect(inBleed).toBe(false);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(media.w + 1e-6);
      expect(y).toBeLessThanOrEqual(media.h + 1e-6);
    }
  });

  it("lines up with the trim corners", () => {
    const xs = new Set(marks.filter((m) => m.x1 === m.x2).map((m) => Math.round(m.x1 * 1000)));
    expect([...xs].sort()).toEqual([Math.round(trim.x * 1000), Math.round((trim.x + trim.w) * 1000)].sort());
  });

  it("with no bleed the marks start 2 mm from the trim", () => {
    const s = { trimWidthMm: 150, trimHeightMm: 150, bleedMm: 0 };
    const t = pageBoxes(s).trim;
    const m = cropMarks(s).find((x) => x.y1 === t.y && x.x1 < t.x)!;
    expect(t.x - m.x1).toBeCloseTo(mmToPt(2), 6);
  });
});

describe("foldMarks", () => {
  it("is empty for an interior page", () => {
    expect(foldMarks(spec)).toEqual([]);
  });

  it("puts a mark above and below each fold, at the fold x", () => {
    const cover = { trimWidthMm: 434.3, trimHeightMm: 230, bleedMm: 3, foldXsMm: [15, 215, 219.3, 419.3] };
    const marks = foldMarks(cover);
    const { trim } = pageBoxes(cover);
    expect(marks).toHaveLength(8);
    expect(marks[0]!.x1).toBeCloseTo(trim.x + mmToPt(15), 6);
    expect(marks[0]!.y1).toBeLessThan(trim.y);
    expect(marks[1]!.y1).toBeGreaterThan(trim.y + trim.h);
  });
});

describe("slugOrigin", () => {
  it("sits under the marks band, left aligned with the trim", () => {
    const { trim } = pageBoxes(spec);
    const o = slugOrigin(spec);
    expect(o.x).toBeCloseTo(trim.x, 6);
    expect(o.y).toBeLessThan(trim.y - mmToPt(3 + 2 + 5));
    expect(o.y).toBeGreaterThan(0);
  });
});
