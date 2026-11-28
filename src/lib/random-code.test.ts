import { describe, expect, it } from "vitest";
import { randomCode } from "./random-code";

describe("random code", () => {
  it("uses only unambiguous characters and the requested length", () => {
    for (let i = 0; i < 50; i++) expect(randomCode(12)).toMatch(/^[A-HJ-NP-Z2-9]{12}$/);
  });
  it("accepts a fixed random source for tests", () => {
    expect(randomCode(3, () => 0)).toBe("AAA");
  });
  it("does not repeat", () => {
    expect(randomCode(8)).not.toBe(randomCode(8));
  });
});
