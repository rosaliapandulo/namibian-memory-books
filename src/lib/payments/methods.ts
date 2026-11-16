// Payment method registry. Orders store `payment_method` as one of these ids.
//
// Adding a Namibian gateway later (e.g. a card / instant-EFT provider):
//   1. add an entry here with available: true
//   2. implement the PaymentGateway interface below in a *.server.ts file
//   3. call createCheckout() from placeOrder when that method is chosen and
//      redirect the customer; confirm payment from a webhook server route
//      under src/routes/api/public/ that verifies the provider signature and
//      then sets payment_status = 'verified' and status = 'paid'.

export type PaymentMethodId = "eft" | "online";

export interface PaymentMethod {
  id: PaymentMethodId;
  name: string;
  description: string;
  available: boolean;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "eft",
    name: "EFT / bank transfer",
    description:
      "Place your order and we will send you our bank details to pay by transfer. Your book goes to print once your payment is confirmed.",
    available: true,
  },
  {
    id: "online",
    name: "Card & instant payment",
    description: "Online card payments are coming soon.",
    available: false,
  },
];

export function isAvailablePaymentMethod(id: string): id is PaymentMethodId {
  return PAYMENT_METHODS.some((m) => m.id === id && m.available);
}

export interface PaymentGateway {
  id: PaymentMethodId;
  createCheckout(order: {
    id: string;
    orderNumber: string;
    totalCents: number;
    currency: "NAD";
    email: string;
    returnUrl: string;
  }): Promise<{ redirectUrl: string; providerReference: string }>;
}

// Bank details are intentionally empty until the business supplies its real account.
// EFT orders are accepted as "awaiting payment" and the business sends the bank details itself;
// never display account details while configured is false, and never invent any.
export const EFT_DETAILS = {
  configured: false,
  accountName: "",
  bank: "",
  accountNumber: "",
  branchCode: "",
  accountType: "",
  swift: "",
};
