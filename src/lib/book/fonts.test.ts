import { existsSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FONT_LIBRARY, FONT_KINDS, PUBLICATION_KINDS, fontById, fontStack, fontsForPublication } from "./fonts";

const PUBLIC = join(process.cwd(), "public");
const css = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
const root = readFileSync(join(process.cwd(), "src/routes/__root.tsx"), "utf8");
const readme = readFileSync(join(PUBLIC, "fonts/README.md"), "utf8");

describe("font library registry", () => {
  it("holds 12 to 16 families with unique ids and css names", () => {
    expect(FONT_LIBRARY.length).toBeGreaterThanOrEqual(12);
    expect(FONT_LIBRARY.length).toBeLessThanOrEqual(16);
    expect(new Set(FONT_LIBRARY.map((f) => f.id)).size).toBe(FONT_LIBRARY.length);
    expect(new Set(FONT_LIBRARY.map((f) => f.family)).size).toBe(FONT_LIBRARY.length);
  });

  it("keeps the four original families", () => {
    for (const id of ["cormorant-garamond", "jost", "dancing-script", "caveat"]) expect(fontById(id), id).toBeDefined();
  });

  it("uses only known kinds and publication kinds", () => {
    for (const f of FONT_LIBRARY) {
      expect(FONT_KINDS, f.id).toContain(f.kind);
      expect(f.bestFor.length, f.id).toBeGreaterThan(0);
      for (const b of f.bestFor) expect(PUBLICATION_KINDS, f.id).toContain(b);
    }
  });

  it("has every registered file on disk, as a real woff2", () => {
    for (const f of FONT_LIBRARY) {
      expect(f.files.length, f.id).toBeGreaterThan(0);
      for (const file of f.files) {
        const p = join(PUBLIC, "fonts", f.id, file);
        expect(existsSync(p), p).toBe(true);
        expect(readFileSync(p).subarray(0, 4).toString("latin1"), file).toBe("wOF2");
      }
    }
  });

  it("has a licence file per family that holds the OFL text", () => {
    for (const f of FONT_LIBRARY) {
      const p = join(PUBLIC, "fonts", f.id, "LICENSE.txt");
      expect(existsSync(p), p).toBe(true);
      expect(readFileSync(p, "utf8")).toContain("SIL OPEN FONT LICENSE");
      expect(f.license).toMatch(/OFL/);
    }
  });

  it("reports sizes close to the files on disk", () => {
    for (const f of FONT_LIBRARY) {
      const real = f.files.reduce((n, file) => n + statSync(join(PUBLIC, "fonts", f.id, file)).size, 0) / 1024;
      expect(Math.abs(real - f.approxKb), f.id).toBeLessThan(2);
    }
  });

  it("lists every file with its sha256 in the README", () => {
    for (const f of FONT_LIBRARY)
      for (const file of f.files) {
        const sha = createHash("sha256").update(readFileSync(join(PUBLIC, "fonts", f.id, file))).digest("hex");
        expect(readme, file).toContain(sha);
      }
  });

  it("covers Afrikaans and German letters in every family and records latin-ext notes", () => {
    for (const f of FONT_LIBRARY) {
      expect(f.afrikaansGerman, f.id).toBe(true);
      expect(f.files.some((x) => x.includes("-latin-ext-")), f.id).toBe(true);
      expect(f.latinExtNote.length, f.id).toBeGreaterThan(5);
    }
  });

  it("has a font-face rule in styles.css for every file, with swap", () => {
    for (const f of FONT_LIBRARY) {
      for (const file of f.files) expect(css, file).toContain(`/fonts/${f.id}/${file}`);
      expect(css, f.id).toContain(`font-family: "${f.family}"`);
    }
    const faces = css.match(/@font-face\s*{[^}]*}/g) ?? [];
    expect(faces.length).toBe(FONT_LIBRARY.reduce((n, f) => n + f.files.length, 0));
    for (const face of faces) expect(face).toContain("font-display: swap");
  });

  it("preloads only the eager files and has no Google font links", () => {
    expect(root).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
    const eager = FONT_LIBRARY.filter((f) => f.eager).map((f) => f.id);
    expect(eager.sort()).toEqual(["cormorant-garamond", "jost"]);
    expect(root).toContain("/fonts/cormorant-garamond/cormorant-garamond-latin-wght-normal.woff2");
  });

  it("builds css stacks with a generic fallback", () => {
    expect(fontStack("lora")).toMatch(/^"Lora", .*serif$/);
    expect(fontStack("nope")).toBe(fontStack("cormorant-garamond"));
  });
});

describe("fontsForPublication", () => {
  it("returns registered ids for every publication kind", () => {
    for (const kind of PUBLICATION_KINDS) {
      const set = fontsForPublication(kind);
      for (const id of Object.values(set)) expect(fontById(id), `${kind} ${id}`).toBeDefined();
    }
  });

  it("picks a rounded readable body font for children and a condensed headline for magazines", () => {
    expect(fontById(fontsForPublication("children").body)?.bestFor).toContain("children");
    expect(fontById(fontsForPublication("magazine").headline)?.kind).toMatch(/condensed|display/);
    expect(fontById(fontsForPublication("book").body)?.kind).toBe("text");
  });

  it("falls back to the book set for an unknown kind", () => {
    expect(fontsForPublication("poster" as never)).toEqual(fontsForPublication("book"));
  });
});
