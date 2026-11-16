import { CONTACT, LEGAL_REVIEWED, ORDER_DEADLINES } from "@/lib/business";
import { IS_TEST_PRICING, PRICES_CONFIRMED } from "@/lib/catalog";
import { AUTH_BYPASS } from "@/lib/dev-auth";
import { PRINT_SPEC_CONFIRMED } from "@/lib/book/print-spec";
import { EFT_DETAILS } from "@/lib/payments/methods";

export type LaunchItem = { id: string; label: string; done: boolean; where: string };

/**
 * What still has to be true before the shop takes real orders. Every item reads the same switch the shop
 * itself uses, so the list can never disagree with the site. Server-side settings (the email account and the
 * public site address) cannot be read from the browser and are listed in docs/environments-and-go-live.md.
 */
export function launchChecklist(): LaunchItem[] {
  return [
    { id: "signin", label: "Sign-in is on for visitors (preview mode off)", done: !AUTH_BYPASS, where: "Remove VITE_DISABLE_AUTH from the environment" },
    { id: "prices", label: "Real prices confirmed and the test label removed", done: PRICES_CONFIRMED && !IS_TEST_PRICING, where: "src/lib/catalog.ts" },
    { id: "bank", label: "Bank details for EFT entered", done: EFT_DETAILS.configured, where: "src/lib/payments/methods.ts" },
    { id: "contact", label: "Contact details entered", done: CONTACT.configured, where: "src/lib/business.ts" },
    { id: "deadlines", label: "Last-order dates set for busy seasons", done: ORDER_DEADLINES.length > 0, where: "src/lib/business.ts" },
    { id: "legal", label: "Terms, Privacy and Returns pages reviewed", done: LEGAL_REVIEWED, where: "src/lib/business.ts" },
    { id: "print", label: "Print partner's specification confirmed (sizes, bleed, spine)", done: PRINT_SPEC_CONFIRMED, where: "src/lib/book/print-spec.ts" },
  ];
}

export const launchRemaining = (items: LaunchItem[] = launchChecklist()) => items.filter((i) => !i.done).length;
