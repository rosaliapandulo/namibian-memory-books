import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "How it works — Namibian Memory Books photo books" },
      {
        name: "description",
        content:
          "From upload to doorstep: how to design, pay for and receive your personalised photo book in Namibia.",
      },
      { property: "og:title", content: "How it works — Namibian Memory Books" },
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
    text: "Add photos from your phone gallery or computer. They're stored privately — only you and our print team can see them.",
  },
  {
    title: "Design and preview",
    text: "Tap a photo frame to fill it, drag to reposition, add captions, switch layouts and reorder pages. Or press “Fill my book” and fine-tune from there.",
  },
  {
    title: "Check out and pay by EFT",
    text: "Add your delivery address and place your order. You'll get our bank details and your order number to use as payment reference, and you can upload proof of payment.",
  },
  {
    title: "We verify, print and deliver",
    text: "Once our team confirms your payment, your book goes to our printing partner in Windhoek and is couriered to you — or ready for collection.",
  },
];

function HowItWorks() {
  return (
    <div className="container-page max-w-3xl py-12 md:py-20">
      <p className="eyebrow text-primary">How it works</p>
      <h1 className="mt-3 text-5xl md:text-6xl">From your phone to your shelf</h1>
      <ol className="mt-12 space-y-8">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary font-display text-xl text-primary-foreground">
              {i + 1}
            </span>
            <div>
              <h2 className="text-3xl">{s.title}</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Button asChild variant="hero" size="lg" className="mt-12">
        <Link to="/create" search={{}}>Start your book</Link>
      </Button>
    </div>
  );
}
