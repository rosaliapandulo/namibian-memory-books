import { getCover, getSize, priceLabel } from "@/lib/catalog";
import { EFT_DETAILS } from "@/lib/payments/methods";

// Order emails, written as plain functions so they can be tested and reused by any sender.
// Nothing here invents business details: bank details appear only when they have been configured.

export type OrderEmailKind =
  | "order_placed"
  | "payment_proof_received"
  | "paid"
  | "in_production"
  | "shipped"
  | "delivered"
  | "cancelled";

export type OrderEmailData = {
  orderNumber: string;
  recipientName: string;
  /** The real total, or null/omitted when prices are not confirmed: the email then shows no total. */
  totalCents?: number | null | undefined;
  deliveryMethod: string;
  items: { title: string; size: string; cover: string; pages: number; quantity: number }[];
  /** Shown in the footer when the business has set its contact details. */
  contactLine?: string | undefined;
  /** Discounts the shop stored with the order (positive cents). Shown only when there are some. */
  discounts?: { label: string; cents: number }[] | undefined;
  /** The finishing service request stored with the order, or null/omitted when the customer did not ask. Shown on the confirmation only. */
  finishing?: { books: number | null; cents: number | null } | null | undefined;
  /** Absolute link to the customer's orders page, when known. */
  ordersUrl?: string | undefined;
  /** Absolute link to the public tracking page for this order (order number and secret token). */
  trackingUrl?: string | undefined;
};

export type RenderedEmail = { subject: string; text: string; html: string };

/** Order statuses that send the customer an email, mapped to the email that goes out. */
export const STATUS_EMAIL: Record<string, OrderEmailKind | undefined> = {
  payment_submitted: "payment_proof_received",
  paid: "paid",
  in_production: "in_production",
  shipped: "shipped",
  delivered: "delivered",
  cancelled: "cancelled",
};

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const firstName = (name: string) => name.trim().split(/\s+/)[0] || "there";

function itemLines(data: OrderEmailData): string[] {
  return data.items.map((i) => `${i.quantity} × ${i.title} (${getSize(i.size)?.name ?? i.size}, ${getCover(i.cover)?.name ?? i.cover}, ${i.pages} pages)`);
}

function bankLines(): string[] {
  if (!EFT_DETAILS.configured) return ["We will email you our bank details separately. Please wait for them before you pay."];
  return [
    "Pay by bank transfer (EFT) to:",
    `Account name: ${EFT_DETAILS.accountName}`,
    `Bank: ${EFT_DETAILS.bank}`,
    `Account number: ${EFT_DETAILS.accountNumber}`,
    ...(EFT_DETAILS.branchCode ? [`Branch code: ${EFT_DETAILS.branchCode}`] : []),
    `Use your order number ${"{ORDER}"} as the payment reference.`,
  ];
}

type Body = { subject: string; lead: string; extra?: string[] };

function body(kind: OrderEmailKind, data: OrderEmailData): Body {
  const n = data.orderNumber;
  const delivery = data.deliveryMethod === "collect" ? "You can collect it in Windhoek; we will message you when it is ready." : "We will deliver it to the address you gave us.";
  switch (kind) {
    case "order_placed":
      return {
        subject: `We have your order ${n}`,
        lead: `Thank you, ${firstName(data.recipientName)}. We have received your order ${n}.`,
        extra: [...bankLines().map((l) => l.replace("{ORDER}", n)), "Your book goes to print once your payment is confirmed.", ...(data.trackingUrl ? [`After you pay, send us your proof of payment here: ${data.trackingUrl}`, "You can also reply to this email with your proof."] : ["After you pay, please reply to this email to tell us, and we will check it."])],
      };
    case "payment_proof_received":
      return { subject: `Proof of payment received for ${n}`, lead: `Thank you. We have received your proof of payment for order ${n}.`, extra: ["We will check it and email you as soon as your payment is confirmed."] };
    case "paid":
      return { subject: `Payment confirmed for ${n}`, lead: `Your payment for order ${n} is confirmed.`, extra: ["Your book is next in line for printing. We will email you when it goes to print and when it is on its way."] };
    case "in_production":
      return { subject: `Your book ${n} is being printed`, lead: `Your book for order ${n} is now being printed.`, extra: ["We will email you when it is on its way."] };
    case "shipped":
      return { subject: `Your book ${n} is on its way`, lead: `Your order ${n} is on its way.`, extra: [delivery] };
    case "delivered":
      return { subject: `Your book ${n} has been delivered`, lead: `Your order ${n} is marked as delivered. We hope you like your book.`, extra: ["If anything is not right, please contact us as soon as you can."] };
    case "cancelled":
      return { subject: `Your order ${n} was cancelled`, lead: `Your order ${n} has been cancelled.`, extra: ["If you have already paid, we will contact you about your refund. If you think this is a mistake, please contact us."] };
  }
}

export function renderOrderEmail(kind: OrderEmailKind, data: OrderEmailData): RenderedEmail {
  const b = body(kind, data);
  const items = itemLines(data);
  const discountText = typeof data.totalCents === "number" ? (data.discounts ?? []).map((d) => `${d.label}: - ${priceLabel(d.cents)}`) : [];
  const finishingText = data.finishing
    ? typeof data.finishing.cents === "number" && typeof data.totalCents === "number"
      ? `Finishing service: ${priceLabel(data.finishing.cents)}`
      : "Finishing service: requested, we will send you a quote"
    : null;
  const total = typeof data.totalCents === "number" ? `Total: ${priceLabel(data.totalCents)}` : null;
  const includeSummary = kind === "order_placed";
  const footer = data.contactLine ?? "";
  const textParts = [
    `Hello ${firstName(data.recipientName)},`,
    "",
    b.lead,
    ...(b.extra ? ["", ...b.extra] : []),
    ...(includeSummary ? ["", "Your order:", ...items.map((i) => `  ${i}`), ...(finishingText ? [`  ${finishingText}`] : []), ...discountText.map((d) => `  ${d}`), ...(total ? [`  ${total}`] : [])] : []),
    ...(data.ordersUrl ? ["", `See your order: ${data.ordersUrl}`] : []),
    ...(footer ? ["", footer] : []),
    "",
    "Namibian Memory Books",
  ];
  const p = (s: string) => `<p style="margin:0 0 12px">${escapeHtml(s)}</p>`;
  const htmlParts = [
    p(`Hello ${firstName(data.recipientName)},`),
    p(b.lead),
    ...(b.extra ?? []).map(p),
    ...(kind === "order_placed" && data.finishing ? [p("You asked us to finish your book for you. We will contact you to confirm what we will do before we start.")] : []),
    ...(includeSummary ? [`<p style="margin:16px 0 6px"><strong>Your order</strong></p><ul style="margin:0 0 12px;padding-left:20px">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`, ...(finishingText ? [p(finishingText)] : []), ...discountText.map(p), ...(total ? [p(total)] : [])] : []),
    ...(data.ordersUrl ? [`<p style="margin:0 0 12px"><a href="${escapeHtml(data.ordersUrl)}">See your order</a></p>`] : []),
    ...(footer ? [`<p style="margin:16px 0 0;color:#666;font-size:13px">${escapeHtml(footer)}</p>`] : []),
    `<p style="margin:16px 0 0;color:#666;font-size:13px">Namibian Memory Books</p>`,
  ];
  return {
    subject: b.subject,
    text: textParts.join("\n"),
    html: `<div style="font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.5;color:#2b2420;max-width:560px">${htmlParts.join("")}</div>`,
  };
}
