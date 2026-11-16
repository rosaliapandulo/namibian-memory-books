import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/site/LegalPage";

export const Route = createFileRoute("/returns")({
  head: () => legalHead("Returns and refunds", "What happens if your photo book arrives damaged, misprinted or late."),
  component: ReturnsPage,
});

function ReturnsPage() {
  return (
    <LegalPage
      eyebrow="Returns"
      title="Returns and refunds"
      intro="Every book is made individually from your photos, so we cannot resell one that is returned. Here is how we put things right when something is wrong."
      sections={[
        { title: "Before your book goes to print", body: <p>You can ask us to change or cancel your order until it goes to print. Contact us as soon as you can; once printing has started we can no longer change it. If we cancel an order you have already paid for, we refund the amount you paid.</p> },
        { title: "If your book arrives damaged or misprinted", body: <>
          <p>Contact us as soon as you receive it, with your order number and clear photos of the problem (the outside of the parcel, the cover and the affected pages). If the book is damaged, or is not printed as you approved it, we will reprint it or refund you, whichever you prefer.</p>
          <p>Small differences between screen and print colour, or in how a page is trimmed, are normal and are not faults.</p>
        </> },
        { title: "Mistakes in your design", body: <p>We print the design you approved. If a photo, spelling or date was wrong in the design you approved, we cannot refund the book, but contact us anyway and we will tell you what can be done.</p> },
        { title: "Late or lost deliveries", body: <p>Delivery times on the <Link to="/delivery" className="underline">Delivery page</Link> are estimates. If your book has not arrived when you expect it, contact us and we will trace it with the courier. If a book is lost, we reprint it or refund you.</p> },
        { title: "How refunds are paid", body: <p>Refunds are paid back to the bank account you paid from, once you have confirmed the account details to us. We will tell you how long it takes when we agree the refund.</p> },
        { title: "Your legal rights", body: <p>This page does not reduce any right you have under the law.</p> },
      ]}
    />
  );
}
