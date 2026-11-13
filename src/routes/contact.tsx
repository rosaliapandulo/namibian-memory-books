import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { CONTACT } from "@/lib/business";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact us — Namibian Memory Books" },
      { name: "description", content: "Get help with your photo book or order." },
      { property: "og:title", content: "Contact us — Namibian Memory Books" },
      { property: "og:description", content: "Get help with your photo book or order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});

type Way = { icon: typeof Mail; label: string; value: string; href: string };

function ContactPage() {
  const ways: Way[] = [];
  if (CONTACT.email)
    ways.push({
      icon: Mail,
      label: "Email",
      value: CONTACT.email,
      href: `mailto:${CONTACT.email}`,
    });
  if (CONTACT.phone)
    ways.push({
      icon: Phone,
      label: "Phone",
      value: CONTACT.phone,
      href: `tel:${CONTACT.phone.replace(/\s/g, "")}`,
    });
  if (CONTACT.whatsapp)
    ways.push({
      icon: MessageCircle,
      label: "WhatsApp",
      value: CONTACT.whatsapp,
      href: `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}`,
    });

  return (
    <section className="container-page max-w-3xl py-12 md:py-16">
      <h1 className="text-4xl md:text-5xl">Contact us</h1>
      <p className="mt-4 text-muted-foreground">
        Have a question about your book or an order? Many answers are in our{" "}
        <Link to="/faq" className="underline">
          questions & answers
        </Link>
        . If you are asking about an order, please include your order number.
      </p>
      {CONTACT.configured && ways.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {ways.map((w) => (
            <li key={w.label}>
              <a
                href={w.href}
                className="flex items-center gap-3 rounded-lg border border-border bg-card p-5 hover:border-primary"
              >
                <w.icon className="h-5 w-5 text-primary" />
                <span>
                  <span className="block text-sm text-muted-foreground">{w.label}</span>
                  <span className="block font-medium">{w.value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-lg border border-dashed border-border bg-card p-6 text-muted-foreground">
          Our contact details will be published here shortly.
        </p>
      )}
      {CONTACT.hours && (
        <p className="mt-6 text-sm text-muted-foreground">Office hours: {CONTACT.hours}</p>
      )}
    </section>
  );
}
