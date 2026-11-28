/** Links that send a quote request for the finishing service when the admin has not set a price. Pure, so it can be tested. */
interface ContactLike { configured: boolean; email: string; whatsapp: string }

export function finishingQuoteLinks(contact: ContactLike, bookTitle: string): { whatsapp?: string; email?: string } {
  if (!contact.configured) return {};
  const title = bookTitle.trim();
  const text = `Hello, I would like a quote for the finishing service for my book${title ? ` "${title}"` : ""}.`;
  const digits = contact.whatsapp.replace(/\D/g, "");
  return {
    ...(digits ? { whatsapp: `https://wa.me/${digits}?text=${encodeURIComponent(text)}` } : {}),
    ...(contact.email ? { email: `mailto:${contact.email}?subject=${encodeURIComponent("Finishing service quote")}&body=${encodeURIComponent(text)}` } : {}),
  };
}
