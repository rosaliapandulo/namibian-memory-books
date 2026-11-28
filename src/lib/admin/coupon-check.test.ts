import { describe, expect, it } from "vitest";
import { blockingErrors, relativeDay, validateCoupon } from "./coupon-check";

const base = { code: "SPRING10", kind: "percent" as const, value: "10", startsAt: "", endsAt: "" };
describe("validateCoupon", () => {
  it("accepts a good coupon", () => expect(validateCoupon(base)).toEqual({}));
  it("explains each problem plainly", () => {
    expect(validateCoupon({ ...base, code: "" }).code).toMatch(/Type a code/);
    expect(validateCoupon({ ...base, code: "a b" }).code).toMatch(/3 to 20/);
    expect(validateCoupon({ ...base, value: "150" }).value).toMatch(/between 1 and 100/);
    expect(validateCoupon({ ...base, kind: "fixed", value: "abc" }).value).toMatch(/N\$/);
    expect(validateCoupon({ ...base, startsAt: "2026-05-02", endsAt: "2026-05-01" }).dates).toMatch(/before/);
  });
  it("notes a duplicate code without blocking it", () => {
    const e = validateCoupon(base, [{ code: "SPRING10", kind: "percent", value: 5, active: true }]);
    expect(e.code).toMatch(/replaces/);
    expect(blockingErrors(e)).toEqual([]);
    expect(blockingErrors(validateCoupon({ ...base, code: "" }))).toHaveLength(1);
  });
});
describe("relativeDay", () => {
  const now = new Date("2026-05-10T12:00:00");
  it("phrases dates", () => {
    expect(relativeDay("2026-05-10", now)).toBe("today");
    expect(relativeDay("2026-05-11", now)).toBe("tomorrow");
    expect(relativeDay("2026-05-13", now)).toBe("in 3 days");
    expect(relativeDay("2026-05-08", now)).toBe("2 days ago");
  });
});
