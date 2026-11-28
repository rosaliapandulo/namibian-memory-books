import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { CONTACT } from "@/lib/business";
import { CARD, LINK_HIT, PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";
import { SuggestButton } from "@/components/site/SuggestButton";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact us | Namibian Memory Books" },
      { name: "description", content: "Get help with your photo book or order." },
      { property: "og:title", content: "Contact us | Namibian Memory Books" },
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
    <section className={`${PAGE_NARROW} ${PAGE_PAD}`}>
      <p className="eyebrow text-xs! text-primary-deep">Contact</p>
      <h1 className="mt-3 text-4xl md:text-5xl">Contact us</h1>
      <p className="mt-4 text-muted-foreground">
        Have a question about your book or an order? Many answers are in our{" "}
        <Link to="/faq" className="underline">
          questions and answers
        </Link>
        . If you are asking about an order, please include your order number.
      </p>
      {CONTACT.configured && ways.length > 0 ? (
        <ul className={`${CARD} mt-10 divide-y divide-border`}>
          {ways.map((w) => (
            <li key={w.label}>
              <a
                href={w.href}
                className="flex min-h-16 items-center gap-4 px-5 py-4 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <w.icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm text-muted-foreground">{w.label}</span>
                  <span className="block break-words font-medium">{w.value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`${CARD} mt-10 p-6 text-muted-foreground`}>
          Our contact details will be published here shortly.
        </p>
      )}
      {CONTACT.hours && (
        <p className="mt-6 text-sm text-muted-foreground">Office hours: {CONTACT.hours}</p>
      )}
      <div className="mt-12 border-t border-border pt-8">
        <h2 className="text-2xl md:text-3xl">Before you write</h2>
        <ul className="mt-3 text-muted-foreground">
          <li><Link to="/delivery" className={`${LINK_HIT} underline underline-offset-4`}>Delivery and order dates</Link></li>
          <li><Link to="/returns" className={`${LINK_HIT} underline underline-offset-4`}>Returns and refunds</Link></li>
          <li><Link to="/orders" className={`${LINK_HIT} underline underline-offset-4`}>My orders</Link></li>
          <li><SuggestButton label="Suggest something we are missing" panel="Contact page" className="text-base text-muted-foreground" /></li>
        </ul>
      </div>
    </section>
  );
}
