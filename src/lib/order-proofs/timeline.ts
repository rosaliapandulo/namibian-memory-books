/** The plain-words steps an order goes through, for the public tracking page. Built on src/lib/order-status.ts. */
import type { OrderStatus } from "@/lib/order-status";

export interface TimelineStep { status: OrderStatus; label: string }

export const TIMELINE: TimelineStep[] = [
  { status: "awaiting_payment", label: "Awaiting payment" },
  { status: "payment_submitted", label: "Proof received" },
  { status: "paid", label: "Paid" },
  { status: "in_production", label: "In print" },
  { status: "shipped", label: "On its way" },
  { status: "delivered", label: "Delivered" },
];

export type StepState = "done" | "current" | "todo";

/** Each step marked done, current or still to come. A cancelled order has no current step. */
export function timelineFor(status: string): { cancelled: boolean; steps: (TimelineStep & { state: StepState })[] } {
  const at = TIMELINE.findIndex((s) => s.status === status);
  const cancelled = status === "cancelled";
  return {
    cancelled,
    steps: TIMELINE.map((s, i) => ({ ...s, state: cancelled || at < 0 ? "todo" : i < at ? "done" : i === at ? "current" : "todo" })),
  };
}

/** One sentence on what happens next. */
export function nextStepLine(status: string, paymentDue: boolean): string {
  switch (status) {
    case "awaiting_payment": return paymentDue ? "Pay by bank transfer (EFT), then send us your proof of payment below." : "We will send you a quote. Nothing to pay yet.";
    case "payment_submitted": return "We have your proof of payment and will check it soon.";
    case "paid": return "Your payment is confirmed. Your book is next in line for printing.";
    case "in_production": return "Your book is being printed.";
    case "shipped": return "Your book is on its way.";
    case "delivered": return "Your book has been delivered.";
    case "cancelled": return "This order was cancelled. Please contact us if you have questions.";
    default: return "";
  }
}

/** The status in the same short words as the timeline. */
export function headline(status: string): string {
  if (status === "cancelled") return "Cancelled";
  return TIMELINE.find((s) => s.status === status)?.label ?? status;
}
