export const ORDER_STATUSES = [
  "awaiting_payment",
  "payment_submitted",
  "paid",
  "in_production",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  awaiting_payment: "Awaiting payment",
  payment_submitted: "Proof of payment received",
  paid: "Paid",
  in_production: "Printing",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export type Tone = "neutral" | "warning" | "success" | "primary" | "danger";

export const ORDER_STATUS_TONE: Record<OrderStatus, Tone> = {
  awaiting_payment: "warning",
  payment_submitted: "primary",
  paid: "success",
  in_production: "primary",
  shipped: "primary",
  delivered: "success",
  cancelled: "danger",
};

export const PAYMENT_STATUS_LABEL: Record<string, string> = {
  pending: "Not yet paid",
  submitted: "Proof submitted — awaiting verification",
  verified: "Payment verified",
  rejected: "Payment not found",
};

export function statusLabel(s: string): string {
  return ORDER_STATUS_LABEL[s as OrderStatus] ?? s;
}
export function statusTone(s: string): Tone {
  return ORDER_STATUS_TONE[s as OrderStatus] ?? "neutral";
}
