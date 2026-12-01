import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MAX_PAGES, MIN_PAGES } from "@/lib/catalog";
import { PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";
import { SuggestButton } from "@/components/site/SuggestButton";
import { usePricesShown } from "@/lib/pricing/price-store";
import { PAYMENT_METHODS } from "@/lib/payments/methods";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Questions & answers | Goodness Bindery" },
      {
        name: "description",
        content: "Answers about designing, ordering, paying for and receiving your photo book.",
      },
      { property: "og:title", content: "Questions & answers | Goodness Bindery" },
      {
        property: "og:description",
        content: "Designing, ordering, payment and delivery questions answered.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FaqPage,
});

type Qa = { q: string; a: ReactNode };

function sections(pricesShown: boolean): { title: string; items: Qa[] }[] {
  const payments = PAYMENT_METHODS.filter((m) => m.available);
  return [
    {
      title: "Designing your book",
      items: [
        {
          q: "Do I need an account to start?",
          a: "No. You can design your whole book without signing in. Your work is saved in this browser as you go. You only need an account when you order, so we can keep your photos safe and show your order history.",
        },
        {
          q: "Can I come back and keep editing later?",
          a: (
            <>
              Yes. Open{" "}
              <Link to="/create" className="underline">
                the editor
              </Link>{" "}
              on the same device and browser and your draft will be there. Clearing your browser
              data or using a private window removes it, so order before you do.
            </>
          ),
        },
        {
          q: "How many pages can my book have?",
          a: `Between ${MIN_PAGES} and ${MAX_PAGES} interior pages. If you design fewer than ${MIN_PAGES}, the remaining pages are printed blank. Page counts round up in steps of 10.`,
        },
        {
          q: "Will my photos print well?",
          a: "Photos taken on a modern phone usually print well. Very small images, such as ones saved from social media or messaging apps, can look soft. Use the original photo from your gallery where you can.",
        },
        {
          q: "Can I change the cover design after I start?",
          a: "Yes. Choose Designs in the editor to switch the cover style. Your photos, captions and interior pages are kept.",
        },
      ],
    },
    {
      title: "Ordering and payment",
      items: [
        {
          q: "How do I order?",
          a: "Press Order in the editor, choose a size and cover, and sign in. We save your design to your account and add it to your cart, where you enter delivery details and place the order.",
        },
        {
          q: "How much does a book cost?",
          a: pricesShown ? (
            <>
              See{" "}
              <Link to="/pricing" className="underline">
                sizes and pricing
              </Link>
              . Prices are in Namibian dollars.
            </>
          ) : (
            "Send us your book details and we will reply with a quote in Namibian dollars (N$)."
          ),
        },
        {
          q: "How can I pay?",
          a:
            payments.length > 0
              ? `We accept ${payments.map((m) => m.name).join(" and ")}. After you place your order we send you our bank details; your book goes to print once your payment is confirmed.`
              : "Payment options are being set up. Your cart stays saved until ordering opens.",
        },
        {
          q: "Can I change my order after placing it?",
          a: "Contact us as soon as possible. Once your book goes to print we can no longer change it, because every book is made individually.",
        },
      ],
    },
    {
      title: "Delivery",
      items: [
        {
          q: "Where do you deliver?",
          a: (
            <>
              Anywhere in Namibia by courier, or you can collect in Windhoek. See{" "}
              <Link to="/delivery" className="underline">
                delivery and order dates
              </Link>
              .
            </>
          ),
        },
        {
          q: "How do I track my order?",
          a: (
            <>
              Sign in and open{" "}
              <Link to="/orders" className="underline">
                My orders
              </Link>{" "}
              to see the status of each order.
            </>
          ),
        },
      ],
    },
  ];
}

function FaqPage() {
  const pricesShown = usePricesShown();
  return (
    <section className={`${PAGE_NARROW} ${PAGE_PAD}`}>
      <p className="eyebrow text-xs! text-primary-deep">Help</p>
      <h1 className="mt-3 text-4xl md:text-5xl">Questions and answers</h1>
      <p className="mt-4 max-w-[65ch] text-lg text-muted-foreground">
        Short answers about designing, paying for and receiving your book. Can&apos;t find what you need?{" "}
        <Link to="/contact" className="underline">
          Get in touch
        </Link>
        .
      </p>
      {sections(pricesShown).map((s) => (
        <div key={s.title} className="mt-12">
          <h2 className="text-2xl md:text-3xl">{s.title}</h2>
          <Accordion type="multiple" className="mt-4">
            {s.items.map((item) => (
              <AccordionItem key={item.q} value={item.q}>
                <AccordionTrigger className="min-h-14 py-5 text-left font-sans text-base font-medium">{item.q}</AccordionTrigger>
                <AccordionContent className="pb-6 text-base leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ))}
      <div className="mt-12 border-t border-border pt-6">
        <SuggestButton label="Looking for something we do not have? Tell us" panel="FAQ page" className="text-base" />
      </div>
    </section>
  );
}
