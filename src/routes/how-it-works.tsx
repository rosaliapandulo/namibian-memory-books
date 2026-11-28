import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { BTN_FLAT, PAGE_NARROW, PAGE_PAD } from "@/components/site/layout";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "How it works | Namibian Memory Books photo books" },
      {
        name: "description",
        content:
          "From upload to doorstep: how to design, pay for and receive your personalised photo book in Namibia.",
      },
      { property: "og:title", content: "How it works | Namibian Memory Books" },
      { property: "og:description", content: "Design online, pay by EFT, and we print and deliver across Namibia." },
    ],
  }),
  component: HowItWorks,
});

const STEPS = [
  {
    title: "Choose your book",
    text: "Pick an occasion and template, then a size, cover and number of pages. You can change these later in the editor.",
  },
  {
    title: "Upload your photos",
    text: "Add photos from your phone gallery or computer. They're stored privately. Only you and our print team can see them.",
  },
  {
    title: "Design and preview",
    text: "Tap a photo frame to fill it, drag to reposition, add captions, switch layouts and reorder pages. Or press “Fill my book” and change what you don't like.",
  },
  {
    title: "Check out and pay by EFT",
    text: "Add your delivery address and place your order. You'll get our bank details and your order number to use as payment reference, and you can upload proof of payment.",
  },
  {
    title: "We verify, print and deliver",
    text: "Once our team confirms your payment, your book goes to our printing partner in Windhoek and is couriered to you, or kept ready for collection.",
  },
];

function HowItWorks() {
  return (
    <div className={`${PAGE_NARROW} ${PAGE_PAD}`}>
      <p className="eyebrow text-xs! text-primary-deep">How it works</p>
      <h1 className="mt-3 text-5xl md:text-6xl">From your phone to your shelf</h1>
      <ol className="mt-12 divide-y divide-border border-y border-border">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-6 py-8">
            <span aria-hidden="true" className="w-8 shrink-0 font-display text-4xl leading-none text-muted-foreground">
              {i + 1}
            </span>
            <div>
              <h2 className="text-2xl md:text-3xl">{s.title}</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Button asChild size="lg" className={`mt-12 ${BTN_FLAT}`}>
        <Link to="/occasions">Start your book</Link>
      </Button>
    </div>
  );
}
