import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { PAGE_WIDTH } from "./layout";
import { CONTACT } from "@/lib/business";
import { OCCASIONS } from "@/lib/occasions";
import { SuggestButton, useFlushSuggestOutbox } from "./SuggestButton";

type FooterLink = { label: string; to: string; params?: { slug: string } };

/** Link columns, exported so a test can check that every destination is a real page. */
export const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Occasions",
    links: OCCASIONS.map((o) => ({ label: o.name, to: "/occasions/$slug", params: { slug: o.id } })),
  },
  {
    title: "Help",
    links: [
      { label: "How it works", to: "/how-it-works" },
      { label: "Sizes and pricing", to: "/pricing" },
      { label: "Delivery and order dates", to: "/delivery" },
      { label: "Questions and answers", to: "/faq" },
      { label: "Track an order", to: "/orders" },
      { label: "My books", to: "/books" },
    ],
  },
  { title: "Contact", links: [{ label: "Contact us", to: "/contact" }] },
  {
    title: "Legal",
    links: [
      { label: "Terms of service", to: "/terms" },
      { label: "Privacy policy", to: "/privacy" },
      { label: "Returns and refunds", to: "/returns" },
    ],
  },
];

const LINK = "inline-flex min-h-8 items-center text-[15px] text-foreground underline-offset-4 hover:underline [@media(pointer:coarse)]:min-h-11";

const DEMO = import.meta.env.MODE === "demo" && import.meta.env["VITE_GOODNESS_DESIGN_REVIEW"] === "1";

export function SiteFooter() {
  useFlushSuggestOutbox();
  const whatsappDigits = CONTACT.whatsapp.replace(/\D/g, "");
  return (
    <footer className="mt-8 border-t border-border bg-paper text-foreground md:mt-12">
      {DEMO && <div className={`${PAGE_WIDTH} pt-8 sm:pt-12`}>
        <section className="relative isolate grid items-center gap-5 overflow-hidden rounded-xl bg-foreground px-6 py-8 text-background sm:grid-cols-[1fr_auto] sm:px-10 sm:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-[-80%] right-[-6%] -z-10 aspect-square rounded-full border border-background/20 shadow-[0_0_0_24px_color-mix(in_srgb,var(--background)_9%,transparent),0_0_0_58px_color-mix(in_srgb,var(--background)_6%,transparent)]" />
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-background/75">From your camera roll</p>
            <h2 className="font-display text-3xl sm:text-5xl">Give your photos a place to live.</h2>
            <p className="text-sm text-background/80">Pick a template, add a few photos and make it yours.</p>
          </div>
          <Link to="/themes" search={{}} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md bg-background px-4 py-2 text-sm font-semibold text-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background">Find a template <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
        </section>
      </div>}
      <div className={`${PAGE_WIDTH} grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8`}>
        {FOOTER_COLUMNS.filter((col) => !DEMO || col.title !== "Contact" || CONTACT.configured).map((col) => (
          <div key={col.title}>
            <h2 className="font-sans text-xs font-medium uppercase leading-[1.4] tracking-[0.14em] text-muted-foreground">{col.title}</h2>
            <ul className="mt-4 space-y-1">
              {col.title === "Contact" && CONTACT.configured && (
                <>
                  {CONTACT.email && (
                    <li><a href={`mailto:${CONTACT.email}`} className={LINK}>{CONTACT.email}</a></li>
                  )}
                  {CONTACT.phone && (
                    <li><a href={`tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`} className={LINK}>{CONTACT.phone}</a></li>
                  )}
                  {whatsappDigits && (
                    <li><a href={`https://wa.me/${whatsappDigits}`} className={LINK}>WhatsApp</a></li>
                  )}
                  {CONTACT.hours && <li className="py-1 text-[15px] text-muted-foreground">{CONTACT.hours}</li>}
                </>
              )}
              {col.links.filter((l) => !DEMO || !["/orders", "/books", "/contact"].includes(l.to)).map((l) => (
                <li key={l.label}>
                  <Link to={l.to as "/"} params={l.params as never} className={LINK}>
                    {l.label}
                  </Link>
                </li>
              ))}
              {!DEMO && col.title === "Help" && <li><SuggestButton label="Suggest something" panel="Site footer" variant="bare" className={LINK} /></li>}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className={`${PAGE_WIDTH} flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="flex flex-col items-start gap-3">
            <Logo markClassName="h-20" />
            <p className="text-sm text-muted-foreground">Printed in Namibia, for the moments worth keeping.</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>© {new Date().getFullYear()} Goodness Bindery · Windhoek, Namibia</span>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
