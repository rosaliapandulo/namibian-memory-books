import { describe, expect, it } from "vitest";
import { finishingQuoteLinks } from "./finishing-quote";

const contact = { configured: true, email: "shop@example.test", phone: "+264 81 000 0000", whatsapp: "+264 81 000 0000" };

describe("finishing quote request", () => {
  it("opens WhatsApp and email with the request already written", () => {
    const l = finishingQuoteLinks(contact, "Etosha 2026");
    expect(l.whatsapp).toBe(`https://wa.me/264810000000?text=${encodeURIComponent('Hello, I would like a quote for the finishing service for my book "Etosha 2026".')}`);
    expect(l.email).toContain("mailto:shop@example.test?subject=");
    expect(decodeURIComponent(l.email!)).toContain('quote for the finishing service for my book "Etosha 2026"');
  });
  it("copes with an untitled book", () => {
    expect(decodeURIComponent(finishingQuoteLinks(contact, "  ").email!)).toContain("for my book.");
  });
  it("gives no link for a contact the business has not set", () => {
    expect(finishingQuoteLinks({ ...contact, whatsapp: "", email: "" }, "x")).toEqual({});
    expect(finishingQuoteLinks({ ...contact, configured: false }, "x")).toEqual({});
  });
});
