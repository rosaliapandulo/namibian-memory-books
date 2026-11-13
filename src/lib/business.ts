// Customer-service details shown on Contact, FAQ and Delivery pages.
// Left empty until the business supplies real details; pages must show a
// "coming soon" state rather than invent a phone number, email or deadline.
export const CONTACT = {
  configured: false,
  email: "",
  phone: "",
  whatsapp: "",
  hours: "",
};

/** Seasonal last order dates (e.g. December holidays). orderBy is an ISO date. */
export const ORDER_DEADLINES: { label: string; service: string; orderBy: string }[] = [];
