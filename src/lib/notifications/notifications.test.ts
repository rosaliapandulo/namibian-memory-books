import { afterEach, describe, expect, it, vi } from "vitest";
import { escapeHtml, renderOrderEmail, STATUS_EMAIL, type OrderEmailData, type OrderEmailKind } from "./templates";
import { emailConfigured, sendEmail } from "./mailer.server";
import { ORDER_STATUSES } from "@/lib/order-status";

const data: OrderEmailData = {
  orderNumber: "NMB-1042",
  recipientName: "<script>alert(1)</script> Shikongo",
  totalCents: 63000,
  deliveryMethod: "courier",
  items: [{ title: "Etosha \"2026\" & friends", size: "square-20", cover: "hardcover", pages: 20, quantity: 2 }],
};
const KINDS: OrderEmailKind[] = ["order_placed", "payment_proof_received", "paid", "in_production", "shipped", "delivered", "cancelled"];

describe("order emails", () => {
  it("writes a subject, text and html for every kind, always naming the order", () => {
    for (const kind of KINDS) {
      const e = renderOrderEmail(kind, data);
      expect(e.subject, kind).toContain("NMB-1042");
      expect(e.text, kind).toContain("NMB-1042");
      expect(e.html, kind).toContain("NMB-1042");
      expect(e.text.endsWith("Namibian Memory Books"), kind).toBe(true);
    }
  });

  it("escapes anything a customer typed before putting it in the html", () => {
    const e = renderOrderEmail("order_placed", data);
    expect(e.html).not.toContain("<script>");
    expect(e.html).toContain("Hello &lt;script&gt;alert(1)&lt;/script&gt;,");
    expect(e.html).toContain("Etosha &quot;2026&quot; &amp; friends");
    expect(escapeHtml("<a href='x'>&</a>")).toBe("&lt;a href=&#39;x&#39;&gt;&amp;&lt;/a&gt;");
  });

  it("lists the books and the total on the confirmation only", () => {
    const placed = renderOrderEmail("order_placed", data);
    expect(placed.text).toContain("2 × Etosha");
    expect(placed.text).toContain("Classic Square");
    expect(placed.text).toMatch(/Total: /);
    expect(renderOrderEmail("shipped", data).text).not.toContain("Total:");
  });

  it("does not invent bank details: until they are set it says they will be sent", () => {
    const placed = renderOrderEmail("order_placed", data);
    expect(placed.text).toMatch(/bank details separately/i);
    expect(placed.text).not.toMatch(/account number/i);
  });

  it("uses the first name and falls back politely", () => {
    expect(renderOrderEmail("paid", { ...data, recipientName: "Maria Shikongo" }).text.startsWith("Hello Maria,")).toBe(true);
    expect(renderOrderEmail("paid", { ...data, recipientName: "  " }).text.startsWith("Hello there,")).toBe(true);
  });

  it("explains collection for collect orders and delivery otherwise", () => {
    expect(renderOrderEmail("shipped", { ...data, deliveryMethod: "collect" }).text).toMatch(/collect it in Windhoek/);
    expect(renderOrderEmail("shipped", data).text).toMatch(/deliver it to the address/);
  });

  it("adds the orders link and contact line only when given", () => {
    expect(renderOrderEmail("paid", data).text).not.toContain("See your order");
    const e = renderOrderEmail("paid", { ...data, ordersUrl: "https://example.test/orders", contactLine: "Contact us: shop@example.test" });
    expect(e.text).toContain("See your order: https://example.test/orders");
    expect(e.html).toContain('href="https://example.test/orders"');
    expect(e.text).toContain("Contact us: shop@example.test");
  });

  it("does not point customers to a proof upload screen that does not exist", () => {
    const e = renderOrderEmail("order_placed", data);
    expect(e.text).not.toMatch(/upload/i);
    expect(e.text).not.toMatch(/from My orders/i);
    expect(e.text).toMatch(/reply to this email/i);
  });

  it("carries the tracking link in the order email and keeps a reply line", () => {
    const link = "https://example.test/track?order=NMB-1042&t=ABCDEFGH2345";
    const e = renderOrderEmail("order_placed", { ...data, trackingUrl: link });
    expect(e.text).toContain(link);
    expect(e.text).toMatch(/proof of payment here/i);
    expect(e.text).toMatch(/reply to this email/i);
    expect(e.html).toContain("t=ABCDEFGH2345");
    expect(renderOrderEmail("paid", { ...data, trackingUrl: link }).text).not.toContain(link);
  });

  it("leaves the total out when there is no real total to show", () => {
    const e = renderOrderEmail("order_placed", { ...data, totalCents: null });
    expect(e.text).not.toContain("Total:");
    expect(e.html).not.toContain("Total:");
    expect(e.text).toContain("2 × Etosha");
  });

  it("only maps real order statuses, and never emails for 'awaiting payment'", () => {
    for (const k of Object.keys(STATUS_EMAIL)) expect(ORDER_STATUSES as readonly string[], k).toContain(k);
    expect(STATUS_EMAIL["awaiting_payment"]).toBeUndefined();
    expect(STATUS_EMAIL["shipped"]).toBe("shipped");
  });
});

describe("sending email", () => {
  const email = renderOrderEmail("paid", data);
  const env = { EMAIL_PROVIDER: "resend", RESEND_API_KEY: "key_test", EMAIL_FROM: "Shop <orders@example.test>" };
  afterEach(() => vi.unstubAllGlobals());

  it("does nothing, without error, until email is set up", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(emailConfigured({})).toBe(false);
    expect(await sendEmail("a@b.co", email, {})).toEqual({ sent: false, reason: "Email is not set up yet." });
    expect(await sendEmail("a@b.co", email, { EMAIL_PROVIDER: "resend", RESEND_API_KEY: "k" })).toMatchObject({ sent: false });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("refuses an address that is not an email", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(await sendEmail("not an email", email, env)).toMatchObject({ sent: false });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("posts the message to the provider with the key kept in the header only", async () => {
    const fetchSpy = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchSpy);
    expect(await sendEmail("maria@example.test", email, { ...env, EMAIL_REPLY_TO: "help@example.test" })).toEqual({ sent: true });
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer key_test");
    const sent = JSON.parse(init.body);
    expect(sent).toMatchObject({ from: "Shop <orders@example.test>", to: ["maria@example.test"], subject: email.subject, reply_to: "help@example.test" });
    expect(init.body).not.toContain("key_test");
  });

  it("reports a refusal or an unreachable service instead of throwing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    expect(await sendEmail("a@b.co", email, env)).toEqual({ sent: false, reason: "The email service answered 403." });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await sendEmail("a@b.co", email, env)).toMatchObject({ sent: false, reason: "The email service could not be reached." });
  });
});

describe("email failures are visible and bounded", () => {
  const email = renderOrderEmail("paid", data);
  const env = { EMAIL_PROVIDER: "resend", RESEND_API_KEY: "key_test", EMAIL_FROM: "Shop <orders@example.test>" };
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("logs a clear server-side message when the email secrets are missing", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendEmail("a@b.co", email, {}, { context: "order NMB-1042" })).toMatchObject({ sent: false });
    const logged = spy.mock.calls.map((c) => String(c[0])).join("\n");
    expect(logged).toContain("NMB-1042");
    expect(logged).toMatch(/EMAIL_PROVIDER/);
    expect(logged).not.toContain("key_test");
  });

  it("logs a provider refusal without the key", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    await sendEmail("a@b.co", email, env, { context: "order NMB-1" });
    const logged = spy.mock.calls.map((c) => String(c[0])).join("\n");
    expect(logged).toContain("403");
    expect(logged).not.toContain("key_test");
  });

  it("gives up on a provider that never answers", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn((_u: string, init: { signal: AbortSignal }) => new Promise((_res, rej) => {
      init.signal.addEventListener("abort", () => rej(new Error("aborted")));
    })));
    const r = await sendEmail("a@b.co", email, env, { timeoutMs: 20 });
    expect(r).toMatchObject({ sent: false });
  });
});

describe("order email discounts", () => {
  const discounts = [{ label: "Coupon SPRING", cents: 1000 }, { label: "Gift card NMB-AAAA-BBBB-CCCC", cents: 2000 }];

  it("lists the discounts the shop stored, above the total", () => {
    const e = renderOrderEmail("order_placed", { ...data, discounts });
    expect(e.text).toContain("Coupon SPRING: - ");
    expect(e.html).toContain("Gift card NMB-AAAA-BBBB-CCCC: - ");
    expect(e.text.indexOf("Coupon SPRING")).toBeLessThan(e.text.indexOf("Total:"));
  });

  it("shows no discounts when none were stored, or when no total is shown", () => {
    expect(renderOrderEmail("order_placed", data).text).not.toContain("Coupon");
    expect(renderOrderEmail("order_placed", { ...data, discounts: [] }).text).not.toContain(" - ");
    expect(renderOrderEmail("order_placed", { ...data, totalCents: null, discounts }).text).not.toContain("Coupon SPRING");
    expect(renderOrderEmail("paid", { ...data, discounts }).text).not.toContain("Coupon SPRING");
  });
});

describe("finishing service in the order email", () => {
  it("lists the fee and says we will be in touch, on the confirmation only", () => {
    const e = renderOrderEmail("order_placed", { ...data, totalCents: 160000, finishing: { books: 1, cents: 25000 } });
    expect(e.text).toContain("Finishing service: N$ 250");
    expect(e.text).toMatch(/contact you to confirm/i);
    expect(e.html).toContain("Finishing service");
    expect(renderOrderEmail("paid", { ...data, finishing: { books: 1, cents: 25000 } }).text).not.toContain("Finishing service");
  });
  it("shows a request without an amount while the shop has no price", () => {
    const e = renderOrderEmail("order_placed", { ...data, finishing: { books: null, cents: null } });
    expect(e.text).toContain("Finishing service: requested, we will send you a quote");
  });
  it("says nothing when the customer did not ask", () => {
    expect(renderOrderEmail("order_placed", data).text).not.toContain("Finishing");
  });
});
