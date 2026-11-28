import { describe, expect, it } from "vitest";
import { browserFamily, cleanText, countSimilar, createWindowLimiter, normaliseText, similarOf, validateSuggestion } from "./suggest-model";

const ok = { kind: "clipart", text: "A springbok please" };

describe("cleanText", () => {
  it("strips control characters, turns line breaks into spaces and trims", () => {
    expect(cleanText("  a\u0000b\r\nc\td ​e  ")).toBe("ab c d e");
  });
  it("returns an empty string for anything that is not text", () => {
    expect(cleanText(42)).toBe("");
    expect(cleanText(null)).toBe("");
  });
});

describe("validateSuggestion", () => {
  it("accepts a plain suggestion and defaults the kind", () => {
    const r = validateSuggestion({ text: "  A springbok please " });
    expect(r).toMatchObject({ ok: true, value: { kind: "other", text: "A springbok please", email: "" } });
  });
  it("needs 3 to 500 characters", () => {
    expect(validateSuggestion({ ...ok, text: "ab" })).toMatchObject({ ok: false, field: "text" });
    expect(validateSuggestion({ ...ok, text: "x".repeat(501) })).toMatchObject({ ok: false, field: "text" });
    expect(validateSuggestion({ ...ok, text: "x".repeat(500) }).ok).toBe(true);
  });
  it("rejects an unknown kind and a bad email, accepts an empty email", () => {
    expect(validateSuggestion({ ...ok, kind: "virus" })).toMatchObject({ ok: false, field: "kind" });
    expect(validateSuggestion({ ...ok, email: "not an email" })).toMatchObject({ ok: false, field: "email" });
    expect(validateSuggestion({ ...ok, email: "a@b.com?bcc=x@y.com" })).toMatchObject({ ok: false, field: "email" });
    expect(validateSuggestion({ ...ok, email: "" }).ok).toBe(true);
    expect(validateSuggestion({ ...ok, email: "ann@example.com" })).toMatchObject({ ok: true, value: { email: "ann@example.com" } });
  });
  it("treats a filled honeypot as a bot", () => {
    expect(validateSuggestion({ ...ok, website: "http://spam" })).toEqual({ ok: false, honeypot: true });
    expect(validateSuggestion({ ...ok, website: "" }).ok).toBe(true);
  });
  it("never trusts the other fields: page must be a path, long values are cut, non-text is dropped", () => {
    const r = validateSuggestion({ ...ok, page: "javascript:alert(1)", query: "q".repeat(900), panel: { a: 1 }, template: 5 });
    expect(r).toMatchObject({ ok: true, value: { page: "", panel: "", template: "" } });
    if (r.ok) expect(r.value.query.length).toBe(200);
  });
  it("copes with a body that is not an object", () => {
    expect(validateSuggestion(null).ok).toBe(false);
    expect(validateSuggestion([1, 2]).ok).toBe(false);
  });
});

describe("browserFamily", () => {
  it("names the browser only", () => {
    expect(browserFamily("Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/120.0 Safari/537.36")).toBe("Chrome");
    expect(browserFamily("Mozilla/5.0 Chrome/120.0 Safari/537.36 Edg/120.0")).toBe("Edge");
    expect(browserFamily("Mozilla/5.0 (iPhone) AppleWebKit/605 Version/17 Safari/604")).toBe("Safari");
    expect(browserFamily("Mozilla/5.0 Gecko/20100101 Firefox/121.0")).toBe("Firefox");
    expect(browserFamily(null)).toBe("Other");
  });
});

describe("normaliseText and countSimilar", () => {
  it("lower-cases, trims punctuation and collapses spaces", () => {
    expect(normaliseText("  A   Springbok!! ")).toBe("a springbok");
    expect(normaliseText("...'Springbok'?")).toBe("springbok");
    expect(normaliseText("!!!")).toBe("");
  });
  it("counts identical normalised texts", () => {
    const items = [{ text: "A springbok" }, { text: "a  springbok." }, { text: "a lion" }, { text: "?" }, { text: "!" }];
    const c = countSimilar(items);
    expect(similarOf(c, "A springbok")).toBe(2);
    expect(similarOf(c, "A lion")).toBe(1);
    expect(similarOf(c, "never seen")).toBe(1);
    expect(c.has("")).toBe(false);
  });
});

describe("createWindowLimiter", () => {
  it("allows 5 an hour per caller", () => {
    let t = 0;
    const l = createWindowLimiter(undefined, () => t);
    for (let i = 0; i < 5; i++) expect(l.allow("a")).toBe(true);
    expect(l.allow("a")).toBe(false);
    expect(l.allow("b")).toBe(true);
    t += 3_600_001;
    expect(l.allow("a")).toBe(true);
  });
  it("stops at 20 a day even when each hour is quiet", () => {
    let t = 0;
    const l = createWindowLimiter(undefined, () => t);
    let allowed = 0;
    for (let i = 0; i < 40; i++) {
      t += 1_000_000;
      if (t > 80_000_000) break;
      if (l.allow("a")) allowed += 1;
    }
    expect(allowed).toBeLessThanOrEqual(20);
    expect(allowed).toBeGreaterThan(15);
  });
});
