import { existsSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NamibiaClipart } from "./NamibiaClipart";
import { artClipart } from "./ArtClipart";
import { stickerArt } from "./WildlifeStickers";
import { ART_CLIPART, CLIPART_CATEGORIES, CLIPART_LIBRARY, NAMIBIA_CLIPART } from "@/lib/book/studio";
import { DESIGN_TEMPLATES } from "@/lib/book/design-templates";

describe("watercolour, line art and sticker clip art", () => {
  it("has a drawing for every registered piece, and no extras", () => {
    expect(Object.keys(artClipart).sort()).toEqual(ART_CLIPART.map((c) => c.id).sort());
  });

  it("gives every piece a known category, a name and search words, with unique ids library-wide", () => {
    const known = new Set<string>(CLIPART_CATEGORIES.map((c) => c.id));
    for (const c of ART_CLIPART) {
      expect(known.has(c.category), `${c.id} category`).toBe(true);
      expect(c.name.length, c.id).toBeGreaterThan(2);
      expect(c.tags.split(" ").length, `${c.id} tags`).toBeGreaterThanOrEqual(3);
    }
    const ids = CLIPART_LIBRARY.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("draws every drawn piece as an svg with several shapes", () => {
    for (const c of ART_CLIPART.filter((p) => !p.id.startsWith("open-"))) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      const svg = container.querySelector("svg");
      expect(svg, c.id).not.toBeNull();
      expect(svg!.querySelectorAll("path, circle, ellipse, rect, polygon, line").length, c.id).toBeGreaterThan(1);
      unmount();
    }
  });

  it("shows each imported open-licence piece as one image whose file exists", () => {
    const imported = ART_CLIPART.filter((p) => p.id.startsWith("open-"));
    expect(imported.length).toBeGreaterThan(0);
    for (const c of imported) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      const images = container.querySelectorAll("svg image");
      expect(images.length, c.id).toBe(1);
      const href = images[0]!.getAttribute("href") ?? "";
      expect(existsSync(join(process.cwd(), "public", href)), `${c.id} file ${href}`).toBe(true);
      unmount();
    }
  });

  it("includes the shared watercolour filter only for watercolour pieces", () => {
    for (const c of ART_CLIPART) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      const hasFilter = container.querySelector("#nmb-wc") !== null;
      expect(hasFilter, c.id).toBe(c.id.startsWith("wc-"));
      unmount();
    }
  });

  it("keeps line art in the item colour so the colour control still works", () => {
    for (const c of ART_CLIPART.filter((p) => p.id.startsWith("line-"))) {
      const { container, unmount } = render(<NamibiaClipart id={c.id} />);
      const colours = [...container.querySelectorAll("[fill],[stroke]")].flatMap((e) => [e.getAttribute("fill"), e.getAttribute("stroke")]).filter((v): v is string => !!v && v !== "none");
      for (const v of colours) expect(["currentColor", "var(--clip-accent, currentColor)", "var(--studio-paper)"], `${c.id}: ${v}`).toContain(v);
      unmount();
    }
  });

  it("only replaces animals that exist as one-colour pieces with colour stickers", () => {
    const base = new Set<string>(NAMIBIA_CLIPART.map((c) => c.id));
    for (const id of Object.keys(stickerArt)) expect(base.has(id), id).toBe(true);
    for (const id of Object.keys(stickerArt)) {
      const { container, unmount } = render(<NamibiaClipart id={id as (typeof NAMIBIA_CLIPART)[number]["id"]} />);
      expect(container.querySelectorAll("path").length, id).toBeGreaterThan(2);
      unmount();
    }
  });

  it("uses a drawn piece on every Namibian destination cover", () => {
    const ids = new Set<string>(CLIPART_LIBRARY.map((c) => c.id));
    const dest = DESIGN_TEMPLATES.filter((t) => t.id.startsWith("cover-"));
    expect(dest.length).toBeGreaterThanOrEqual(10);
    for (const t of dest) {
      const art = t.cover.items?.find((i) => i.kind === "decoration" && i.id.endsWith("-art"));
      expect(art, t.id).toBeDefined();
      expect(ids.has(String((art as { decoration: string }).decoration)), t.id).toBe(true);
    }
  });
});
