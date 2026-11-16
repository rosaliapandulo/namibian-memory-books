import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/site/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => legalHead("Terms of service", "The terms for designing and ordering a photo book from Namibian Memory Books."),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms of service"
      intro="These terms explain how designing, ordering, paying for and receiving a book works. By placing an order you agree to them."
      sections={[
        { title: "Who we are", body: <p>Namibian Memory Books makes personalised photo books, printed in Namibia and delivered nationwide. You can design a book without an account; you need an account to order.</p> },
        { title: "Designing your book", body: <>
          <p>Your design is saved in your browser while you work. Clearing your browser data removes it, so save it to your account (Save draft while signed in) before you do.</p>
          <p>You are responsible for checking your photos, spelling, names and dates in the preview before you order. We print what you approve.</p>
        </> },
        { title: "Your photos and what you may upload", body: <>
          <p>Only upload photos you own or have permission to use. You keep all rights to your photos and designs. You allow us to store and use them only to make and deliver your book and to support your order.</p>
          <p>We may refuse or stop an order that contains unlawful content or content that infringes someone else&apos;s rights.</p>
        </> },
        { title: "Print quality", body: <p>Very small or low-resolution photos can look soft in print; the editor warns you when a photo may be too small. Colours on screen can differ slightly from the printed colours. Books are trimmed and bound by machine and by hand, so small variations in position are normal.</p> },
        { title: "Prices and VAT", body: <p>Prices are in Namibian dollars (N$) and are shown before you order. The total in your cart, including delivery, is the amount you pay. We may change prices; an order you have placed keeps the price shown when you placed it.</p> },
        { title: "Placing an order and paying", body: <>
          <p>An order is placed when you press Place order. You pay by bank transfer (EFT): after you order we send you our bank details. Your book goes to print once we have confirmed your payment.</p>
          <p>You can upload your proof of payment from your order page. We may cancel an order that is not paid within a reasonable time and will tell you if we do.</p>
        </> },
        { title: "Production and delivery", body: <p>Every book is made individually after payment. The delivery options and estimated times are on the <Link to="/delivery" className="underline">Delivery page</Link>; they are estimates, not guarantees. Make sure your address and phone number are correct, because we deliver to the address you give us.</p> },
        { title: "Changes, cancellations, returns and refunds", body: <p>Because each book is made from your own photos, changes and cancellations are only possible before the book goes to print. Our <Link to="/returns" className="underline">Returns and refunds page</Link> explains what happens if something goes wrong.</p> },
        { title: "Our responsibility", body: <p>We take care to print and deliver your book as approved. Nothing in these terms limits any right you have under the law. Beyond that, our responsibility for any order is limited to the amount you paid for it.</p> },
        { title: "Your account and privacy", body: <p>Keep your sign-in details private. How we handle your information is explained in our <Link to="/privacy" className="underline">Privacy policy</Link>.</p> },
        { title: "Changes to these terms", body: <p>We may update these terms. The version on this page when you place an order applies to that order.</p> },
      ]}
    />
  );
}
