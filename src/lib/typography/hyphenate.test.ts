import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { hyphenate, loadHyphenator, resetHyphenators, SOFT_HYPHEN } from "./hyphenate";

const nodeLoader = async (file: string) => readFile(join(process.cwd(), "node_modules", "hyphenopoly", "patterns", file));
const shown = (s: string) => s.replace(new RegExp(SOFT_HYPHEN, "g"), "-");

describe("hyphenate", () => {
  beforeEach(() => resetHyphenators());

  it("returns the text unchanged until a language has loaded", () => {
    expect(hyphenate("photograph", "en")).toBe("photograph");
  });

  it("puts soft hyphens into English words", async () => {
    await loadHyphenator("en", nodeLoader);
    const out = hyphenate("photograph", "en");
    expect(out).toContain(SOFT_HYPHEN);
    expect(out.replace(new RegExp(SOFT_HYPHEN, "g"), "")).toBe("photograph");
    expect(shown(out)).toBe("pho-to-graph");
  });

  it("puts soft hyphens into German compound words", async () => {
    await loadHyphenator("de", nodeLoader);
    const out = hyphenate("Fotoalbum Erinnerungsbuch", "de");
    expect(shown(out)).toBe("Foto-al-bum Erin-ne-rungs-buch");
    expect(out.replace(new RegExp(SOFT_HYPHEN, "g"), "")).toBe("Fotoalbum Erinnerungsbuch");
  });

  it("puts soft hyphens into Afrikaans words", async () => {
    await loadHyphenator("af", nodeLoader);
    const out = hyphenate("herinneringsboek", "af");
    expect(out).toContain(SOFT_HYPHEN);
    expect(out.replace(new RegExp(SOFT_HYPHEN, "g"), "")).toBe("herinneringsboek");
    expect(shown(out)).toBe("her-in-ne-rings-boek");
  });

  it("leaves short words alone and does not double up soft hyphens", async () => {
    await loadHyphenator("en", nodeLoader);
    expect(hyphenate("the sun", "en")).toBe("the sun");
    const once = hyphenate("photograph", "en");
    expect(hyphenate(once, "en")).toBe(once);
  });

  it("falls back to no hyphenation when the pattern file cannot be loaded", async () => {
    const result = await loadHyphenator("en", async () => { throw new Error("offline"); });
    expect(result).toBeNull();
    expect(hyphenate("photograph", "en")).toBe("photograph");
  });
});
