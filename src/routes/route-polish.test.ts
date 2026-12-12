import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Source-level guard for the Dune Paper pass on the public content routes: plain copy (no em dashes), a 12px label
 * floor, 4px corners, no gradients, and one shared rhythm. These files are checked as text because the rules are about
 * class names and copy that every render of every route shares.
 */
const FILES = [
  "routes/books.tsx", "routes/themes.tsx", "routes/print.tsx", "routes/phone-upload.tsx", "routes/pricing.tsx",
  "routes/how-it-works.tsx", "routes/faq.tsx", "routes/contact.tsx", "routes/delivery.tsx", "routes/terms.tsx",
  "routes/privacy.tsx", "routes/returns.tsx", "routes/orders.tsx", "routes/shop.tsx", "routes/occasions.index.tsx",
  "routes/occasions.$slug.tsx", "routes/product.$slug.tsx", "components/site/LegalPage.tsx",
  "components/site/BooksList.tsx", "components/site/NotFound.tsx", "components/site/AccountGate.tsx",
];

const code = (file: string) =>
  readFileSync(resolve(__dirname, "..", file), "utf8")
    .split(/\r?\n/)
    .filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line))
    .join("\n");

const theme = code("styles.css");

describe.each(FILES)("%s", (file) => {
  const text = code(file);
  it("has no em dash in copy or titles", () => expect(text).not.toContain("—"));
  it("has no text under 12px", () => expect(text).not.toMatch(/text-\[(?:[0-9]|10|11)(?:\.\d+)?px\]/));
  it("has no gradient fills", () => expect(text).not.toMatch(/bg-gradient|bg-dune|bg-ink-grad|bg-paper-grad/));
  it("keeps large named corner utilities at the site's 4px radius", () => {
    expect(theme).toMatch(/:root\s*\{[^}]*--radius:\s*0\.25rem;/);
    for (const [, size] of text.matchAll(/\brounded-(lg|xl|[2-4]xl)\b/g)) {
      expect(theme).toContain(`--radius-${size}: var(--radius);`);
    }
    expect(text).not.toMatch(/\brounded-\[(?:8|12)px\]/);
  });
});
