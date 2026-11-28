// Customer-service details shown on Contact, FAQ and Delivery pages.
// Left empty until the business supplies real details; pages must show a
// "coming soon" state rather than invent a phone number, email or deadline.
export const CONTACT = {
  configured: true,
  email: "rosaliapandulo@gmail.com",
  phone: "+264 81 834 8371",
  whatsapp: "+264 81 834 8371",
  hours: "",
};

/** Seasonal last order dates (e.g. December holidays). orderBy is an ISO date. */
export const ORDER_DEADLINES: { label: string; service: string; orderBy: string }[] = [];

/**
 * The Terms, Privacy and Returns pages are drafts written from how the shop works. Until the business has
 * read them (and a lawyer, if wanted) and sets this to true, each page shows a notice saying so.
 */
export const LEGAL_REVIEWED = false;
