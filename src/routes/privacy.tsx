import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, legalHead } from "@/components/site/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => legalHead("Privacy policy", "What information Namibian Memory Books collects, why, and who sees it."),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacy policy"
      intro="We keep this simple: we collect what we need to make and deliver your book, we do not sell your information, and your photos are private."
      sections={[
        { title: "What we collect", body: <ul className="list-disc space-y-1 pl-5">
          <li><strong>Your account:</strong> your email address and a password (stored securely, never visible to us), and your name and phone number when you order.</li>
          <li><strong>Your books:</strong> the photos you upload and the pages, text and designs you create.</li>
          <li><strong>Your orders:</strong> what you ordered, delivery address, delivery method, payment status and any proof of payment you upload.</li>
          <li><strong>In your browser:</strong> your draft book and photos (kept in your browser&apos;s storage until you clear it), your cart choices and display preferences such as dark mode.</li>
        </ul> },
        { title: "Why we use it", body: <p>To design, print and deliver your book, to take and check payment, to contact you about your order, and to keep the shop secure. We do not use your photos for advertising.</p> },
        { title: "Who can see your photos", body: <p>Photos you save to your account are stored privately and are only visible to you and to the people who prepare and print your order. Designing a book without signing in keeps everything in your own browser and sends nothing to us.</p> },
        { title: "Who we share information with", body: <>
          <p>Only with the people who help us fulfil your order: our print partner (your photos and design), our courier (your name, phone number and delivery address), and the service providers that host the website, its storage and its database. We do not sell your information.</p>
          <p>We may also share information when the law requires it.</p>
        </> },
        { title: "How long we keep it", body: <p>We keep your account and books while your account is open, and order records for as long as needed for accounting and for questions about your order. You can delete books from My books, and you can ask us to delete your account and information.</p> },
        { title: "Your choices and rights", body: <p>You can ask us to show you, correct or delete the information we hold about you, and you can clear the draft kept in your browser at any time by clearing your browser data. To make a request, use our <Link to="/contact" className="underline">Contact page</Link>.</p> },
        { title: "Cookies and similar storage", body: <p>We use your browser&apos;s storage to keep your draft, cart and preferences and to keep you signed in. We do not use advertising or tracking cookies.</p> },
        { title: "Security", body: <p>Connections to the site are encrypted, accounts are protected by sign-in, and each person can only open their own books and orders. No system is perfectly secure, so please choose a strong password and keep it private.</p> },
        { title: "Children", body: <p>The shop is for adults ordering books. Please do not create an account for a child; photos of children in your books are yours to share responsibly.</p> },
        { title: "Changes", body: <p>If we change this policy in a way that matters, we will update this page.</p> },
      ]}
    />
  );
}
